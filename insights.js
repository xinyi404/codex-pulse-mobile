function insights() {
  let grouped = Object.entries(Object.groupBy(rows, (r) => r.model)).sort(
    (a, b) => sum(b[1]) - sum(a[1]),
  );
  let sessions = Object.values(Object.groupBy(events, (e) => e.id)).sort(
    (a, b) => sum(b) - sum(a),
  );
  let hours = Array.from({ length: 24 }, (_, i) =>
    sum(events.filter((x) => new Date(x.t).getHours() === i)),
  );
  let peak = hours.indexOf(Math.max(...hours));
  let biggest = sessions[0];
  let notes = [];
  if (groups.length)
    notes.push(
      `<b>${esc(groups[0][0])}</b> used ${Math.round((sum(groups[0][1]) / sum(rows)) * 100)}% of tracked tokens. ${btn("project", "Inspect", 0)}`,
    );
  if (grouped.length)
    notes.push(
      `<b>${esc(grouped[0][0])}</b> was the most used model at ${num(sum(grouped[0][1]))} tokens.`,
    );
  if (biggest)
    notes.push(
      `Peak hour · ${peak}:00–${peak}:59 local time · ${num(hours[peak])} tokens.`,
      `Largest session · ${esc(S.alias[biggest[0].repo] || biggest[0].name)} · ${num(sum(biggest))} tokens · Last reading ${time(biggest[0].t)}.`,
    );
  return (
    panel(
      "Consumption insights",
      notes.map((n) => '<div class="item">' + n + "</div>").join("") ||
        "No tracked usage for these dates.",
    ) +
    panel(
      "Token mix",
      breakdown(rows) +
        '<p class="sub">Hourly and session figures use the most recent 90 days of detail. Set model rates in Models to estimate API value.</p>',
    ) +
    panel("Usage calendar", calendar())
  );
}
function calendar() {
  const table = Object.groupBy(rows, (e) => e.day);
  const high = Math.max(1, ...Object.values(table).map((a) => sum(a)));
  let last = new Date((to && !range ? to : day(Date.now())) + "T12:00:00");
  let cells = [];
  for (let i = 83; i >= 0; i--) {
    let d = new Date(last);
    d.setDate(last.getDate() - i);
    let date = day(d),
      a = table[date],
      label =
        date + " · " + (a ? num(sum(a)) + " tokens" : "No selected records");
    cells.push(
      `<button data-act="bar" data-val="${label}" aria-label="${label}" title="${label}" style="background:${a ? "var(--green)" : "var(--line)"};opacity:${a ? 0.25 + (0.75 * sum(a)) / high : 1}"></button>`,
    );
  }
  return `<div class="heat">${cells.join("")}</div><small>12 weeks ending ${day(last)} · Brighter days have more tracked tokens. Only selected dates are colored.</small>`;
}
function demo() {
  const now = Date.now(),
    windows = ["5-hour", "Weekly"].map((kind, i) => ({
      kind,
      left: i ? 68 : 42,
      end: now + (i ? 345600000 : 4320000),
      status: i ? "On track" : "At risk",
      empty: now + 3000000,
      remaining: 12,
      rate: i ? 14 : 50,
      target: i ? 17 : 35,
      unit: i ? "day" : "hour",
      points: Array.from({ length: 15 }, (_, j) => ({
        left: 100 - ((i ? 32 : 58) * j) / 14,
      })),
    }));
  let events = Array.from({ length: 80 }, (_, i) => {
    let t = now - i * 7200000,
      total = 4000 + ((i * 38713) % 20000);
    return {
      day: day(t),
      id: String(Math.floor(i / 6)) + "-" + (i % 3),
      name: ["Atlas", "Studio", "Orbit"][i % 3],
      repo: String(i % 3),
      model: i % 3 ? "Standard" : "Reasoning",
      t,
      total,
      input: total - 1000,
      cached: 2000,
      reason: 200,
      output: 1000,
    };
  });
  return {
    device: "Sample PC",
    now,
    events,
    daily: events,
    windows,
    gaps: 0,
    activity: { summary: { lifetimeTokens: 4500000 } },
    settings: {
      alerts: [],
      alias: {},
      payments: [],
      rates: {},
      renew: day(now + 12 * 86400000),
    },
    plan: "DEMO",
  };
}
