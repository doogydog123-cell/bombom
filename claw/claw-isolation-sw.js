self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
 const request=event.request;
 const url=new URL(request.url);
 const scope=new URL(self.registration.scope);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const game=new URL('index.html',scope);
 const engine=new URL('assets/jolt-physics.multithread.wasm-compat.js',scope);
 const gamePage=request.mode==='navigate'&&(url.pathname===game.pathname||url.pathname===scope.pathname);
 const engineWorker=url.pathname===engine.pathname;
 if(!gamePage&&!engineWorker)return;
 event.respondWith((async()=>{
  const response=await fetch(request);
  if(!response.ok||response.redirected)return response;
  const headers=new Headers(response.headers);
  headers.set('Cross-Origin-Embedder-Policy','require-corp');
  if(gamePage)headers.set('Cross-Origin-Opener-Policy','same-origin');
  if(engineWorker)headers.set('Cross-Origin-Resource-Policy','same-origin');
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 })());
});
