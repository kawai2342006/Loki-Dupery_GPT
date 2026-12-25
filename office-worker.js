// Scoped to the current Pages folder. Only app files listed below are served.
const prefix='dupery-office:'+self.registration.scope+':';
const nameOfCache=prefix+'20261225rea11';
const shell=['index.html','assets/engine.js','assets/app.js','assets/symbols.js','assets/office.css'];
const pictures=[
  "assets/locations.webp",
  "assets/badge.svg",
  "assets/bgm.mp3",
  "assets/sfx/knock-1.mp3",
  "assets/sfx/knock-2.mp3",
  "assets/sfx/knock-3.mp3",
  "assets/sfx/door-locked.mp3",
  "assets/sfx/arrest.mp3",
  "assets/sfx/arrest-hold.mp3",
  "assets/sfx/arrest-slam.mp3",
  "assets/sfx/arrest-fail.mp3",
  "assets/sfx/clock-bell.mp3",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/obscured.svg",
  "assets/office.webp",
  "assets/roles/accountant.svg",
  "assets/roles/alerter.svg",
  "assets/roles/artist.svg",
  "assets/roles/assassin.svg",
  "assets/roles/bad-cop.svg",
  "assets/roles/barkeep.svg",
  "assets/roles/belfry.svg",
  "assets/roles/blood-hound.svg",
  "assets/roles/bounty-hunter.svg",
  "assets/roles/broker.svg",
  "assets/roles/casanova.svg",
  "assets/roles/charmer.svg",
  "assets/roles/chatter-box.svg",
  "assets/roles/cleanup-crew.svg",
  "assets/roles/clock-maker.svg",
  "assets/roles/conman.svg",
  "assets/roles/copycat.svg",
  "assets/roles/critic.svg",
  "assets/roles/detractor.svg",
  "assets/roles/doppelganger.svg",
  "assets/roles/drunkard.svg",
  "assets/roles/empath.svg",
  "assets/roles/fall-guy.svg",
  "assets/roles/fearmonger.svg",
  "assets/roles/fugitive.svg",
  "assets/roles/gargoyle.svg",
  "assets/roles/gentleman.svg",
  "assets/roles/good-cop.svg",
  "assets/roles/gossip.svg",
  "assets/roles/hermit.svg",
  "assets/roles/hitman.svg",
  "assets/roles/iconographer.svg",
  "assets/roles/idol.svg",
  "assets/roles/interceptor.svg",
  "assets/roles/jinx.svg",
  "assets/roles/journalist.svg",
  "assets/roles/judge.svg",
  "assets/roles/kingpin.svg",
  "assets/roles/landlord.svg",
  "assets/roles/librarian.svg",
  "assets/roles/maid.svg",
  "assets/roles/mailman.svg",
  "assets/roles/mathematician.svg",
  "assets/roles/milkman.svg",
  "assets/roles/mobster.svg",
  "assets/roles/mole.svg",
  "assets/roles/mythomaniac.svg",
  "assets/roles/partner.svg",
  "assets/roles/plant.svg",
  "assets/roles/poisoner.svg",
  "assets/roles/politician.svg",
  "assets/roles/preacher.svg",
  "assets/roles/priest.svg",
  "assets/roles/private-eye.svg",
  "assets/roles/publisher.svg",
  "assets/roles/recruiter.svg",
  "assets/roles/reporter.svg",
  "assets/roles/researcher.svg",
  "assets/roles/romantic.svg",
  "assets/roles/sawbones.svg",
  "assets/roles/scoundrel.svg",
  "assets/roles/scrambler.svg",
  "assets/roles/serial-killer.svg",
  "assets/roles/skeptic.svg",
  "assets/roles/smoker.svg",
  "assets/roles/sniper.svg",
  "assets/roles/spectre.svg",
  "assets/roles/stalker.svg",
  "assets/roles/strangler.svg",
  "assets/roles/surgeon.svg",
  "assets/roles/tailor.svg",
  "assets/roles/teacher.svg",
  "assets/roles/therapist.svg",
  "assets/roles/travel-agent.svg",
  "assets/roles/vigilante.svg",
  "assets/roles/wanderer.svg",
  "assets/roles/wannabe.svg",
  "assets/roles/watchmaker.svg",
  "assets/roles/weatherman.svg",
  "assets/roles/witness.svg",
  "assets/roles/youngster.svg",
  "assets/touch.png",
  "office.webmanifest"
];
const localURL=file=>new URL(file,self.registration.scope).href;
const shellURLs=new Set(shell.map(localURL));
const artURLs=new Set(pictures.map(localURL));
async function prepare(){
  const cache=await caches.open(nameOfCache);
  await cache.addAll(shell.map(file=>new Request(localURL(file),{cache:'reload'})));
  // Missing artwork must never prevent the game from being installed.
  for(let i=0;i<pictures.length;i+=8){
    await Promise.all(pictures.slice(i,i+8).map(async file=>{
      try{ await cache.add(new Request(localURL(file),{cache:'reload'})); }catch{}
    }));
  }
}
self.addEventListener('install',event=>event.waitUntil(prepare().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==nameOfCache).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
async function serveMedia(request,response){
  const range=request.headers.get('range');
  if(!range)return response;
  const buf=await response.clone().arrayBuffer();
  const total=buf.byteLength;
  const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if(!m)return response;
  let start=m[1]===''?0:Number(m[1]);
  let end=m[2]===''?total-1:Math.min(Number(m[2]),total-1);
  if(m[1]===''&&m[2]!==''){
    const suffix=Number(m[2]);
    start=Math.max(0,total-suffix);
    end=total-1;
  }
  if(isNaN(start)||isNaN(end)||start>end||start>=total){
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
  }
  const slice=buf.slice(start,end+1);
  const headers=new Headers(response.headers);
  headers.set('Content-Range',`bytes ${start}-${end}/${total}`);
  headers.set('Content-Length',String(slice.byteLength));
  headers.set('Accept-Ranges','bytes');
  return new Response(slice,{status:206,statusText:'Partial Content',headers});
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  url.search=''; url.hash='';
  const file=url.href===self.registration.scope?localURL('index.html'):url.href;
  if(!shellURLs.has(file)&&!artURLs.has(file))return;
  event.respondWith((async()=>{
    const cache=await caches.open(nameOfCache);
    const hit=await cache.match(file);
    if(hit)return serveMedia(event.request,hit);
    try{
      const live=await fetch(new Request(file));
      if(live.ok){
        try{await cache.put(file,live.clone())}catch{}
        return serveMedia(event.request,live);
      }
      const fallback=await cache.match(file);
      return fallback?serveMedia(event.request,fallback):live;
    }catch(err){
      const copy=await cache.match(file);
      if(copy)return serveMedia(event.request,copy);
      throw err;
    }
  })());
});
