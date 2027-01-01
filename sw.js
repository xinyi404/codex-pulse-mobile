self.addEventListener("push", (event) =>
  event.waitUntil(
    self.registration.showNotification("Codex Pulse", {
      body: "A usage or billing update is available.",
      icon: "small.png",
    }),
  ),
);
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow("./"));
});
