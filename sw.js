// Keeps a copy of the page on the phone, so it opens with no signal. Sales themselves never pass through here.
var CACHE = "sales-page", PAGE = new URL("./", self.location).href;
function fresh() {
  return fetch(PAGE, { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    var copy = r.clone();
    return caches.open(CACHE).then(function (c) { return c.put(PAGE, copy); }).then(function () { return r; });
  });
}
self.addEventListener("install", function (e) { self.skipWaiting(); e.waitUntil(fresh()); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var path = new URL(e.request.url).pathname, home = new URL(PAGE).pathname;
  if (e.request.mode !== "navigate" || (path !== home && path !== home + "index.html")) return; // only the sales page itself
  var net = fresh();
  e.waitUntil(net.catch(function () {}));
  e.respondWith(Promise.race([net, new Promise(function (_, no) { setTimeout(no, 4000); })])
    .catch(function () { return caches.match(PAGE).then(function (hit) { return hit || net; }); }));
});
