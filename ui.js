const $ = (q) => document.querySelector(q),
  esc = (x) =>
    String(x ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  num = (n) => (n == null ? "—" : n.toLocaleString()),
  time = (t) =>
    new Date(t).toLocaleString(language === "zh" ? "zh-CN" : "en-US"),
  day = (t) => new Date(t).toLocaleDateString("sv-SE"),
  ago = (n) => {
    let m = Math.ceil(n / 60000);
    return m <= 0
      ? "pending"
      : (m >= 1440 ? Math.floor(m / 1440) + "d " : "") +
          Math.floor((m / 60) % 24) +
          "h " +
          (m % 60) +
          "m";
  };
let D,
  S,
  page = "Overview",
  range = 7,
  from = "",
  to = "",
  rows,
  events,
  groups,
  noticeTimer;
const pageIcons = {
  Overview: "🏠",
  Projects: "📁",
  Models: "🤖",
  Activity: "📈",
  Insights: "💡",
  Billing: "💳",
  Alerts: "🔔",
  Devices: "📱",
};
const pages = Object.keys(pageIcons);
const emoji = (symbol) =>
  `<span class="emoji" aria-hidden="true">${symbol}</span>`;
const statusIcons = {
  "At risk": "⚠️",
  "On track": "✅",
  Exhausted: "🛑",
  "Gathering data": "⏳",
  "Awaiting refresh": "🔄",
  "Last known": "🕓",
};
const panel = (title, body) =>
    `<div class="panel"><h2>${title}</h2>${body}</div>`,
  btn = (act, label, v = "") =>
    `<button data-act="${act}" data-val="${esc(v)}">${label}</button>`,
  sum = (a, k = "total") => a.reduce((n, x) => n + x[k], 0);
function tell(msg) {
  $("aside").textContent = msg;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("aside").textContent = ""), 4500);
}
function modal(html) {
  $("article").innerHTML = html;
  $("dialog").showModal();
}
async function request(route = "data", v = {}) {
  if (location.hash === "#demo") {
    if (!["data", "refresh"].includes(route)) throw Error("Preview only");
    return demo();
  }
  if (!local) return remote(route);
  let r = await fetch(
    "/" + route,
    route === "data"
      ? {}
      : {
          method: "POST",
          headers: { "X-Pulse": "1" },
          body: JSON.stringify(v),
        },
  );
  if (!r.ok) throw Error("Unavailable. Wait for refresh or check setup.");
  return r.json();
}
async function load(route, v) {
  try {
    let d = await request(route, v);
    if (!d.now) {
      $("#content").textContent = d.error || "Connecting to Codex…";
      if (d.busy) setTimeout(() => load(), 2000);
      return;
    }
    D = d;
    S = d.settings;
    render();
  } catch (e) {
    if (e.revoked) {
      D = null;
      S = null;
      rows = [];
      groups = [];
      events = [];
      $("dialog").close();
      $("nav").replaceChildren();
      $("#stamp").textContent = "";
    }
    tell(e.message);
    if (!D) {
      $("#content").textContent = e.message;
      if (!local) {
        const pair = document.createElement("button");
        pair.textContent = "Paste pairing link";
        pair.onclick = () => {
          const text = prompt(
            "Paste the private link copied from your desktop QR code",
          );
          if (!text) return;
          try {
            const link = new URL(text);
            if (link.origin !== location.origin || !link.hash) throw Error();
            location.hash = link.hash;
            load();
          } catch {
            tell("Use a fresh pairing link from this site.");
          }
        };
        $("#content").append(document.createElement("br"), pair);
      }
    }
  }
}
const stale = () => D.error || Date.now() - D.now > 600000;
function windowCard(w, i) {
  const status = stale()
    ? "Last known"
    : Date.now() >= w.end
      ? "Awaiting refresh"
      : w.status;
  return `<div class="panel" style="--accent:var(--${i ? "blue" : "green"})"><div class="row"><h3>${emoji(i ? "📅" : "⏱️")}${w.kind} allowance</h3><span class="tag ${["At risk", "Exhausted"].includes(status) ? "warn" : ""}">${emoji(statusIcons[status] || "ℹ️")}${status}</span></div>
 <div class="row"><div><span class="metric">${w.left ?? "—"}%</span> left</div><span class="sub" title="${time(w.end)}" data-end="${w.end || 0}"></span></div>
 <div class="meter"><i style="width:${w.left || 0}%"></i></div>
 <div class="row"><span>${status === "At risk" ? "Empty around " + time(w.empty) : status === "On track" ? "Est. " + w.remaining + "% left at reset" : w.end ? "Reset · " + time(w.end) : "No reset data"}</span>${btn("pace", "Pace ↗", i)}</div></div>`;
}
function paceInfo(w) {
  let pts = w.points,
    chart = pts
      .map(
        (p, i) =>
          (i * 300) / Math.max(1, pts.length - 1) + "," + (100 - p.left),
      )
      .join(" ");
  modal(
    `<h2>${w.kind} pace</h2><p>Remaining allowance · ${pts.length} recent readings</p><svg viewBox="0 -5 300 110" preserveAspectRatio="none"><polyline points="${chart}" fill="none" stroke="var(--green)" stroke-width="3"/></svg><p>Available budget · ${w.target?.toFixed(2) ?? "—"} percentage points per ${w.unit || "period"}</p><p>Observed · ${w.rate?.toFixed(2) ?? "—"} points per ${w.unit || "period"}</p><small>${stale() ? "Stale snapshot. Refresh before relying on these figures." : "Estimates need increasing consumption and continuous readings for " + (w.unit === "day" ? "24 hours" : "30 minutes") + ". Each window resets independently."}</small>`,
  );
}
function chart(data, field = "day") {
  let max = Math.max(1, ...data.map((x) => x.total));
  return `<div class="chart">${data.map((x) => `<button title="${x[field]} · ${num(x.total)} tokens" aria-label="${x[field]} · ${x.total}" style="height:${Math.max(2, (x.total / max) * 100)}%" data-act="bar" data-val="${x[field]} · ${num(x.total)} tokens"></button>`).join("")}</div><div class="row sub"><span>${data[0]?.[field] || "No records"}</span><span>${data.at(-1)?.[field] || ""}</span></div>`;
}
function value(list) {
  let usd = 0,
    missing = false;
  for (let e of list) {
    let r = S.rates[e.model];
    if (!r) {
      missing = true;
      continue;
    }
    usd +=
      ((e.input - e.cached) * r.input +
        e.cached * r.cached +
        e.output * r.output) /
      1e6;
  }
  return missing && !usd
    ? "Unpriced"
    : "$" + usd.toFixed(3) + (missing ? " · partial" : "");
}
function breakdown(list) {
  let input = sum(list, "input"),
    cache = sum(list, "cached");
  return `<p>Input ${num(input)} · Cached ${num(cache)} (${input ? Math.round((100 * cache) / input) : 0}%)<br>Output ${num(sum(list, "output"))} · Reasoning ${num(sum(list, "reason"))}</p><small>Estimated API value · ${value(list)}. Cached and reasoning tokens overlap input and output.</small>`;
}
function projects(limit) {
  return (
    groups
      .slice(0, limit)
      .map(
        ([name, list], i) =>
          `<div class="item"><div class="row"><b>${esc(name)}</b><span>${num(sum(list))} · ${((100 * sum(list)) / sum(rows)).toFixed(1)}% ${btn("project", "Details", i)}</span></div><div class="meter"><i style="width:${(100 * sum(list)) / sum(rows)}%"></i></div></div>`,
      )
      .join("") || "No tracked activity in this period."
  );
}
function project(i) {
  const [name, list] = groups[i],
    ids = new Set(list.map((x) => x.repo)),
    sessions = Object.entries(
      Object.groupBy(
        events.filter((e) => ids.has(e.repo)),
        (e) => e.id,
      ),
    );
  modal(
    `<h2>${esc(name)}</h2><p>${num(sum(list))} tracked tokens</p>${breakdown(list)}<p>${local ? [...ids].map((id) => btn("rename", "Rename " + esc(list.find((e) => e.repo === id).name), id)).join(" ") : ""}</p><h3>Sessions · up to 90 days</h3>` +
      sessions
        .map(
          ([id, a]) =>
            `<details><summary>${time(a[0].t)} · ${num(sum(a))} tokens</summary>${esc(a[0].branch)} · ${Math.round((a[0].t - a.at(-1).t) / 60000)} min between readings ${breakdown(a)}${a.map((e) => `<details><summary>${time(e.t)} · ${esc(e.model)} · ${num(e.total)}</summary>${breakdown([e])}</details>`).join("")}</details>`,
        )
        .join(""),
  );
}
function field(k, title, type = "text", v = S[k] ?? "") {
  return `<label>${title}<input name="${k}" type="${type}" value="${esc(v)}" ${type === "number" ? 'min="0" step="any"' : ""}></label>`;
}
function check(k, title) {
  return `<label><span><input type="checkbox" name="${k}" ${S[k] ? "checked" : ""}> ${title}</span></label>`;
}
function renewalInfo() {
  if (!S.monthly) return esc(S.renew || "Date unknown");
  return `<div class="row"><b>ChatGPT Plus</b><span class="tag">RM ${Number(S.price).toFixed(2)} / month</span></div><p class="renew-date">${esc(S.renew)}</p>`;
}
function billing() {
  const days = (Date.parse(S.renew) - Date.parse(day(Date.now()))) / 86400000;
  const countdown = S.renew
    ? days < 0
      ? "Past date · update after renewal"
      : S.monthly
        ? days === 0
          ? "Expected today"
          : days + " days until expected renewal"
        : days + " days · manually entered"
    : "Enter the date shown in ChatGPT Settings → Billing.";
  const editor = `<form id="schedule">
 ${check("monthly", "Monthly Plus plan")}
 <div class="recurring">${field("started", "Purchased on", "date")}${field("price", "Monthly fee (RM)", "number")}</div>
 <div class="once">${field("renew", "Next payment", "date")}</div>
 <button class="primary">Save</button></form>`;
  const payForm = `<form id="payment">${field("date", "Paid on", "date", day(Date.now()))}${field("amount", "Amount", "number", S.monthly ? S.price : "")}${field("currency", "Currency", "text", S.monthly ? "MYR" : "USD")}<button>Add payment</button></form>`;
  return (
    panel(
      "Subscription renewal",
      renewalInfo() +
        `<p>${countdown}</p>
 ${local ? editor : ""}<p>Reminders · 7 days and 1 day before renewal</p>Credits · ${esc(D.balance ?? "Unknown")} · Automatic reload status unknown<p class="sub">Allowance resets are independent of payments.</p>`,
    ) +
    panel(
      "Recorded payments",
      S.payments
        .map(
          (p) =>
            `<div class="row item"><span>${esc(p.date)} ${p.plan === "Plus" ? "· ChatGPT Plus" : ""}</span><b>${p.currency === "MYR" ? "RM " + Number(p.amount).toFixed(2) : esc(p.amount) + " " + esc(p.currency)}</b></div>`,
        )
        .join("") + (local ? payForm : ""),
    )
  );
}

