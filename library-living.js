(()=>{"use strict";
const scenes=[{"id":"classic","desktop":"library-desktop.svg","mobile":"library-mobile.svg"},{"id":"enchanted-academy","desktop":"assets/library-enchanted-academy.webp","mobile":"assets/library-enchanted-academy-mobile.webp"},{"id":"royal-baroque","desktop":"assets/library-royal-baroque.webp","mobile":"assets/library-royal-baroque-mobile.webp"},{"id":"forest-tree","desktop":"assets/library-forest-tree.webp","mobile":"assets/library-forest-tree-mobile.webp"},{"id":"celestial-observatory","desktop":"assets/library-celestial-observatory.webp","mobile":"assets/library-celestial-observatory-mobile.webp"},{"id":"oriental-golden","desktop":"assets/library-oriental-golden.webp","mobile":"assets/library-oriental-golden-mobile.webp"},{"id":"crystal-winter","desktop":"assets/library-crystal-winter.webp","mobile":"assets/library-crystal-winter-mobile.webp"},{"id":"floating-library","desktop":"assets/library-floating-library.webp","mobile":"assets/library-floating-library-mobile.webp"},{"id":"old-university","desktop":"assets/library-old-university.webp","mobile":"assets/library-old-university-mobile.webp"}];
const EPOCH=Date.UTC(2026,0,1),HOLD=42000,FADE=12000,SLOT=HOLD+FADE;
const params=new URLSearchParams(location.search),preview=scenes.findIndex(x=>x.id===params.get("library")),previewStart=Date.now();
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width:760px) and (orientation:portrait)");
const sky=document.createElement("div");sky.id="writers-live-library";sky.setAttribute("aria-hidden","true");
function makeLayer(){const el=document.createElement("img");el.className="writers-library-scene";el.alt="";el.decoding="async";el.draggable=false;el.style.visibility="hidden";sky.append(el);return {el,index:-1,path:"",ready:false,loading:false,token:0,retry:0,loadedAt:0}}
let base=makeLayer(),upper=makeLayer();
const glow=document.createElement("div");glow.className="writers-library-glow";sky.append(glow);
const dust=document.createElement("div");dust.className="writers-library-dust";for(let i=0;i<16;i++){const p=document.createElement("i");p.style.cssText="--x:"+((i*37+11)%97)+"%;--y:"+((i*23+17)%88+4)+"%;--s:"+(1+i%3)+"px;--time:"+(12+i*7%23)+"s;--delay:-"+(i*3%19)+"s;--move:"+(i%2?1:-1)*(18+i*13%36)+"px";dust.append(p)}sky.append(dust);document.body.prepend(sky);
const mod=(v,n)=>((v%n)+n)%n;
const ease=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)};
function phase(){const time=preview>=0?Date.now()-previewStart+preview*SLOT:Date.now()-EPOCH;return {index:mod(Math.floor(time/SLOT),scenes.length),elapsed:mod(time,SLOT)}}
let timer=0,frame=0,paused=false,frozen=null,handoff=null;
function alpha(l,n){const a=String(Math.max(0,Math.min(1,n)));if(l.el.style.opacity!==a)l.el.style.opacity=a}
function assign(){base.el.style.zIndex=0;upper.el.style.zIndex=1;alpha(base,1);alpha(upper,0)}
assign();
function clear(){clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0}
function later(ms){if(!paused&&!document.hidden)timer=setTimeout(tick,Math.max(20,ms))}
function nextFrame(){if(!paused&&!document.hidden)frame=requestAnimationFrame(tick)}
function request(l,index,priority){const item=scenes[index],path=mobile.matches?item.mobile:item.desktop;if(l.index===index&&l.path===path&&(l.loading||l.ready||Date.now()<l.retry))return;
 const token=++l.token;l.index=index;l.path=path;l.loading=true;l.ready=false;l.retry=0;l.el.fetchPriority=priority;l.el.style.visibility="hidden";
 const onReady=()=>{if(l.token!==token||!l.el.naturalWidth||l.ready)return;l.ready=true;l.loading=false;l.loadedAt=performance.now();l.el.style.visibility="visible";if(!paused&&!document.hidden)tick()};
 l.el.onload=onReady;
 l.el.onerror=()=>{if(l.token!==token)return;l.ready=false;l.loading=false;l.retry=Date.now()+15000;if(!paused&&!document.hidden)later(500)};
 l.el.src=path;if(l.el.complete&&l.el.naturalWidth)queueMicrotask(onReady);
}
function promote(){const previous=base;base=upper;upper=previous;handoff=null;assign()}
function tick(){
 clear();if(paused||document.hidden)return;const p=phase(),still=reduced.matches;if(still&&frozen===null)frozen=p.index;const now=still?frozen:p.index,next=(now+1)%scenes.length;
 if(upper.index===now&&upper.ready){if(!base.ready||still||Number(upper.el.style.opacity)>=.995)promote();else{if(!handoff||handoff.index!==now)handoff={index:now,begin:performance.now(),from:Number(upper.el.style.opacity)||0};const x=ease((performance.now()-handoff.begin)/650);alpha(upper,handoff.from+(1-handoff.from)*x);if(x<1){nextFrame();return}promote()}}
 if(base.index!==now||!base.ready){if(!base.ready){request(base,now,"high");if(!still)request(upper,next,"low")}else{handoff=null;alpha(upper,0);request(upper,now,"high")}if(!base.ready&&upper.ready&&upper.index===next)alpha(upper,1);later(400);return}
 alpha(base,1);if(still){alpha(upper,0);return}request(upper,next,"low");
 if(p.elapsed>=HOLD&&upper.index===next&&upper.ready){const mix=ease((p.elapsed-HOLD)/FADE)*ease((performance.now()-upper.loadedAt)/600);alpha(upper,mix);nextFrame()}else{alpha(upper,0);later(Math.min(2500,p.elapsed<HOLD?HOLD-p.elapsed:SLOT-p.elapsed))}
}
function pause(){paused=true;clear();sky.classList.add("writers-library-paused")}
function resume(){if(document.hidden){pause();return}paused=false;frozen=null;handoff=null;sky.classList.remove("writers-library-paused");tick()}
function resize(){base.ready=upper.ready=false;base.index=upper.index=-1;resume()}
document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());window.addEventListener("pagehide",pause);window.addEventListener("pageshow",resume);
reduced.addEventListener?reduced.addEventListener("change",resume):reduced.addListener(resume);
mobile.addEventListener?mobile.addEventListener("change",resize):mobile.addListener(resize);
resume();
})();