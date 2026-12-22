/* GEOSMIN R32: anonymous aggregate events; never reads names, dates, photos or answers. */
(function(root){
  'use strict';
  const origin='https://neogeosmin-hub.github.io';
  const langs=new Set(['tr','en','es-MX','es-AR','zh','hi','ar','fr','bn','pt','ru','ur','id','de','ja','ko']);
  const worlds=['terra','ante_lucem','reversum','terra_nova','oneira','crystallis','parallela'];
  const aliases={instagram:'instagram',ig:'instagram',facebook:'facebook',fb:'facebook',x:'x',twitter:'x',tiktok:'tiktok',goodreads:'goodreads',google:'google',whatsapp:'whatsapp',author:'author'};
  function sourceOf(href,referrer){
    try{const raw=new URL(href).searchParams.get('utm_source')||'';const key=raw.toLowerCase();if(Object.hasOwn(aliases,key))return aliases[key];}catch{}
    if(!referrer)return 'direct_unknown';
    try{const h=new URL(referrer).hostname.toLowerCase();const match=(d)=>h===d||h.endsWith('.'+d);
      if(match('instagram.com'))return 'instagram';if(match('facebook.com')||match('fb.com'))return 'facebook';
      if(match('x.com')||match('twitter.com')||h==='t.co')return 'x';if(match('tiktok.com'))return 'tiktok';
      if(match('goodreads.com'))return 'goodreads';if(match('whatsapp.com'))return 'whatsapp';
      if(match('google.com')||match('google.com.tr'))return 'google';if(h==='sites.google.com')return 'author';
      return 'other';
    }catch{return 'direct_unknown';}
  }
  function canCount(win){return !(win.navigator.globalPrivacyControl===true||String(win.navigator.doNotTrack)==='1'||String(win.doNotTrack)==='1');}
  function endpoint(win){if(win.location.origin!==origin||!/^\/geosmin-2147\/?(?:index\.html)?$/.test(win.location.pathname))return null;return 'https://geosmin-country.neogeosmin.workers.dev/metrics';}
  function boot(win){
    const doc=win.document,url=endpoint(win);if(!url||!canCount(win))return null;
    const now=()=>win.performance.now();let last=now(),lastInput=last,visible=doc.visibilityState==='visible',fraction=0,activeTotal=0,queue=[],mode=null,completed=false,gifted=false,worldSet=new Set(),stopped=false;
    function queueEvent(metric,dimension='all',amount=1){if(stopped||!canCount(win))return;queue.push([metric,dimension,amount]);if(queue.length>=12)flush();}
    function flush(){if(!canCount(win)){queue=[];stopped=true;return;}if(!queue.length)return;const events=queue.splice(0,12);try{void win.fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(events),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});}catch{}if(queue.length)flush();}
    function tick(){const t=now();if(visible&&!stopped&&activeTotal<7200){const eligible=Math.max(0,Math.min(t,lastInput+90000)-last);fraction+=Math.min(eligible,20000)/1000;const n=Math.min(Math.floor(fraction),7200-activeTotal);if(n>0){fraction-=n;activeTotal+=n;queueEvent('active_seconds','all',n);}}last=t;}
    function activity(){tick();lastInput=now();}
    function visibility(){tick();visible=doc.visibilityState==='visible';last=now();if(visible)lastInput=last;else flush();}
    queueEvent('visit',sourceOf(win.location.href,doc.referrer));flush();
    for(const type of ['pointerdown','touchstart','keydown','scroll'])doc.addEventListener(type,activity,{capture:true,passive:true});
    doc.addEventListener('visibilitychange',visibility);
    win.addEventListener('pagehide',()=>{tick();flush();});
    win.addEventListener('pageshow',()=>{last=now();visible=doc.visibilityState==='visible';});
    const timer=win.setInterval(()=>{tick();flush();},15000);
    function language(){const value=doc.getElementById('language')?.value;return langs.has(value)?value:null;}
    const api={
      start(value){if(value!=='short'&&value!=='full')return;mode=value;completed=false;gifted=false;worldSet=new Set();queueEvent('start',mode);{const l=language();if(l)queueEvent('language',l);}flush();},
      complete(){if(!mode||completed)return;completed=true;queueEvent('complete',mode);flush();},
      reset(){mode=null;completed=false;gifted=false;worldSet=new Set();},
      world(id){if(!mode||!completed||!Number.isInteger(id)||!worlds[id]||worldSet.has(id))return;worldSet.add(id);queueEvent('world',worlds[id]);flush();},
      gift(){if(!mode||!completed||gifted)return;gifted=true;queueEvent('gift','all');flush();},
      download(){if(!gifted)return;queueEvent('download_request','all');flush();},
      stop(){stopped=true;queue=[];win.clearInterval(timer);}
    };
    function book(event){const a=event.target?.closest?.('a[href]');if(!a)return;try{const dest=new URL(a.href);if(['amazon.com','www.amazon.com'].includes(dest.hostname)&&/^\/dp\/B0HTM4TGD6\/?$/i.test(dest.pathname)){queueEvent('book_click','all');flush();}}catch{}}
    doc.addEventListener('click',book,true);doc.addEventListener('auxclick',e=>{if(e.button===1)book(e);},true);
    return api;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={boot,sourceOf,endpoint,canCount,worlds,langs};
  if(root?.document){try{root.GEOSMIN_ANALYTICS=boot(root);}catch{/* Analytics must never interfere with the story. */}}
})(typeof window!=='undefined'?window:null);