function alerts() {
  return (
    (local
      ? panel(
          "Notifications",
          `<form>${check("mute", "Mute all")}${check("noSpike", "Mute spikes")}${check("noForecast", "Mute forecasts")}<p>${[50, 75, 90, 100].map((n) => check("skip" + n, "Skip " + n + "%")).join("")}</p>${field("start", "Quiet from hour (0–23)", "number")}${field("stop", "Until hour", "number")}${field("low", "Credit threshold", "number")}<button>Save</button></form>${btn("test", "Test notification")}`,
        )
      : btn("push", "Enable phone notifications")) +
    panel(
      "Alert history",
      S.alerts
        .map((a) => `<div class="item">${esc(a.msg)} · ${time(a.t)}</div>`)
        .join("") || "No alerts yet.",
    )
  );
}
function clock() {
  if (D && stale() && !/^(Offline|离线)/.test($("#stamp").textContent))
    render();
  document
    .querySelectorAll("[data-end]")
    .forEach(
      (el) =>
        (el.textContent = +el.dataset.end
          ? "Reset in " + ago(+el.dataset.end - Date.now())
          : ""),
    );
}

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const easeOut = "cubic-bezier(.2,.8,.2,1)";
function enterView() {
  if (reduceMotion.matches) return;
  const content = $("#content");
  content.querySelectorAll(":scope > .row, .panel").forEach((node, i) => {
    node.animate(
      [
        { opacity: 0, transform: "translateY(9px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration: 290,
        delay: Math.min(i, 5) * 30,
        easing: easeOut,
        fill: "backwards",
      },
    );
  });
  content.querySelectorAll(".meter i,.chart button").forEach((node, i) => {
    const bar = node.tagName === "BUTTON";
    node.animate(
      [{ transform: bar ? "scaleY(0)" : "scaleX(0)" }, { transform: "none" }],
      {
        duration: 440,
        delay: 90 + Math.min(i, 22) * 9,
        easing: easeOut,
        fill: "backwards",
      },
    );
  });
}
function accessPanel() {
  if (!local)
    return `<p>Read-only · synced from Windows</p>${btn("forget", "Forget this device")}`;
  if (!D.configured)
    return D.relayStatus === "backend"
      ? "Supabase is configured. Phone hosting is pending."
      : "Sync is off. Requires a configured Supabase relay and HTTPS phone app.";
  const users = D.viewers || [];
  return `<div class="row"><span class="tag">${users.length} / 5</span>${btn("viewers", "Check access")}</div>
 <p class="sub">Read-only access includes projects, usage, billing and alerts. Only invite people you trust.</p>
 ${users
   .map(
     (
       x,
     ) => `<div class="item row"><div><b>${esc(x.label)}</b> <span class="tag ${x.failed ? "warn" : ""}">${x.failed ? "Sync failed" : x.state === "active" ? "Connected" : "Invitation pending"}</span>
 <div class="sub">${x.state === "pending" ? tr("Expires") + " · " + time(x.expires) : x.lastSync ? tr("Last sync") + " · " + time(x.lastSync) : ""}</div></div>
 ${btn("unlink", x.state === "pending" ? "Cancel invite" : "Revoke access", x.id)}</div>`,
   )
   .join("")}
 ${users.length < 5 ? btn("pair", "＋ Invite viewer") : "<p>All five slots are in use. Revoke a viewer to make space.</p>"}
 <p class="sub">Each invite works once and expires in 5 minutes. Revoking stops future access only.</p>`;
}
let inviteLink = "",
  expiryTimer;
$("dialog").addEventListener("close", () => {
  clearTimeout(expiryTimer);
  inviteLink = "";
  $("article").replaceChildren();
});
async function inviteViewer() {
  const label = prompt(tr("Name this person or device"))?.trim();
  if (!label) return;
  if (
    label.length > 48 ||
    D.viewers.some((x) => x.label.toLowerCase() === label.toLowerCase())
  )
    return tell(tr("Choose a unique name up to 48 characters."));
  if (
    !confirm(
      label +
        " · " +
        tr(
          "Share your full dashboard, including billing and project details, with this viewer?",
        ),
    )
  )
    return;
  const { link, qr, expires } = await request("pair", { label });
  inviteLink = link;
  modal(`<h2>Private invitation</h2><p><b>${esc(label)}</b></p>
 <p>Scan this code or send the link privately. The first person to accept gets access.</p>
 <div class="row">${btn("copyInvite", "Copy invite link")}<span>${tr("Expires")} · ${time(expires)}</span></div>
 <img class="invite-code" src="${qr}" alt="Pairing code"><p id="inviteFeedback" role="status"></p>`);
  expiryTimer = setTimeout(
    () => {
      if (inviteLink) {
        $("dialog").close();
        load("viewers");
      }
    },
    Math.max(0, expires - Date.now()),
  );
  await load();
}

function render(animate = false) {
  const nav = $("nav"),
    first = !nav.children.length;
  const previousWidths = Array.from(
    document.querySelectorAll(".meter i"),
    (x) => x.style.width,
  );
  $("#stamp").textContent =
    (stale() ? "Offline or stale · " : "") +
    (D.plan || "Codex") +
    " · " +
    time(D.now);
  if (first)
    nav.innerHTML = pages
      .map(
        (p) =>
          `<button class="${p === page ? "active" : ""}" data-act="page" data-val="${p}">${emoji(pageIcons[p])}${p}</button>`,
      )
      .join("");
  for (const item of nav.children) {
    const active = item.dataset.val === page;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  let date = new Date();
  date.setDate(date.getDate() - range + 1);
  let since = range ? day(date) : from,
    until = range ? day(Date.now()) : to,
    match = (x) => x.day >= since && (!until || x.day <= until);
  rows = D.daily.filter(match);
  events = D.events.filter(match);
  groups = Object.entries(
    Object.groupBy(rows, (x) => S.alias[x.repo] || x.name),
  ).sort((a, b) => sum(b[1]) - sum(a[1]));
  let filter = `<div class="tools"><select id="period">${[1, 7, 30, 0].map((n, i) => `<option value="${n}" ${n === range ? "selected" : ""}>${["Today", "7 days", "30 days", "Custom"][i]}</option>`).join("")}</select>${range ? "" : field("from", "From", "date", from) + field("to", "To", "date", to)}${btn("csv", "Export CSV")}</div>`;
  let start = `<div class="row"><h1>${page}</h1>${pages.indexOf(page) < 5 ? filter : ""}</div>`;
  let dates = Object.entries(Object.groupBy(rows, (e) => e.day))
    .map(([day, a]) => ({ day, total: sum(a) }))
    .reverse();
  let latest = D.activity.dailyUsageBuckets
    ?.slice()
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  let overview = () =>
    `<div class="grid">${D.windows.map(windowCard).join("")}</div><div class="grid">${panel("Tracked project tokens", '<div class="metric">' + num(sum(rows)) + "</div>" + chart(dates) + "<small>Local days with records · select a bar for details</small>")}${panel("Account activity", '<div class="metric">' + num(D.activity.summary?.lifetimeTokens) + "</div><p>Lifetime tokens reported by Codex</p><p>Latest daily record · " + (latest ? latest.startDate + " · " + num(latest.tokens) : "Unavailable") + "</p><small>Account coverage may differ from project logs. Totals are shown separately.</small>")}</div>${panel("Top projects · share of tracked tokens", projects(4) + btn("page", "All projects →", "Projects"))}${panel("Next renewal", renewalInfo() + " " + btn("page", "Billing", "Billing"))}`;
  let views = {
    Overview: overview,
    Insights: insights,
    Projects: () =>
      panel(
        "Tracked projects",
        projects() +
          `<small>Use the same alias to group folders. Shares are based on recorded tokens, independent of plan limits.</small>`,
      ),
    Models: () =>
      Object.entries(Object.groupBy(rows, (e) => e.model))
        .map(([m, a]) =>
          panel(
            esc(m) + " · " + num(sum(a)),
            breakdown(a) +
              (local ? btn("price", "Set USD rates per million", m) : "") +
              " " +
              esc(S.rates[m]?.date),
          ),
        )
        .join("") || "No models recorded.",
    Activity: () =>
      panel("Local days with usage", chart(dates)) +
      panel(
        "By hour · last 90 days within selection",
        chart(
          Array.from({ length: 24 }, (_, hour) => ({
            hour: String(hour).padStart(2, "0") + ":00",
            total: sum(events.filter((e) => new Date(e.t).getHours() === hour)),
          })),
          "hour",
        ),
      ) +
      panel(
        "Account daily records",
        (D.activity.dailyUsageBuckets || [])
          .map((x) => `<div>${esc(x.startDate)} · ${num(x.tokens)}</div>`)
          .join("") || "Unavailable",
      ),
    Billing: billing,
    Alerts: alerts,
    Devices: () =>
      panel(
        esc(D.device),
        `<p>Last read · ${time(D.now)}</p>Unresolved local records · ${D.gaps}<p>Cloud projects without matching session records cannot be assigned.</p>`,
      ) + panel("Viewer access", accessPanel()),
  };
  $("#content").innerHTML =
    (D.error ? '<p class="warn">' + esc(D.error) + "</p>" : "") +
    start +
    views[page]() +
    `<footer>Codex Pulse · ${local ? "This PC" : "Remote snapshot"} · Updated every 5 minutes while monitoring</footer>`;
  clock();
  if (first || animate) enterView();
  else if (!reduceMotion.matches)
    document.querySelectorAll(".meter i").forEach((el, i) => {
      if (previousWidths[i] && previousWidths[i] !== el.style.width)
        el.animate([{ width: previousWidths[i] }, { width: el.style.width }], {
          duration: 480,
          easing: easeOut,
        });
    });
}
document.addEventListener("click", async (e) => {
  const { act, val } = e.target.dataset;
  try {
    switch (act) {
      case "page":
        if (page === val) break;
        page = val;
        render(true);
        if (scrollY > $("nav").offsetTop)
          window.scrollTo({
            top: 0,
            behavior: reduceMotion.matches ? "instant" : "smooth",
          });
        const nav = $("nav"),
          selected = $("nav .active");
        nav.scrollTo({
          left:
            selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2,
          behavior: reduceMotion.matches ? "instant" : "smooth",
        });
        break;
      case "pace":
        paceInfo(D.windows[val]);
        break;
      case "bar":
        tell(val);
        break;
      case "project":
        project(val);
        break;
      case "rename": {
        let name = prompt(
          tr("Project alias (blank restores name)"),
          S.alias[val] || "",
        );
        if (name !== null) {
          $("dialog").close();
          await load("save", { alias: { ...S.alias, [val]: name } });
        }
        break;
      }
      case "price": {
        let p = prompt(
          tr(
            "Input, cached input, output in USD per million, separated by commas",
          ),
        );
        if (!p) return;
        let a = p.split(",").map(Number);
        if (a.length !== 3 || a.some((n) => !Number.isFinite(n) || n < 0))
          return tell("Enter three non-negative numbers");
        await load("save", {
          rates: {
            ...S.rates,
            [val]: {
              input: a[0],
              cached: a[1],
              output: a[2],
              date: day(Date.now()),
            },
          },
        });
        break;
      }
      case "csv": {
        let a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([
            [
              "Day,Project,Model,Tokens,Input,Cached,Output,Reasoning",
              ...rows.map((r) =>
                [
                  r.day,
                  S.alias[r.repo] || r.name,
                  r.model,
                  r.total,
                  r.input,
                  r.cached,
                  r.output,
                  r.reason,
                ]
                  .map(
                    (v) =>
                      '"' +
                      String(v)
                        .replace(/^[=+\-\x40\t]/, "'$&")
                        .replaceAll('"', '""') +
                      '"',
                  )
                  .join(","),
              ),
            ].join("\r\n"),
          ]),
        );
        a.download = "pulse.csv";
        a.click();
        break;
      }
      case "test":
        await load("test");
        break;
      case "pair":
        await inviteViewer();
        break;
      case "copyInvite":
        if (inviteLink) {
          await navigator.clipboard.writeText(inviteLink);
          $("#inviteFeedback").textContent = tr(
            "Copied. Send this link privately.",
          );
        }
        break;
      case "viewers":
        await load("viewers");
        break;
      case "unlink": {
        const x = D.viewers.find((i) => i.id === val);
        if (x && confirm(x.label + " · " + tr("Revoke this viewer's access?")))
          await load("unlink", { id: val });
        break;
      }

      case "push":
        await push();
        tell("Phone alerts enabled");
        break;
      case "forget":
        localStorage.removeItem("pulse");
        location.reload();
    }
  } catch (e) {
    tell(e.message);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "period") {
    range = Number(e.target.value);
    render(true);
  } else if (e.target.name === "from") {
    from = e.target.value;
    render(true);
  } else if (e.target.name === "to") {
    to = e.target.value;
    render(true);
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  let v = Object.fromEntries(new FormData(e.target));
  for (let x of e.target.querySelectorAll("[type=checkbox]"))
    v[x.name] = x.checked;
  if (
    e.target.id === "schedule" &&
    v.monthly &&
    (!v.started || !(+v.price > 0))
  )
    return tell("Enter a purchase date and monthly fee");
  if (e.target.id === "payment") {
    if (S.monthly && v.currency === "MYR") v.plan = "Plus";
    if (
      S.payments.some(
        (p) =>
          p.date === v.date &&
          +p.amount === +v.amount &&
          p.currency === v.currency,
      )
    )
      return tell("Payment already recorded");
    if (!v.date || !v.amount || !v.currency)
      return tell("Complete the payment details");
    v = { payments: [v, ...S.payments] };
  }
  await load("save", v);
});
function dismissDialog() {
  const box = $("dialog");
  if (reduceMotion.matches) return box.close();
  if (box.classList.contains("leaving")) return;
  box.classList.add("leaving");
  setTimeout(() => {
    box.close();
    box.classList.remove("leaving");
  }, 155);
}
$("#close").onclick = dismissDialog;
$("dialog").addEventListener("cancel", (e) => {
  e.preventDefault();
  dismissDialog();
});
$("dialog").addEventListener("click", (e) => {
  if (e.target !== e.currentTarget) return;
  const r = e.target.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dismissDialog();
});
$("#refresh").onclick = async () => {
  let el = $("#refresh");
  el.disabled = true;
  el.textContent = "Reading…";
  await load("refresh");
  el.disabled = false;
  el.textContent = "↻ Refresh";
};
document.body.classList.toggle("light", localStorage.theme === "light");
$("#theme").onclick = () =>
  (localStorage.theme = document.body.classList.toggle("light")
    ? "light"
    : "dark");
load();
if (!local) {
  window.addEventListener("hashchange", () => {
    if (location.hash.length > 1) location.reload();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && D) load();
  });
}
setInterval(clock, 15000);
setInterval(() => {
  if (
    !local ||
    (!$("dialog").open &&
      !["Alerts", "Billing"].includes(page) &&
      !document.querySelector("details[open]"))
  )
    load(
      local &&
        page === "Devices" &&
        D?.viewers?.some((x) => x.state === "pending")
        ? "viewers"
        : undefined,
    );
}, 60000);
