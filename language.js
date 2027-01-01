// Preserve form values, event handlers and internal routing keys when changing language.
const translations = {
  "Viewer access": "查看权限",
  "Check access": "检查权限",
  "Read-only access includes projects, usage, billing and alerts. Only invite people you trust.":
    "查看者可读取项目、用量、账单和提醒。请仅邀请你信任的人。",
  Connected: "已连接",
  "Invitation pending": "等待接受",
  Expires: "过期时间",
  "Last sync": "上次同步",
  "Cancel invite": "取消邀请",
  "Revoke access": "撤销权限",
  "＋ Invite viewer": "＋ 邀请查看者",
  "All five slots are in use. Revoke a viewer to make space.":
    "5 个名额已用完。撤销一名查看者即可腾出名额。",
  "Each invite works once and expires in 5 minutes. Revoking stops future access only.":
    "邀请仅限使用一次，5 分钟内有效。撤销权限仅阻止后续访问。",
  "Name this person or device": "输入姓名或设备名称",
  "Choose a unique name up to 48 characters.":
    "请使用不重复的名称，最多 48 个字符。",
  "Share your full dashboard, including billing and project details, with this viewer?":
    "确认向此人分享完整仪表盘，包括账单和项目详情？",
  "Private invitation": "私人邀请",
  "Copy invite link": "复制邀请链接",
  "Scan this code or send the link privately. The first person to accept gets access.":
    "扫码或私下发送链接。仅第一个接受邀请的人获得权限。",
  "Copied. Send this link privately.": "已复制。请私下发送链接。",
  "Revoke this viewer's access?": "撤销此人的查看权限？",
  "Read-only · synced from Windows": "只读 · 从 Windows 同步",
  "Access revoked. Ask for another invitation.": "权限已撤销，请申请新邀请。",
  "This invitation was used or expired.": "邀请已使用或已过期。",
  "Supabase is configured. Pair a phone to start encrypted sync.":
    "Supabase 已配置。配对手机以开始加密同步。",
  "Supabase is configured. Phone hosting is pending.":
    "Supabase 已配置。手机网页尚未部署。",
  Synced: "已同步",
  "Sync failed": "同步失败",
  Pairing: "正在配对",
  "Monthly Plus plan": "Plus 月付方案",
  "Purchased on": "购买日期",
  "Monthly fee (RM)": "月费 (RM)",
  "Expected today": "预计今天续费",
  "Enter a purchase date and monthly fee": "请输入购买日期和月费",
  "Payment already recorded": "该笔付款已记录",
  Overview: "概览",
  Projects: "项目",
  Models: "模型",
  Activity: "活动",
  Insights: "用量分析",
  Billing: "账单",
  Alerts: "提醒",
  Devices: "设备",
  "↻ Refresh": "↻ 刷新",
  "Toggle theme": "切换主题",
  Close: "关闭",
  "Reading usage…": "正在读取用量…",
  "Reading…": "读取中…",
  "Connecting to Codex…": "正在连接 Codex…",
  Today: "今天",
  "7 days": "近 7 天",
  "30 days": "近 30 天",
  Custom: "自定义",
  From: "开始",
  To: "结束",
  "Export CSV": "导出 CSV",
  "5-hour allowance": "5 小时额度",
  "Weekly allowance": "每周额度",
  "Gathering data": "正在收集数据",
  "Awaiting refresh": "等待刷新",
  "Last known": "上次读数",
  "At risk": "可能提前用完",
  "On track": "用量正常",
  Exhausted: "已用完",
  Unavailable: "暂无数据",
  left: "剩余",
  "Pace ↗": "用量趋势 ↗",
  "No reset data": "暂无重置时间",
  "5-hour pace": "5 小时用量趋势",
  "Weekly pace": "每周用量趋势",
  "Stale snapshot. Refresh before relying on these figures.":
    "数据已过期，请先刷新。",
  "Tracked project tokens": "已记录的项目词元",
  "Local days with records · select a bar for details":
    "按本地日期统计 · 点击柱形查看详情",
  "Account activity": "账户活动",
  "Lifetime tokens reported by Codex": "Codex 报告的累计词元数",
  "Account coverage may differ from project logs. Totals are shown separately.":
    "账户与项目日志的统计范围可能不同，分别显示总量。",
  "Top projects · share of tracked tokens": "主要项目 · 已记录词元占比",
  "All projects →": "全部项目 →",
  "Next renewal": "下次续费",
  "Date unknown": "日期未知",
  "Tracked projects": "已记录的项目",
  Details: "详情",
  "Use the same alias to group folders. Shares are based on recorded tokens, independent of plan limits.":
    "使用相同别名合并文件夹。占比按已记录词元计算，与套餐额度无关。",
  "No tracked activity in this period.": "此期间暂无活动。",
  "Sessions · up to 90 days": "会话 · 最多 90 天",
  "Set USD rates per million": "设置每百万词元的美元单价",
  "No models recorded.": "暂无模型记录。",
  "Local days with usage": "每日用量（本地时间）",
  "By hour · last 90 days within selection":
    "按小时统计 · 所选日期内最近 90 天",
  "Account daily records": "账户每日记录",
  "No records": "暂无记录",
  "Consumption insights": "用量分析",
  "No tracked usage for these dates.": "所选日期内暂无用量记录。",
  "Token mix": "词元明细",
  "Usage calendar": "用量日历",
  Inspect: "查看",
  "Hourly and session figures use the most recent 90 days of detail. Set model rates in Models to estimate API value.":
    "小时和会话统计使用最近 90 天的明细。请在「模型」中设置单价以估算 API 费用。",
  "Subscription renewal": "订阅续费",
  Unknown: "未知",
  "Enter the date shown in ChatGPT Settings → Billing.":
    "请输入 ChatGPT「设置 → 账单」中显示的日期。",
  "Next payment": "下次付款",
  Save: "保存",
  "Reminders · 7 days and 1 day before renewal": "续费前 7 天和 1 天提醒",
  "Allowance resets are independent of payments.": "额度重置与付款互不影响。",
  "Recorded payments": "付款记录",
  "Paid on": "付款日期",
  Amount: "金额",
  Currency: "币种",
  "Add payment": "添加付款",
  "Past date · update after renewal": "日期已过，续费后请更新",
  Notifications: "通知",
  "Mute all": "全部静音",
  "Mute spikes": "关闭用量突增提醒",
  "Mute forecasts": "关闭预测提醒",
  "Quiet from hour (0–23)": "免打扰开始时间（0–23 时）",
  "Until hour": "结束时间（小时）",
  "Credit threshold": "点数余额阈值",
  "Test notification": "测试通知",
  "Alert history": "提醒记录",
  "No alerts yet.": "暂无提醒。",
  "Cloud projects without matching session records cannot be assigned.":
    "无法归类没有匹配会话记录的云端项目。",
  "Phone access": "手机访问",
  "Sync is off. Requires a configured Supabase relay and HTTPS phone app.":
    "同步已关闭。请先配置 Supabase 中继和 HTTPS 手机应用。",
  "Pair phone": "配对手机",
  "Revoke phone": "取消手机授权",
  "Forget this device": "忘记此设备",
  "Enable phone notifications": "启用手机通知",
  "Phone alerts enabled": "已启用手机提醒",
  "Scan on your phone": "请用手机扫码",
  "Scan within 5 minutes. Keep this code private.":
    "请在 5 分钟内扫描，切勿分享此码。",
  "Paste pairing link": "粘贴配对链接",
  "Complete the payment details": "请填写完整的付款信息",
  "Enter three non-negative numbers": "请输入三个非负数",
  "Phone sync needs a relay. See PHONE.md in the app folder.":
    "手机同步需要中继服务。请查看应用目录下的 PHONE.md。",
  "Project alias (blank restores name)": "项目别名（留空恢复原名）",
  "Input, cached input, output in USD per million, separated by commas":
    "输入、缓存输入、输出的每百万词元美元单价，以逗号分隔",
  "Replace the currently paired phone?": "替换当前已配对的手机？",
  "Revoke future phone access?": "取消手机访问权限？",
};
function chinese(t) {
  if (Object.hasOwn(translations, t)) return translations[t];
  return t
    .replace(" / month", " / 月")
    .replace(" days until expected renewal", " 天后预计续费")
    .replace("Renewal reminder", "续费提醒")
    .replace(/^Reset in pending$/, "等待重置")
    .replace(
      /^Reset in (?:(\d+)d )?(\d+)h (\d+)m$/,
      (_, d, h, m) => (d ? d + " 天 " : "") + h + " 小时 " + m + " 分后重置",
    )
    .replace(/^Reset · /, "重置时间 · ")
    .replace(/^Empty around /, "预计用完时间 ")
    .replace(/^Est. (.*) left at reset$/, "重置时预计剩余 $1")
    .replace(
      /^Remaining allowance · (\d+) recent readings$/,
      "剩余额度 · 最近 $1 次读数",
    )
    .replace(/^Available budget · /, "可用额度 · ")
    .replace(/^Observed · /, "实际用量 · ")
    .replace(/ (?:percentage )?points per hour/, " 个百分点/小时")
    .replace(/ (?:percentage )?points per day/, " 个百分点/天")
    .replace(
      /^Estimates need.*(24 hours|30 minutes).*$/,
      (_, p) =>
        "预测需要连续记录 " +
        (p === "24 hours" ? "24 小时" : "30 分钟") +
        "且用量有所增加。两个额度分别重置。",
    )
    .replace(/^Latest daily record · /, "最新日记录 · ")
    .replace(/^Rename /, "重命名 ")
    .replace(/^Skip /, "跳过 ")
    .replace(/^Input /, "输入 ")
    .replace(" · Cached ", " · 缓存 ")
    .replace(/^Output /, "输出 ")
    .replace(" · Reasoning ", " · 推理 ")
    .replace("Estimated API value", "估算 API 费用")
    .replace("Unpriced", "未设单价")
    .replace(" · partial", " · 部分估算")
    .replace(
      ". Cached and reasoning tokens overlap input and output.",
      "。缓存和推理词元分别包含在输入和输出中。",
    )
    .replace("min between readings", "分钟（首末读数间隔）")
    .replace(/^Credits · /, "点数余额 · ")
    .replace(" · Automatic reload status unknown", " · 自动充值状态未知")
    .replace(" days · manually entered", " 天 · 手动输入")
    .replace(/^Last read · /, "最近读取 · ")
    .replace(/^Unresolved local records · /, "无法识别的本地记录 · ")
    .replace(
      "This PC · Updated every 5 minutes while monitoring",
      "本机 · 监测时每 5 分钟更新",
    )
    .replace(
      "Remote snapshot · Updated every 5 minutes while monitoring",
      "远程快照 · 监测时每 5 分钟更新",
    )
    .replace("Test notification", "测试通知")
    .replace("Offline or stale · ", "离线或数据已过期 · ")
    .replace(/^used (.*) of tracked tokens\./, "占已记录词元的 $1。")
    .replace("was the most used model at", "是用量最高的模型，共")
    .replace("Peak hour", "用量高峰")
    .replace("local time", "本地时间")
    .replace("Largest session", "用量最大的会话")
    .replace("Last reading", "最后记录")
    .replace("12 weeks ending ", "12 周用量 · 截至 ")
    .replace(
      "Brighter days have more tracked tokens. Only selected dates are colored.",
      "颜色越亮，用量越大。仅标记选中范围内的日期。",
    )
    .replace(" tracked tokens", " 个已记录词元")
    .replace(" tokens", " 个词元")
    .replace("No selected records", "暂无所选记录")
    .replace("Unavailable", "暂无数据")
    .replace("Unknown", "未知");
}
let language = localStorage.pulseLanguage === "zh" ? "zh" : "en";
const tr = (t) => (language === "zh" ? chinese(t) : t);
const languageButton = document.querySelector("#language");
const originals = new WeakMap();
function translateUI() {
  const zh = language === "zh";
  document.documentElement.lang = zh ? "zh-Hans" : "en";
  languageButton.textContent = zh ? "文 / EN" : "A / 中";
  languageButton.title = zh ? "Switch to English" : "切换至简体中文";
  languageButton.setAttribute("aria-label", languageButton.title);
  document
    .querySelector("#theme")
    .setAttribute("aria-label", tr("Toggle theme"));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (
      !n.data.trim() ||
      n.parentElement.closest("#language, b, script, style")
    )
      continue;
    const old = originals.get(n);
    const source = old && n.data === old.display ? old.source : n.data;
    const display = source.replace(source.trim(), () => tr(source.trim()));
    originals.set(n, { source, display });
    if (display !== n.data) n.data = display;
  }
}
function applyLanguage(lang) {
  language = lang;
  localStorage.pulseLanguage = lang;
  translateUI();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelector("main").animate([{ opacity: 0.7 }, { opacity: 1 }], {
      duration: 190,
      easing: "ease-out",
    });
}
languageButton.onclick = async () => {
  const lang = language === "en" ? "zh" : "en";
  applyLanguage(lang);
  if (local)
    await fetch("/language", {
      method: "POST",
      headers: { "X-Pulse": "1" },
      body: JSON.stringify({ lang }),
    }).catch(() => {});
};
async function syncLanguage() {
  try {
    const r = await fetch("/language");
    if (r.ok) {
      const lang = await r.json();
      if (lang !== language) applyLanguage(lang);
    }
  } catch {}
}
translateUI();
if (local) {
  syncLanguage();
  setInterval(syncLanguage, 4000);
}

const changes = new MutationObserver(() => {
  changes.disconnect();
  translateUI();
  watchChanges();
});
function watchChanges() {
  changes.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}
watchChanges();
