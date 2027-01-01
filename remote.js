const local = location.hostname === "127.0.0.1";
const bytes = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );
async function rpc(c, op, token, payload = "") {
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(c.url))
    throw Error("Invalid relay");
  let r = await fetch(c.url + "/rest/v1/rpc/pulse", {
    method: "POST",
    headers: { apikey: c.apikey, "content-type": "application/json" },
    body: JSON.stringify({ op, token, payload }),
    redirect: "error",
  });
  if (!r.ok) throw Error("Access expired. Pair again from Devices.");
  return r.json();
}
async function remote() {
  if (location.hash.length > 1) {
    const c = JSON.parse(
      new TextDecoder().decode(bytes(location.hash.slice(1))),
    );
    history.replaceState(null, "", location.pathname);
    if (
      !confirm(
        "Connect this phone to the Codex Pulse desktop that displayed this code?",
      )
    )
      throw Error("Pairing cancelled");
    c.read = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
    await rpc(c, "claim", c.ticket, c.read);
    delete c.ticket;
    localStorage.pulse = JSON.stringify(c);
  }
  if (!localStorage.pulse)
    throw Error("Scan the QR code in Devices on your desktop.");
  const c = JSON.parse(localStorage.pulse);
  let raw = await rpc(c, "read", c.read);
  if (!raw) return { busy: true };
  let blob = bytes(raw),
    key = await crypto.subtle.importKey(
      "raw",
      Uint8Array.from(c.key.match(/../g), (x) => parseInt(x, 16)),
      "AES-GCM",
      false,
      ["decrypt"],
    );
  return JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: blob.slice(0, 12) },
        key,
        blob.slice(12),
      ),
    ),
  );
}
if (!local && "serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js");
async function push() {
  if (
    !("Notification" in window) ||
    (await Notification.requestPermission()) !== "granted"
  )
    throw Error("Allow notifications on this device first.");
  const c = JSON.parse(localStorage.pulse),
    reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: bytes(c.vapid),
  });
  await rpc(c, "subscribe", c.read, JSON.stringify(sub));
}
