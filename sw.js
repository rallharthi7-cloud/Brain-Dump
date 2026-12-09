/* Brain Dump 🧠: تنبيهات فقط (ما يخزن الصفحات، عشان التحديثات توصل على طول) */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
async function cfg(k, v){
  const c = await caches.open("bd-cfg");
  if(v !== undefined){ await c.put("./_cfg/" + k, new Response(JSON.stringify(v))); return v; }
  const r = await c.match("./_cfg/" + k); return r ? r.json() : null;
}
self.addEventListener("message", e => {
  const d = e.data || {};
  e.waitUntil((async () => { if(d.api) await cfg("api", d.api); if(d.who !== undefined) await cfg("who", d.who); })());
});
self.addEventListener("push", e => e.waitUntil((async () => {
  let items = [];
  try{
    const api = await cfg("api"), who = (await cfg("who")) || "", since = (await cfg("since")) || 0;
    if(api){
      const j = await (await fetch(api + "?action=inbox&since=" + since + "&who=" + encodeURIComponent(who) + "&t=" + Date.now())).json();
      items = (j && j.items) || [];
      if(items.length) await cfg("since", Math.max(...items.map(x => x.at)));
    }
  }catch(err){}
  if(!items.length) items = [{id: "x" + Date.now(), title: "🧠 Brain Dump", body: "عندك تذكير، افتحي التطبيق"}];
  await Promise.all(items.map(n => self.registration.showNotification(n.title, {body: n.body, tag: n.id, icon: "icon-192.png", badge: "icon-192.png", data: {url: "./", open: /أذكار/.test(n.title || "") ? "azkar" : ""}, lang: "ar", dir: "rtl"})));
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = (e.notification.data || {}).open || "";
    const w = open ? cfg("open", {t: open, at: Date.now()}) : null;
    const all = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    if(all.length){ const c = await all[0].focus(); if(w) await w; if(open) (c || all[0]).postMessage({open}); return; }
    if(w) await w;
    return self.clients.openWindow(self.registration.scope + (open ? "#open=" + open : ""));
  })());
});
