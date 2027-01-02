// EuMinistro — guarda só os arquivos do próprio app para abrir rápido/offline.
// Não mexe em nenhuma outra página do site (S.O.G.I. continua igual).
const V = 'euministro-v1';
const ARQ = ['euministro.html','euministro.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-96.png','logo-basilica.jpg','logo-mesce.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(ARQ.map(a => c.add(a).catch(()=>{})))).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('euministro-') && k !== V).map(k => caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const nome = u.pathname.split('/').pop();
  if (!ARQ.includes(nome)) return;              // qualquer outra página: passa direto
  e.respondWith(caches.open(V).then(async c => {
    const guardado = await c.match(e.request, {ignoreSearch:true});
    const rede = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || rede;                    // abre na hora com o guardado e atualiza por trás
  }));
});
