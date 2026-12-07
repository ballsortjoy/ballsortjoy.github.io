/* Ball Sort Joy — original color sort puzzle. Canvas 2D + Web Audio, offline, saves to localStorage. */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const VERSION="1.0.0";

/* ---------------- icons (inline SVG, no emoji) ---------------- */
const SV=(p,f)=>`<svg viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={
 gear:SV('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 gift:SV('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
 wheel:SV('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>'),
 help:SV('<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a3 3 0 0 1 5.6 1c0 2-2.8 2.6-2.8 4.3"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/>'),
 play:SV('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'),
 back:SV('<path d="M15 5l-7 7 7 7"/>'),
 pause:SV('<path d="M9 5v14M15 5v14"/>'),
 undo:SV('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
 restart:SV('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
 bulb:SV('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
 plus:SV('<path d="M12 5v14M5 12h14"/>'),
 calendar:SV('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>'),
 chev:SV('<path d="M9 5l7 7-7 7"/>'),
 brush:SV('<path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 14.8 9.2 12z"/><path d="M8.5 13.5c-2 0-3.5 1.6-3.5 3.5 0 1.3-.8 2.3-2 2.5 1 1.1 2.6 1.5 4 1.5 2.5 0 4.5-2 4.5-4.5"/>'),
 lock:SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 clock:SV('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>'),
 moves:SV('<path d="M7 4v16M7 4L4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>'),
 star:SV('<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#FFC93C" stroke="#C47F00" stroke-width="1.4"/>',true),
 video:SV('<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/>'),
 next:SV('<path d="M5 12h13M13 6l6 6-6 6"/>'),
 home:SV('<path d="M3 11l9-7 9 7M5.5 9.5V20h13V9.5"/>'),
 check:SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC300" stroke="#B56F00" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#FFE680" stroke-width="2"/></svg>',
 x2:SV('<path d="M4 7l6 10M10 7l-6 10"/><path d="M14 9a3 3 0 0 1 6 0c0 2.5-6 5-6 8h6"/>'),
};
function paintIcons(root){(root||document).querySelectorAll('i[data-i]').forEach(e=>{if(!e.firstChild)e.innerHTML=ICONS[e.dataset.i]||'';});}
const ic=n=>`<i data-i="${n}">${ICONS[n]||''}</i>`;

/* ---------------- native bridge ---------------- */
const N=window.Android||null;
const DEF_CFG={adsEnabled:true,interstitialEvery:3,interstitialMinGapSec:90,firstInterstitialLevel:3,testAds:true};
function cfg(){try{if(N&&N.getConfig)return Object.assign({},DEF_CFG,JSON.parse(N.getConfig()));}catch(e){}return DEF_CFG;}
const rewardCbs={};
window.__reward=function(tag,ok){const cb=rewardCbs[tag];delete rewardCbs[tag];if(cb)cb(!!ok);};
let adCloseCb=null; window.__adClosed=function(){const c=adCloseCb;adCloseCb=null;music.resume();if(c)c();};
const Ads={
  rewarded(tag,cb){
    if(!cfg().adsEnabled){cb(true);return;}
    if(N&&N.showRewarded){
      if(N.isRewardedReady&&!N.isRewardedReady()){toast("Ad not ready – try again soon");N.loadRewarded&&N.loadRewarded();cb(false);return;}
      rewardCbs[tag]=cb;music.pause();N.showRewarded(tag);
    }else{toast("Test ad (preview)");setTimeout(()=>cb(true),400);}
  },
  lastInt:0,winsSince:0,
  maybeInterstitial(level,cb){
    const c=cfg();this.winsSince++;
    const gapOk=Date.now()-this.lastInt>=c.interstitialMinGapSec*1000;
    if(c.adsEnabled&&level>=c.firstInterstitialLevel&&this.winsSince>=c.interstitialEvery&&gapOk&&N&&N.showInterstitial){
      adCloseCb=cb;music.pause();
      if(N.showInterstitial()){this.winsSince=0;this.lastInt=Date.now();return;}
      adCloseCb=null;music.resume();
    }
    cb();
  },
  banner(v){try{N&&N.setBannerVisible&&N.setBannerVisible(!!v);}catch(e){}}
};
function vibrate(ms){if(!S.opts.vibe)return;try{if(N&&N.vibrate)N.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}}

/* ---------------- save ---------------- */
const KEY="bsj_save_v1";
const MODES=["classic","water","mystery","rush"];
const MODE_INFO={classic:{name:"Classic",cls:"classic"},water:{name:"Water Sort",cls:"water"},mystery:{name:"Mystery",cls:"mystery"},rush:{name:"Time Rush",cls:"rush"}};
function fresh(){return{coins:100,lvl:{classic:1,water:1,mystery:1,rush:1},cleared:{classic:0,water:0,mystery:0,rush:0},stars:{},
  skin:{classic:"glossy",water:"glass",mystery:"magic",rush:"sport"},owned:["glossy","glass","magic","sport"],
  hints:1,tubes:1,opts:{sound:true,music:false,vibe:true,cb:false},lastSpin:"",adSpins:0,adSpinDay:"",lastGift:"",daily:{date:"",done:false},streak:0,playMode:"classic"};}
let S;try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){S=fresh();}
for(const m of MODES){S.lvl[m]=S.lvl[m]||1;S.cleared[m]=S.cleared[m]||0;}
S.opts=Object.assign(fresh().opts,S.opts||{});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};

/* ---------------- colors & skins ---------------- */
const COLORS=["#EF4444","#3B82F6","#22C55E","#FACC15","#9B5DE4","#F97316","#F472B6","#22D3EE","#84CC16","#A0522D","#6366F1","#14B8A6"];
const CB_SHAPES=["circle","square","triangle","diamond","star","plus","cross","heart","ring","bars","hex","dots"];
const SKINS={
 classic:[{id:"glossy",name:"Glossy",ball:"glossy",tube:"glass",bg:["#1e2a5e","#0b1230"],price:0},
          {id:"neonlab",name:"Neon Lab",ball:"neon",tube:"neon",bg:["#15103a","#05030f"],price:300},
          {id:"candy",name:"Candy Pop",ball:"candy",tube:"pastel",bg:["#ffd6ec","#f7a8d0"],light:true,price:300}],
 water:[{id:"glass",name:"Crystal Glass",ball:"liquid",tube:"glass",bg:["#0f4c5c","#06222b"],price:0},
        {id:"juice",name:"Fresh Juice",ball:"juice",tube:"cup",bg:["#fff3c4","#ffd27a"],light:true,price:300},
        {id:"potion",name:"Potion Lab",ball:"liquid",tube:"flask",bg:["#2b1055","#0d0420"],price:300}],
 mystery:[{id:"magic",name:"Magic",ball:"glossy",tube:"glass",bg:["#3b1d7a","#140733"],price:0},
          {id:"galaxy",name:"Galaxy",ball:"planet",tube:"neon",bg:["#0b1a3d","#000510"],price:300},
          {id:"gems",name:"Gem Mine",ball:"gem",tube:"frost",bg:["#2d3a4a","#10161f"],price:300}],
 rush:[{id:"sport",name:"Sport",ball:"glossy",tube:"glass",bg:["#5a1630","#1f0610"],price:0},
       {id:"fire",name:"Fire Rush",ball:"neon",tube:"neon",bg:["#4a1500","#140500"],price:300},
       {id:"ice",name:"Ice Rush",ball:"matte",tube:"frost",bg:["#cfefff","#8fd0f0"],light:true,price:300}]
};
const skinOf=m=>SKINS[m].find(s=>s.id===S.skin[m])||SKINS[m][0];
function applyTheme(mode){const s=skinOf(mode);const a=$("#app");a.style.setProperty("--bg1",s.bg[0]);a.style.setProperty("--bg2",s.bg[1]);a.classList.toggle("light",!!s.light&&curScreen()==="game");}
function homeTheme(){const a=$("#app");a.style.setProperty("--bg1","#1e2a5e");a.style.setProperty("--bg2","#0b1230");a.classList.remove("light");}

/* ---------------- RNG ---------------- */
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ---------------- rules & solver ---------------- */
function topRun(t){if(!t.length)return 0;const c=t[t.length-1];let n=0;for(let i=t.length-1;i>=0&&t[i]===c;i--)n++;return n;}
function isDone(t,cap){return t.length===cap&&topRun(t)===cap;}
function canMove(tubes,a,b,cap){if(a===b)return false;const A=tubes[a],B=tubes[b];if(!A.length||B.length>=cap)return false;if(isDone(A,cap))return false;return!B.length||B[B.length-1]===A[A.length-1];}
function solved(tubes,cap){return tubes.every(t=>!t.length||isDone(t,cap));}
function keyOf(tubes){return tubes.map(t=>t.join(",")).sort().join("|");}
function solve(start,cap,limit){
  limit=limit||120000;const seen=new Set();let nodes=0;const path=[];
  const tubes=start.map(t=>t.slice());
  function rec(){
    if(solved(tubes,cap))return true;
    if(++nodes>limit)return false;
    const k=keyOf(tubes);if(seen.has(k))return false;seen.add(k);
    const moves=[];
    for(let a=0;a<tubes.length;a++){const A=tubes[a];if(!A.length||isDone(A,cap))continue;const run=topRun(A);
      let emptyTried=false;
      for(let b=0;b<tubes.length;b++){if(!canMove(tubes,a,b,cap))continue;const B=tubes[b];
        if(!B.length){if(run===A.length||emptyTried)continue;emptyTried=true;}
        const amt=Math.min(run,cap-B.length);
        let score=B.length?10+B.length+(amt===run?5:0):(0);
        if(B.length&&topRun(B)===B.length)score+=6;
        moves.push([score,a,b,amt]);}}
    moves.sort((x,y)=>y[0]-x[0]);
    for(const[,a,b,amt]of moves){
      const A=tubes[a],B=tubes[b];for(let i=0;i<amt;i++)B.push(A.pop());path.push([a,b,amt]);
      if(rec())return true;
      path.pop();for(let i=0;i<amt;i++)A.push(B.pop());
    }
    return false;
  }
  return rec()?path:null;
}

/* ---------------- level generation ---------------- */
function levelSpec(mode,n){
  let k=n<=2?3:n<=26?Math.min(9,3+Math.floor((n-1)/4)):Math.min(12,9+Math.floor((n-26)/15));
  if(mode==="mystery")k=Math.min(Math.max(3,k-1),11);
  const cap=4;let empties=2;
  return{k,cap,empties};
}
function genLevel(mode,n,seedStr){
  const spec=seedStr?{k:9,cap:4,empties:2}:levelSpec(mode,n);
  const r=rng(hashStr(seedStr||(mode+":"+n+":bsj")));
  for(let attempt=0;attempt<60;attempt++){
    const balls=[];for(let c=0;c<spec.k;c++)for(let i=0;i<spec.cap;i++)balls.push(c);
    for(let i=balls.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[balls[i],balls[j]]=[balls[j],balls[i]];}
    const tubes=[];for(let t=0;t<spec.k;t++)tubes.push(balls.slice(t*spec.cap,(t+1)*spec.cap));
    for(let e=0;e<spec.empties;e++)tubes.push([]);
    if(tubes.some(t=>t.length&&topRun(t)>=3))continue;
    const sol=solve(tubes,spec.cap,spec.k>9?90000:60000);
    if(sol&&sol.length>=Math.min(4,spec.k)){return{tubes,cap:spec.cap,k:spec.k,sol};}
  }
  // fallback: guaranteed solvable by reverse-scramble (never happens in practice)
  const tubes=[];for(let c=0;c<spec.k;c++)tubes.push(Array(spec.cap).fill(c));tubes.push([],[]);
  for(let i=0;i<spec.k*8;i++){const a=Math.floor(r()*tubes.length),b=Math.floor(r()*tubes.length);if(a!==b&&tubes[a].length&&tubes[b].length<spec.cap)tubes[b].push(tubes[a].pop());}
  return{tubes,cap:spec.cap,k:spec.k,sol:solve(tubes,spec.cap,200000)||[]};
}

/* ---------------- audio ---------------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC;}
function tone(f,d,type,vol,delay,slide){if(!S.opts.sound)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}
const SFX={
  tap(){tone(660,.08,"sine",.18,0,880);},
  drop(){tone(420,.09,"triangle",.22,0,260);tone(900,.05,"sine",.08,.02);},
  pour(){if(!S.opts.sound)return;const a=ac();if(!a)return;const len=.35,b=a.createBuffer(1,a.sampleRate*len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*.5;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type="bandpass";f.frequency.value=900;f.Q.value=1.2;g.gain.value=.35;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start();tone(300,.3,"sine",.06,0,500);},
  bad(){tone(180,.16,"square",.08,0,120);},
  click(){tone(520,.05,"square",.06);},
  full(){[784,988,1175].forEach((f,i)=>tone(f,.12,"triangle",.14,i*.06));},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,"triangle",.18,i*.09));tone(1568,.5,"sine",.1,.5);},
  coin(){tone(988,.07,"square",.07);tone(1319,.12,"square",.07,.07);},
  tick(){tone(1200,.04,"square",.05);},
};
const music={on:false,timer:null,step:0,
  start(){if(this.timer||!S.opts.music)return;const notes=[392,440,523,587,659,587,523,440,392,330,392,440];this.timer=setInterval(()=>{if(!S.opts.music||document.hidden)return;const a=ac();if(!a)return;const f=notes[this.step++%notes.length];const t=a.currentTime;const o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.55);if(this.step%4===1){tone(f/2,.6,"triangle",.03);}},360);},
  stop(){clearInterval(this.timer);this.timer=null;},pause(){this.stop();},resume(){if(S.opts.music)this.start();}
};
window.onAppPause=()=>{music.stop();if(G.active&&curScreen()==="game"&&!G.won&&!G.lost&&$("#modal").classList.contains("hidden"))pauseMenu();};
window.onAppResume=()=>{music.resume();};

/* ---------------- UI helpers ---------------- */
let toastT=null;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),1700);}
function coinsUI(){$$(".coinVal").forEach(e=>e.textContent=S.coins);}
function addCoins(n){S.coins+=n;save();coinsUI();$$(".coins").forEach(c=>{c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump");});SFX.coin();}
const stack=[];
function curScreen(){const a=$(".screen.active");return a?a.id:"home";}
function show(id,push){const cur=curScreen();if(push!==false&&cur!==id)stack.push(cur);$$(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
  Ads.banner(id!=="settings");if(id==="game")applyTheme(G.mode);else homeTheme();if(id==="home")renderHome();}
function back(){if(!$("#modal").classList.contains("hidden")){if(modalBack)modalBack();else closeModal();return true;}
  const cur=curScreen();if(cur==="game"){confirmExit();return true;}if(cur==="home"){return false;}
  const prev=stack.pop()||"home";show(prev==="game"?"home":prev,false);return true;}
window.onBackKey=function(){return back()?"handled":"exit";};
let modalBack=null;
function openModal(html,onBack){$("#modalCard").innerHTML=html;paintIcons($("#modalCard"));$("#modal").classList.remove("hidden");modalBack=onBack||null;}
function closeModal(){$("#modal").classList.add("hidden");modalBack=null;}
$$("[data-back]").forEach(b=>b.onclick=()=>{SFX.click();back();});

/* ---------------- HOME ---------------- */
function miniTubeIcon(cv,mode){const d=cv.getContext("2d"),r=devicePixelRatio||1;cv.width=56*r;cv.height=44*r;d.scale(r,r);
  const cols=[["#F472B6","#22D3EE","#FACC15"],["#22D3EE","#22C55E","#F472B6"],["#FACC15","#9B5DE4","#3B82F6"]];
  for(let i=0;i<3;i++){const x=6+i*17,y=4;d.fillStyle="rgba(255,255,255,.22)";d.strokeStyle="rgba(255,255,255,.85)";d.lineWidth=1.6;roundRectPath(d,x,y,13,36,6);d.fill();d.stroke();
    for(let j=0;j<3;j++){const c=cols[i][j],cy=y+36-6.5-j*10.5;
      if(mode==="water"){d.fillStyle=c;d.fillRect(x+1.5,cy-5,10,10.5);}
      else if(mode==="mystery"&&j<2){d.fillStyle="#2a1660";d.beginPath();d.arc(x+6.5,cy,4.8,0,7);d.fill();d.fillStyle="#fff";d.font="bold 7px sans-serif";d.textAlign="center";d.textBaseline="middle";d.fillText("?",x+6.5,cy+.5);}
      else{d.fillStyle=c;d.beginPath();d.arc(x+6.5,cy,4.8,0,7);d.fill();d.fillStyle="rgba(255,255,255,.8)";d.beginPath();d.arc(x+5,cy-1.6,1.4,0,7);d.fill();}}}
  if(mode==="rush"){d.fillStyle="#fff";d.beginPath();d.arc(47,34,8,0,7);d.fill();d.strokeStyle="#e0304f";d.lineWidth=2;d.beginPath();d.moveTo(47,34);d.lineTo(47,29);d.moveTo(47,34);d.lineTo(50,36);d.stroke();}
}
function renderHome(){coinsUI();
  const pm=S.playMode||"classic";$("#playSub").textContent=MODE_INFO[pm].name+" – Lv "+S.lvl[pm];
  const g=$("#modeGrid");g.innerHTML="";
  for(const m of MODES){const b=document.createElement("button");b.className="mode "+MODE_INFO[m].cls;b.innerHTML=`<canvas></canvas><b>${MODE_INFO[m].name}</b><small>Level ${S.lvl[m]}</small><small>${S.cleared[m]} cleared</small>`;
    miniTubeIcon(b.querySelector("canvas"),m);b.onclick=()=>{SFX.click();openLevels(m);};g.appendChild(b);}
  $("#spinDot").classList.toggle("on",S.lastSpin!==today());
  $("#giftDot").classList.toggle("on",S.lastGift!==today());
  const dd=S.daily.date===today()&&S.daily.done;$("#dailyState").textContent=dd?"Completed – come back tomorrow":"Bonus +150 coins  ·  Streak "+S.streak;
}
$("#btnPlay").onclick=()=>{SFX.click();startLevel(S.playMode||"classic",S.lvl[S.playMode||"classic"]);};
$("#btnShop").onclick=()=>{SFX.click();openShop();};
$("#btnSettings").onclick=()=>{SFX.click();openSettings();};
$("#btnHelp").onclick=()=>{SFX.click();howTo();};
$("#btnSpin").onclick=()=>{SFX.click();openSpin();};
$("#btnGift").onclick=()=>{SFX.click();openGift();};
$("#btnDaily").onclick=()=>{SFX.click();if(S.daily.date===today()&&S.daily.done){toast("Daily done! New challenge tomorrow");return;}startDaily();};

function howTo(){openModal(`<h2>How to Play</h2><ul class="how">
<li>Tap a tube to lift its top ball, then tap another tube to drop it.</li>
<li>A ball can go on the same color or into an empty tube.</li>
<li>Fill every tube with one color to win.</li>
<li><b>Water Sort:</b> pour liquid layers between glasses.</li>
<li><b>Mystery:</b> hidden balls show up when they reach the top.</li>
<li><b>Time Rush:</b> solve before the clock runs out.</li></ul>
<div class="btns"><button class="btn gold" id="mOk">Got it</button></div>`);$("#mOk").onclick=()=>{SFX.click();closeModal();};}

/* ---------------- LEVEL SELECT ---------------- */
function openLevels(m){S.playMode=m;save();$("#lvTitle").textContent=MODE_INFO[m].name;const g=$("#levelGrid");g.innerHTML="";
  const cur=S.lvl[m];const max=Math.max(48,Math.ceil((cur+12)/4)*4);
  for(let n=1;n<=max;n++){const b=document.createElement("button");b.className="lv"+(n===cur?" cur":n>cur?" locked":"");
    const st=S.stars[m+":"+n]||0;b.innerHTML=n>cur?ic("lock"):`${n}${st?`<small>${"★".repeat(st)}</small>`:""}`;
    b.onclick=()=>{if(n>cur){SFX.bad();toast("Finish Level "+cur+" first");return;}SFX.click();startLevel(m,n);};g.appendChild(b);}
  show("levels");setTimeout(()=>{const c=g.querySelector(".cur");c&&c.scrollIntoView({block:"center"});},30);}

/* ---------------- GAME STATE ---------------- */
const G={active:false,mode:"classic",n:1,daily:false,tubes:[],hidden:[],cap:4,k:3,sol:[],moves:0,undo:[],undos:3,sel:-1,anims:[],extraUsed:false,
  timeLimit:0,timeLeft:0,paused:false,won:false,lost:false,hint:null,shake:{},full:{},startT:0};
function startLevel(mode,n){const L=genLevel(mode,n);G.daily=false;setupGame(mode,n,L);}
function startDaily(){const L=genLevel("classic",0,"daily:"+today());G.daily=true;setupGame("classic",0,L);}
function setupGame(mode,n,L){Object.assign(G,{active:true,mode,n,tubes:L.tubes.map(t=>t.slice()),cap:L.cap,k:L.k,sol:L.sol,moves:0,undo:[],undos:3,sel:-1,anims:[],extraUsed:false,
  paused:false,won:false,lost:false,hint:null,shake:{},full:{},startT:performance.now()});
  G.hidden=G.tubes.map(t=>t.map((_,i)=>mode==="mystery"&&i<t.length-1));
  G.init={tubes:G.tubes.map(t=>t.slice()),hidden:G.hidden.map(h=>h.slice())};
  G.timeLimit=mode==="rush"?Math.round(25+G.k*11+Math.max(0,G.k-6)*6):0;G.timeLeft=G.timeLimit;
  G.tubes.forEach((t,i)=>{G.full[i]=isDone(t,G.cap);});
  $("#gTitle").textContent=G.daily?"Daily Challenge":"Level "+n;$("#gSub").textContent=G.daily?today():MODE_INFO[mode].name;
  show("game");layout();updTools();updHud();music.resume();
  if(mode==="mystery"&&n===1)toast("Hidden balls appear when on top!");
}
function snapshot(){return{tubes:G.tubes.map(t=>t.slice()),hidden:G.hidden.map(h=>h.slice()),moves:G.moves,full:Object.assign({},G.full)};}
function updTools(){$("#undoCount").textContent=G.undos>0?G.undos:"AD";$("#undoCount").className=G.undos>0?"":"ad";
  const hb=$("#hintBadge");hb.textContent=S.hints>0?S.hints:"AD";hb.className=S.hints>0?"":"ad";
  const tb=$("#tubeBadge");tb.textContent=S.tubes>0?S.tubes:"AD";tb.className=S.tubes>0?"":"ad";
  $("#btnTube").disabled=G.extraUsed;$("#btnUndo").disabled=!G.undo.length;}
function updHud(){const h=$("#hud");let s=`<span>${ic("moves")} ${G.moves} moves</span>`;
  if(G.mode==="rush"){const t=Math.max(0,Math.ceil(G.timeLeft));s+=`<span class="${t<=10?"warn":""}">${ic("clock")} ${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}</span>`;}
  h.innerHTML=s;}

/* ---------------- LAYOUT & RENDER ---------------- */
const cv=$("#board"),cx=cv.getContext("2d");let W=0,H=0,DPR=1,pos=[],TW=40,BD=34,TH=160;
function layout(){const r=cv.getBoundingClientRect();DPR=Math.min(window.devicePixelRatio||1,3);W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;
  const n=G.tubes.length;const rows=n<=6?1:n<=12?2:3;const per=Math.ceil(n/rows);
  const water=G.mode==="water";
  TW=Math.min(water?64:58,(W-16)/per*0.68);BD=TW*0.84;
  TH=G.cap*BD+BD*0.55;
  const maxH=(H-20)/rows-BD*1.4;if(TH>maxH){const s=maxH/TH;TH*=s;BD*=s;TW=Math.min(TW,BD/0.84);}
  const gapY=(H-rows*TH)/(rows+1);pos=[];
  for(let i=0;i<n;i++){const row=Math.floor(i/per),inRow=row<rows-1?per:n-per*(rows-1),col=i-row*per;
    const sp=W/inRow;pos.push({x:sp*(col+.5),y:gapY+row*(TH+gapY)+BD*0.35});}
}
window.addEventListener("resize",()=>{if(G.active)layout();});
function roundRectPath(d,x,y,w,h,r){d.beginPath();d.moveTo(x+r,y);d.lineTo(x+w-r,y);d.quadraticCurveTo(x+w,y,x+w,y+r);d.lineTo(x+w,y+h-r);d.quadraticCurveTo(x+w,y+h,x+w-r,y+h);d.lineTo(x+r,y+h);d.quadraticCurveTo(x,y+h,x,y+h-r);d.lineTo(x,y+r);d.quadraticCurveTo(x,y,x+r,y);d.closePath();}
function tubePath(d,x,y,w,h,style){
  if(style==="cup"){d.beginPath();d.moveTo(x-w*.08,y);d.lineTo(x+w*1.08,y);d.lineTo(x+w*.92,y+h-6);d.quadraticCurveTo(x+w*.9,y+h,x+w*.8,y+h);d.lineTo(x+w*.2,y+h);d.quadraticCurveTo(x+w*.1,y+h,x+w*.08,y+h-6);d.closePath();return;}
  if(style==="flask"){const nk=h*.22;d.beginPath();d.moveTo(x+w*.22,y);d.lineTo(x+w*.78,y);d.lineTo(x+w*.78,y+nk);d.quadraticCurveTo(x+w*1.05,y+nk+w*.3,x+w*1.02,y+h-w*.5);d.quadraticCurveTo(x+w,y+h,x+w*.5,y+h);d.quadraticCurveTo(x,y+h,x-w*.02,y+h-w*.5);d.quadraticCurveTo(x-w*.05,y+nk+w*.3,x+w*.22,y+nk);d.closePath();return;}
  const r=w/2;d.beginPath();d.moveTo(x,y);d.lineTo(x,y+h-r);d.arc(x+r,y+h-r,r,Math.PI,0,true);d.lineTo(x+w,y);d.closePath();
}
function drawTube(d,i,x,y,w,h,skin,t){
  const st=skin.tube;d.save();
  // body
  tubePath(d,x,y,w,h,st);
  const g=d.createLinearGradient(x,0,x+w,0);
  if(st==="neon"){g.addColorStop(0,"rgba(120,80,255,.10)");g.addColorStop(1,"rgba(120,80,255,.18)");}
  else if(st==="pastel"){g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,.35)");}
  else if(st==="frost"){g.addColorStop(0,"rgba(220,240,255,.28)");g.addColorStop(1,"rgba(255,255,255,.16)");}
  else{g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(.5,"rgba(255,255,255,.06)");g.addColorStop(1,"rgba(255,255,255,.14)");}
  d.fillStyle=g;d.fill();
  d.lineWidth=st==="neon"?2.6:2.4;
  if(st==="neon"){d.shadowColor="#a855f7";d.shadowBlur=12;d.strokeStyle="#c4a1ff";}
  else if(st==="pastel"){d.strokeStyle="#ffffff";}
  else if(st==="cup"){d.strokeStyle="rgba(120,70,0,.55)";}
  else d.strokeStyle="rgba(255,255,255,.75)";
  d.stroke();d.shadowBlur=0;
  // rim
  if(st!=="cup"){d.fillStyle=st==="neon"?"#c4a1ff":"rgba(255,255,255,.85)";const rx=st==="flask"?x+w*.16:x-3,rw=st==="flask"?w*.68:w+6;roundRectPath(d,rx,y-4,rw,6,3);d.fill();}
  // shine sweep
  d.save();tubePath(d,x,y,w,h,st);d.clip();
  const sp=((t/2600+i*.13)%1.6)-.3;const sy=y+h*sp;const sg=d.createLinearGradient(0,sy-30,0,sy+30);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(.5,"rgba(255,255,255,.18)");sg.addColorStop(1,"rgba(255,255,255,0)");
  d.fillStyle=sg;d.fillRect(x,sy-30,w,60);
  d.fillStyle="rgba(255,255,255,.22)";d.fillRect(x+w*.14,y+6,w*.1,h-w*.6);
  d.restore();d.restore();
}
function shapePath(d,s,x,y,r){d.beginPath();
  switch(s){case"circle":d.arc(x,y,r*.6,0,7);break;case"square":d.rect(x-r*.55,y-r*.55,r*1.1,r*1.1);break;
  case"triangle":d.moveTo(x,y-r*.7);d.lineTo(x+r*.65,y+r*.5);d.lineTo(x-r*.65,y+r*.5);d.closePath();break;
  case"diamond":d.moveTo(x,y-r*.75);d.lineTo(x+r*.6,y);d.lineTo(x,y+r*.75);d.lineTo(x-r*.6,y);d.closePath();break;
  case"star":for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.32:r*.75;d.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}d.closePath();break;
  case"plus":d.rect(x-r*.18,y-r*.65,r*.36,r*1.3);d.rect(x-r*.65,y-r*.18,r*1.3,r*.36);break;
  case"cross":d.save();d.translate(x,y);d.rotate(Math.PI/4);d.rect(-r*.16,-r*.65,r*.32,r*1.3);d.rect(-r*.65,-r*.16,r*1.3,r*.32);d.restore();break;
  case"heart":d.moveTo(x,y+r*.6);d.bezierCurveTo(x-r*.9,y,x-r*.4,y-r*.8,x,y-r*.25);d.bezierCurveTo(x+r*.4,y-r*.8,x+r*.9,y,x,y+r*.6);break;
  case"ring":d.arc(x,y,r*.6,0,7);d.arc(x,y,r*.3,0,7,true);break;
  case"bars":d.rect(x-r*.6,y-r*.45,r*1.2,r*.28);d.rect(x-r*.6,y+r*.17,r*1.2,r*.28);break;
  case"hex":for(let i=0;i<6;i++){const a=i*Math.PI/3;d.lineTo(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62);}d.closePath();break;
  case"dots":d.arc(x-r*.3,y,r*.22,0,7);d.moveTo(x+r*.52,y);d.arc(x+r*.3,y,r*.22,0,7);break;}}
function shade(hex,amt){let c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;r=Math.max(0,Math.min(255,r+amt));g=Math.max(0,Math.min(255,g+amt));b=Math.max(0,Math.min(255,b+amt));return"rgb("+r+","+g+","+b+")";}
function drawBall(d,x,y,r,c,style,hidden,t){
  if(hidden){const g=d.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,"#6a4bd6");g.addColorStop(1,"#241158");d.fillStyle=g;d.beginPath();d.arc(x,y,r,0,7);d.fill();
    d.fillStyle="#fff";d.font=`900 ${r*1.15}px sans-serif`;d.textAlign="center";d.textBaseline="middle";d.fillText("?",x,y+r*.06);return;}
  const col=COLORS[c];
  if(style==="neon"){d.save();d.shadowColor=col;d.shadowBlur=r*.9;d.fillStyle=col;d.beginPath();d.arc(x,y,r*.92,0,7);d.fill();d.restore();
    d.fillStyle="rgba(255,255,255,.85)";d.beginPath();d.arc(x,y,r*.38,0,7);d.fill();}
  else if(style==="matte"){d.fillStyle=col;d.beginPath();d.arc(x,y,r,0,7);d.fill();d.fillStyle="rgba(0,0,0,.15)";d.beginPath();d.arc(x,y+r*.12,r*.9,0,Math.PI);d.fill();d.fillStyle="rgba(255,255,255,.4)";d.beginPath();d.ellipse(x-r*.3,y-r*.4,r*.28,r*.16,-.5,0,7);d.fill();}
  else if(style==="candy"){d.fillStyle=col;d.beginPath();d.arc(x,y,r,0,7);d.fill();d.save();d.beginPath();d.arc(x,y,r,0,7);d.clip();d.strokeStyle="rgba(255,255,255,.75)";d.lineWidth=r*.28;
    for(let k=-2;k<=2;k++){d.beginPath();d.arc(x+k*r*.7,y,r*1.2,-.8,.8);d.stroke();}d.restore();d.fillStyle="rgba(255,255,255,.8)";d.beginPath();d.arc(x-r*.35,y-r*.4,r*.18,0,7);d.fill();}
  else if(style==="gem"){d.fillStyle=col;d.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;d.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}d.closePath();d.fill();
    d.fillStyle="rgba(255,255,255,.35)";d.beginPath();d.moveTo(x,y-r*.95);d.lineTo(x+r*.5,y-r*.2);d.lineTo(x-r*.5,y-r*.2);d.closePath();d.fill();
    d.fillStyle="rgba(0,0,0,.22)";d.beginPath();d.moveTo(x-r*.5,y+r*.2);d.lineTo(x+r*.5,y+r*.2);d.lineTo(x,y+r*.95);d.closePath();d.fill();
    const tw=(Math.sin(t/300+x)+1)/2;d.fillStyle=`rgba(255,255,255,${.5+tw*.5})`;d.beginPath();d.arc(x-r*.35,y-r*.35,r*.1+tw*r*.06,0,7);d.fill();}
  else if(style==="planet"){const g=d.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r);g.addColorStop(0,shade(col,70));g.addColorStop(1,shade(col,-70));d.fillStyle=g;d.beginPath();d.arc(x,y,r*.82,0,7);d.fill();
    d.strokeStyle="rgba(255,255,255,.75)";d.lineWidth=r*.12;d.beginPath();d.ellipse(x,y,r*1.05,r*.3,-.35,0,7);d.stroke();}
  else{const g=d.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r*1.05);g.addColorStop(0,shade(col,110));g.addColorStop(.35,col);g.addColorStop(1,shade(col,-80));
    d.fillStyle=g;d.beginPath();d.arc(x,y,r,0,7);d.fill();d.fillStyle="rgba(255,255,255,.9)";d.beginPath();d.ellipse(x-r*.32,y-r*.42,r*.26,r*.15,-.6,0,7);d.fill();}
  if(S.opts.cb){d.fillStyle="rgba(255,255,255,.92)";d.strokeStyle="rgba(0,0,0,.35)";d.lineWidth=1;shapePath(d,CB_SHAPES[c],x,y,r*.55);d.fill("evenodd");}
}
function slotY(p,j){return p.y+TH-BD*0.58-j*BD;}
function drawLiquid(d,i,p,arr,extra,skin,t,partial){
  const w=TW,x=p.x-w/2,y=p.y;d.save();tubePath(d,x,y,w,TH,skin.tube);d.clip();
  const segH=(TH-w*.25)/G.cap;let level=0;const juice=skin.ball==="juice";
  const list=arr.slice();
  for(let j=0;j<list.length;j++){let amt=1;if(partial&&j>=list.length-partial.n)amt=partial.frac;
    const c=list[j];const y1=y+TH-(level+amt)*segH-w*.05,y0=y+TH-level*segH;
    const col=COLORS[c];d.fillStyle=col;
    const top=j===list.length-1||(partial&&j>=list.length-partial.n);
    d.beginPath();d.moveTo(x-4,y0+4);d.lineTo(x-4,y1);
    if(top&&j===list.length-1){const wv=juice?3.2:1.6;for(let k=0;k<=12;k++){const xx=x-4+(w+8)*k/12;d.lineTo(xx,y1+Math.sin(t/220+k*.9+i)*wv);}}
    else d.lineTo(x+w+4,y1);
    d.lineTo(x+w+4,y0+4);d.closePath();d.fill();
    const gg=d.createLinearGradient(x,0,x+w,0);gg.addColorStop(0,"rgba(255,255,255,.18)");gg.addColorStop(.3,"rgba(255,255,255,0)");gg.addColorStop(1,"rgba(0,0,0,.18)");d.fillStyle=gg;d.fillRect(x,y1,w,y0-y1);
    if(juice){d.fillStyle="rgba(255,255,255,.35)";for(let b=0;b<2;b++){const bx=x+w*(.3+.4*((b*37+j*13)%10)/10),by=y0-((t/30+b*40+j*20)%(y0-y1));d.beginPath();d.arc(bx,by,1.8,0,7);d.fill();}}
    if(S.opts.cb&&amt>.6){d.fillStyle="rgba(255,255,255,.9)";shapePath(d,CB_SHAPES[c],p.x,(y0+y1)/2,Math.min(segH,w)*.32);d.fill("evenodd");}
    level+=amt;}
  d.restore();
}
let lastT=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;
  drawBubbles(t);fxStep(dt);
  if(curScreen()!=="game"||!G.active)return;
  if(G.mode==="rush"&&!G.paused&&!G.won&&!G.lost&&$("#modal").classList.contains("hidden")){const before=Math.ceil(G.timeLeft);G.timeLeft-=dt;const now=Math.ceil(G.timeLeft);if(now!==before){updHud();if(now<=10&&now>0)SFX.tick();}if(G.timeLeft<=0){G.timeLeft=0;updHud();lose();}}
  const d=cx;d.setTransform(DPR,0,0,DPR,0,0);d.clearRect(0,0,W,H);const skin=skinOf(G.mode);
  const water=G.mode==="water";
  // anim progress
  G.anims=G.anims.filter(a=>{a.p=Math.min(1,(t-a.t0)/a.dur);if(a.p>=1&&!a.doneCalled){a.doneCalled=true;a.done&&a.done();}return a.p<1;});
  const pour=G.anims.find(a=>a.type==="pour");const fly=G.anims.find(a=>a.type==="fly");
  for(let i=0;i<G.tubes.length;i++){const p=pos[i];let ox=0,oy=0,rot=0;
    const sh=G.shake[i];if(sh){const k=(t-sh)/350;if(k<1)ox=Math.sin(k*Math.PI*6)*6*(1-k);else delete G.shake[i];}
    if(pour&&pour.src===i){const q=pour.p,e=q<.2?easeOut(q/.2):q>.8?easeOut((1-q)/.2):1;const tp=pos[pour.dst];
      ox=(tp.x+(tp.x>p.x?-TW*.9:TW*.9)-p.x)*e;oy=(tp.y-TH*.55-p.y)*e;rot=(tp.x>p.x?1:-1)*1.15*e;}
    if(G.sel===i&&water)oy-=BD*0.5;
    d.save();d.translate(p.x+ox,p.y+oy+TH/2);d.rotate(rot);d.translate(-p.x,-p.y-TH/2);
    drawTube(d,i,p.x-TW/2,p.y,TW,TH,skin,t);
    if(water){let partial=null,arr=G.tubes[i];
      if(pour&&pour.p>.2&&pour.p<.8){const f=(pour.p-.2)/.6;if(pour.src===i){arr=pour.before;partial={n:pour.n,frac:1-f};}else if(pour.dst===i){arr=G.tubes[i];partial={n:pour.n,frac:f};}}
      else if(pour&&pour.p<=.2){if(pour.src===i)arr=pour.before;else if(pour.dst===i)arr=G.tubes[i].slice(0,G.tubes[i].length-pour.n);}
      drawLiquid(d,i,p,arr,null,skin,t,partial);}
    else{const arr=G.tubes[i];
      for(let j=0;j<arr.length;j++){if(fly&&fly.dst===i&&j===arr.length-1)continue;if(G.sel===i&&j===arr.length-1)continue;
        drawBall(d,p.x,slotY(p,j),BD*0.43,arr[j],skin.ball,G.hidden[i][j],t);}}
    if(G.full[i]){d.fillStyle="rgba(255,255,255,.9)";roundRectPath(d,p.x-TW/2-4,p.y-10,TW+8,10,4);d.fill();}
    d.restore();
    if(pour&&pour.src===i&&pour.p>.2&&pour.p<.8){const tp=pos[pour.dst];const sx=p.x+ox+(tp.x>p.x?TW*.45:-TW*.45),sy=p.y+oy+TH*.1;
      d.strokeStyle=COLORS[pour.color];d.lineWidth=Math.max(4,TW*.14);d.lineCap="round";d.beginPath();d.moveTo(sx,sy);d.quadraticCurveTo(tp.x,sy,tp.x,tp.y+TH*.85);d.stroke();}
  }
  if(!water){
    if(G.sel>=0&&!fly){const p=pos[G.sel],arr=G.tubes[G.sel];const bob=Math.sin(t/160)*3;drawBall(d,p.x,p.y-BD*0.62+bob,BD*0.43,arr[arr.length-1],skin.ball,false,t);}
    if(fly){const q=fly.p,a=pos[fly.src],b=pos[fly.dst];const ay=a.y-BD*0.62,by=b.y-BD*0.62,ty=slotY(b,G.tubes[fly.dst].length-1);let x,y;
      if(q<.55){const e=easeInOut(q/.55);x=a.x+(b.x-a.x)*e;y=ay+(by-ay)*e-Math.sin(e*Math.PI)*BD*0.6;}else{const e=easeOutBack((q-.55)/.45);x=b.x;y=by+(ty-by)*e;}
      drawBall(d,x,y,BD*0.43,fly.color,skin.ball,false,t);}
  }
  if(G.hint){const k=(t-G.hint.t0)/2400;if(k>1)G.hint=null;else{const a=pos[G.hint.a],b=pos[G.hint.b];const pulse=(Math.sin(t/120)+1)/2;
    d.strokeStyle=`rgba(255,201,60,${.7+pulse*.3})`;d.lineWidth=5;d.setLineDash([10,8]);d.lineDashOffset=-t/30;d.beginPath();const my=Math.min(a.y,b.y)-BD*1.6;d.moveTo(a.x,a.y-BD*.4);d.quadraticCurveTo((a.x+b.x)/2,my,b.x,b.y-BD*.4);d.stroke();d.setLineDash([]);
    const ang=Math.atan2((b.y-BD*.4)-my,b.x-(a.x+b.x)/2);d.fillStyle="#FFC93C";d.save();d.translate(b.x,b.y-BD*.4);d.rotate(ang);d.beginPath();d.moveTo(4,0);d.lineTo(-12,-9);d.lineTo(-12,9);d.closePath();d.fill();d.restore();
    [a,b].forEach(p=>{d.strokeStyle=`rgba(255,201,60,${.5+pulse*.5})`;d.lineWidth=3;roundRectPath(d,p.x-TW/2-6,p.y-10,TW+12,TH+16,TW/2);d.stroke();});}}
}
const easeOut=x=>1-Math.pow(1-x,3),easeInOut=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,easeOutBack=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};

/* ---------------- INPUT ---------------- */
function hitTube(x,y){for(let i=0;i<pos.length;i++){const p=pos[i];if(x>p.x-TW*.75&&x<p.x+TW*.75&&y>p.y-BD*1.2&&y<p.y+TH+10)return i;}return -1;}
cv.addEventListener("pointerdown",e=>{if(!G.active||G.won||G.lost||G.paused)return;if(G.anims.length)return;const r=cv.getBoundingClientRect();const i=hitTube(e.clientX-r.left,e.clientY-r.top);if(i<0){if(G.sel>=0){G.sel=-1;SFX.drop();}return;}tapTube(i);});
function tapTube(i){
  if(G.sel<0){const t=G.tubes[i];if(!t.length||isDone(t,G.cap)){G.shake[i]=performance.now();SFX.bad();vibrate(30);return;}G.sel=i;SFX.tap();vibrate(8);return;}
  if(G.sel===i){G.sel=-1;SFX.drop();return;}
  const a=G.sel;if(!canMove(G.tubes,a,i,G.cap)){G.shake[i]=performance.now();SFX.bad();vibrate(40);
    const t=G.tubes[i];if(t.length&&t.length<G.cap&&G.tubes[i].length){} G.sel=-1;return;}
  doMove(a,i);
}
function doMove(a,b){G.undo.push(snapshot());if(G.undo.length>60)G.undo.shift();G.hint=null;
  const A=G.tubes[a],B=G.tubes[b];
  if(G.mode==="water"){const run=topRun(A),n=Math.min(run,G.cap-B.length),color=A[A.length-1];const before=A.slice();
    for(let k=0;k<n;k++){B.push(A.pop());}G.sel=-1;G.moves++;
    G.anims.push({type:"pour",src:a,dst:b,n,color,before,t0:performance.now(),dur:760,done:()=>afterMove(b)});SFX.pour();vibrate(15);}
  else{const color=A.pop();G.hidden[a].pop();B.push(color);G.hidden[b].push(false);
    if(A.length)G.hidden[a][A.length-1]=false;
    G.sel=-1;G.moves++;
    G.anims.push({type:"fly",src:a,dst:b,color,t0:performance.now(),dur:330,done:()=>{SFX.drop();vibrate(10);afterMove(b);}});}
  updTools();updHud();
}
function afterMove(b){
  G.tubes.forEach((t,i)=>{const f=isDone(t,G.cap);if(f&&!G.full[i]){G.full[i]=true;SFX.full();vibrate(25);const p=pos[i];burst(p.x,p.y+$("#boardWrap").getBoundingClientRect().top,COLORS[t[0]],18);}else if(!f)G.full[i]=false;});
  if(solved(G.tubes,G.cap)){G.won=true;setTimeout(win,450);}
}
$("#btnUndo").onclick=()=>{if(!G.active||G.anims.length||G.won)return;if(!G.undo.length)return;
  const go=()=>{const s=G.undo.pop();G.tubes=s.tubes;G.hidden=s.hidden;G.moves=s.moves;G.full=s.full;G.sel=-1;SFX.click();updTools();updHud();};
  if(G.undos>0){G.undos--;go();}else Ads.rewarded("undo",ok=>{if(ok){G.undos=3;toast("+3 Undo");go();}else updTools();});};
$("#btnRestart").onclick=()=>{if(!G.active||G.anims.length)return;SFX.click();restart();};
function restart(){G.tubes=G.init.tubes.map(t=>t.slice());G.hidden=G.init.hidden.map(h=>h.slice());G.moves=0;G.undo=[];G.undos=3;G.sel=-1;G.extraUsed=false;G.hint=null;G.won=false;G.lost=false;G.paused=false;
  if(G.tubes.length>G.init.tubes.length)G.tubes.length=G.init.tubes.length;G.timeLeft=G.timeLimit;G.full={};G.tubes.forEach((t,i)=>G.full[i]=isDone(t,G.cap));layout();updTools();updHud();}
$("#btnHint").onclick=()=>{if(!G.active||G.anims.length||G.won)return;
  const give=()=>{const sol=solve(G.tubes,G.cap,150000);if(!sol){toast("No solution from here – try Undo");return;}if(!sol.length)return;G.sel=-1;G.hint={a:sol[0][0],b:sol[0][1],t0:performance.now()};SFX.full();};
  if(S.hints>0){S.hints--;save();updTools();give();return;}
  openModal(`<h2>Need a hint?</h2><p>Show the best next move.</p><div class="btns"><button class="btn green" id="hAd">${ic("video")} Watch ad</button><button class="btn gold" id="hCoin">${ic("coin")} 40 coins</button><button class="btn grey" id="hNo">Not now</button></div>`);
  $("#hAd").onclick=()=>{closeModal();Ads.rewarded("hint",ok=>{if(ok)give();});};
  $("#hCoin").onclick=()=>{if(S.coins<40){toast("Not enough coins");return;}S.coins-=40;save();coinsUI();closeModal();give();};
  $("#hNo").onclick=()=>{SFX.click();closeModal();};};
$("#btnTube").onclick=()=>{if(!G.active||G.anims.length||G.won||G.extraUsed)return;
  const give=()=>{G.extraUsed=true;G.tubes.push([]);G.hidden.push([]);layout();updTools();SFX.full();toast("Extra tube added!");};
  if(S.tubes>0){S.tubes--;save();give();return;}
  openModal(`<h2>Extra Tube</h2><p>Add one empty tube to this level.</p><div class="btns"><button class="btn green" id="tAd">${ic("video")} Watch ad</button><button class="btn gold" id="tCoin">${ic("coin")} 100 coins</button><button class="btn grey" id="tNo">Not now</button></div>`);
  $("#tAd").onclick=()=>{closeModal();Ads.rewarded("tube",ok=>{if(ok)give();});};
  $("#tCoin").onclick=()=>{if(S.coins<100){toast("Not enough coins");return;}S.coins-=100;save();coinsUI();closeModal();give();};
  $("#tNo").onclick=()=>{SFX.click();closeModal();};};
$("#btnBack").onclick=()=>{SFX.click();confirmExit();};
$("#btnPause").onclick=()=>{SFX.click();pauseMenu();};
function pauseMenu(){G.paused=true;openModal(`<h2>Paused</h2><div class="btns"><button class="btn green" id="pR">${ic("play")} Resume</button><button class="btn blue" id="pRs">${ic("restart")} Restart</button><button class="btn grey" id="pH">${ic("home")} Home</button></div>`,()=>{closeModal();G.paused=false;});
  $("#pR").onclick=()=>{SFX.click();closeModal();G.paused=false;};$("#pRs").onclick=()=>{SFX.click();closeModal();restart();};$("#pH").onclick=()=>{SFX.click();closeModal();exitGame();};}
function confirmExit(){G.paused=true;openModal(`<h2>Exit Game?</h2><p>Your progress on this level will be lost.</p><div class="row2"><button class="btn grey" id="eN">Stay</button><button class="btn pink" id="eY">Exit</button></div>`,()=>{closeModal();G.paused=false;});
  $("#eN").onclick=()=>{SFX.click();closeModal();G.paused=false;};$("#eY").onclick=()=>{SFX.click();closeModal();exitGame();};}
function exitGame(){G.active=false;stack.length=0;show("home",false);}

/* ---------------- WIN / LOSE ---------------- */
function calcStars(){if(G.mode==="rush"){const f=G.timeLeft/G.timeLimit;return f>.45?3:f>.2?2:1;}const opt=Math.max(1,G.sol.length);const r=G.moves/opt;return r<=1.3?3:r<=1.9?2:1;}
function win(){SFX.win();vibrate(60);confetti();const stars=calcStars();const reward=G.daily?150:25+Math.min(25,Math.floor(G.k*1.5));
  let wasNew=false;
  if(G.daily){if(!(S.daily.date===today()&&S.daily.done)){wasNew=true;const y=new Date();y.setDate(y.getDate()-1);const yd=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.streak=(S.daily.date===yd?S.streak:0)+1;S.daily={date:today(),done:true};}}
  else{const key=G.mode+":"+G.n;S.stars[key]=Math.max(S.stars[key]||0,stars);if(G.n===S.lvl[G.mode]){S.lvl[G.mode]++;S.cleared[G.mode]++;wasNew=true;}}
  const got=(G.daily&&!wasNew)?0:reward;S.coins+=got;save();coinsUI();
  const st=[1,2,3].map(i=>`<i data-i="star" class="${i<=stars?"on":"off"}"></i>`).join("");
  openModal(`<h2>${G.daily?"CHALLENGE DONE!":"LEVEL COMPLETE!"}</h2><div class="stars">${st}</div>
    <div class="reward">${ic("coin")} +${got}</div><p>${G.daily?"Streak "+S.streak+" day"+(S.streak>1?"s":""):"Level "+G.n}  –  ${G.moves} moves</p>
    <div class="btns"><button class="btn gold" id="wN">${G.daily?ic("home")+" Home":"Next "+ic("next")}</button>
    ${got?`<button class="btn green" id="w2">×2 Coins <small>AD</small></button>`:""}
    <button class="btn blue" id="wR">${ic("restart")} Replay</button></div>`,()=>{});
  $("#wN").onclick=()=>{SFX.click();closeModal();if(G.daily){exitGame();return;}const lv=G.n;Ads.maybeInterstitial(lv,()=>startLevel(G.mode,lv+1));};
  const x2=$("#w2");if(x2)x2.onclick=()=>{Ads.rewarded("x2",ok=>{if(ok){addCoins(got);x2.remove();toast("+"+got+" bonus coins!");}});};
  $("#wR").onclick=()=>{SFX.click();closeModal();if(G.daily)startDaily();else startLevel(G.mode,G.n);};
}
function lose(){if(G.lost||G.won)return;G.lost=true;SFX.bad();vibrate(80);
  openModal(`<h2>TIME'S UP!</h2><p>So close! Want 30 more seconds?</p><div class="btns"><button class="btn green" id="lAd">${ic("video")} +30s <small>AD</small></button><button class="btn blue" id="lR">${ic("restart")} Try again</button><button class="btn grey" id="lH">${ic("home")} Home</button></div>`,()=>{});
  $("#lAd").onclick=()=>{Ads.rewarded("time",ok=>{if(ok){closeModal();G.lost=false;G.timeLeft=30;updHud();}});};
  $("#lR").onclick=()=>{SFX.click();closeModal();restart();};$("#lH").onclick=()=>{SFX.click();closeModal();exitGame();};}

/* ---------------- FX: confetti, bursts, bubbles ---------------- */
const fx=$("#fx"),fd=fx.getContext("2d");let parts=[];
function fxSize(){const r=devicePixelRatio||1;fx.width=innerWidth*r;fx.height=innerHeight*r;fd.setTransform(r,0,0,r,0,0);}fxSize();addEventListener("resize",fxSize);
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=80+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,life:.8,max:.8,c:col,r:2+Math.random()*3,star:Math.random()<.4});}}
function confetti(){for(let i=0;i<120;i++){parts.push({x:Math.random()*innerWidth,y:-20-Math.random()*200,vx:(Math.random()-.5)*80,vy:120+Math.random()*200,life:2.6,max:2.6,c:COLORS[i%12],r:4+Math.random()*4,rect:true,rot:Math.random()*6,vr:(Math.random()-.5)*10});}}
function fxStep(dt){fd.clearRect(0,0,innerWidth,innerHeight);if(!parts.length)return;
  parts=parts.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.rect?60:500)*dt;const a=Math.max(0,p.life/p.max);fd.globalAlpha=a;fd.fillStyle=p.c;
    if(p.rect){p.rot+=p.vr*dt;fd.save();fd.translate(p.x,p.y);fd.rotate(p.rot);fd.fillRect(-p.r,-p.r/2,p.r*2,p.r);fd.restore();}
    else if(p.star){fd.fillStyle="#fff7c2";shapePath(fd,"star",p.x,p.y,p.r*2);fd.fill();}else{fd.beginPath();fd.arc(p.x,p.y,p.r,0,7);fd.fill();}
    return p.life>0;});fd.globalAlpha=1;}
const bc=$("#bubbles"),bd=bc.getContext("2d");let bubs=[];
function bubSize(){const r=devicePixelRatio||1;bc.width=innerWidth*r;bc.height=innerHeight*r;bd.setTransform(r,0,0,r,0,0);bubs=[];for(let i=0;i<16;i++)bubs.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:6+Math.random()*22,s:8+Math.random()*20,w:Math.random()*6});}
bubSize();addEventListener("resize",bubSize);
let lastB=0;function drawBubbles(t){const dt=Math.min(.05,(t-lastB)/1000||0);lastB=t;bd.clearRect(0,0,innerWidth,innerHeight);
  for(const b of bubs){b.y-=b.s*dt;if(b.y<-40){b.y=innerHeight+40;b.x=Math.random()*innerWidth;}const x=b.x+Math.sin(t/1400+b.w)*12;
    bd.strokeStyle="rgba(255,255,255,.10)";bd.lineWidth=2;bd.beginPath();bd.arc(x,b.y,b.r,0,7);bd.stroke();bd.fillStyle="rgba(255,255,255,.05)";bd.fill();
    bd.fillStyle="rgba(255,255,255,.16)";bd.beginPath();bd.arc(x-b.r*.35,b.y-b.r*.35,b.r*.18,0,7);bd.fill();}}

/* ---------------- SHOP ---------------- */
let shopMode="classic";
function openShop(){shopMode=S.playMode||"classic";renderShop();show("shop");}
function renderShop(){coinsUI();const tabs=$("#shopTabs");tabs.innerHTML="";
  for(const m of MODES){const b=document.createElement("button");b.className="tab"+(m===shopMode?" active":"");b.textContent=MODE_INFO[m].name;b.onclick=()=>{SFX.click();shopMode=m;renderShop();};tabs.appendChild(b);}
  drawPreview($("#skinPreview"),shopMode,skinOf(shopMode),true);
  const g=$("#shopGrid");g.innerHTML="";
  for(const s of SKINS[shopMode]){const owned=S.owned.includes(s.id),sel=S.skin[shopMode]===s.id;const it=document.createElement("div");it.className="item"+(sel?" sel":"");
    it.innerHTML=`<canvas></canvas><div>${s.name}</div>${sel?`<span class="act">In use</span>`:owned?`<button class="act">Use</button>`:`<div style="display:flex;gap:6px"><button class="act buy">${s.price} coins</button><button class="act ad">AD</button></div>`}`;
    drawPreview(it.querySelector("canvas"),shopMode,s,false);
    const btns=it.querySelectorAll("button");
    if(owned&&!sel)btns[0].onclick=()=>{SFX.click();S.skin[shopMode]=s.id;save();renderShop();};
    if(!owned){btns[0].onclick=()=>{if(S.coins<s.price){SFX.bad();toast("Not enough coins");return;}S.coins-=s.price;S.owned.push(s.id);S.skin[shopMode]=s.id;save();SFX.full();toast(s.name+" unlocked!");renderShop();};
      btns[1].onclick=()=>{Ads.rewarded("skin",ok=>{if(ok){S.owned.push(s.id);S.skin[shopMode]=s.id;save();SFX.full();toast(s.name+" unlocked!");renderShop();}});};}
    g.appendChild(it);}
}
function drawPreview(c,mode,skin,big){const r=devicePixelRatio||1,w=c.clientWidth||120,h=c.clientHeight||70;c.width=w*r;c.height=h*r;const d=c.getContext("2d");d.scale(r,r);
  const bgG=d.createLinearGradient(0,0,0,h);bgG.addColorStop(0,skin.bg[0]);bgG.addColorStop(1,skin.bg[1]);d.fillStyle=bgG;roundRectPath(d,0,0,w,h,big?20:12);d.fill();
  const n=big?4:3,tw=Math.min(h*.26,w/(n+1.5)),bd=tw*.84,th=bd*3+bd*.5;const sets=[[0,1,2],[3,4,1],[6,7,3],[8,2,4]];
  const saveTW=TW,saveBD=BD,saveTH=TH,saveCap=G.cap;TW=tw;BD=bd;TH=th;G.cap=3;
  for(let i=0;i<n;i++){const x=w/(n+1)*(i+1),y=(h-th)/2;drawTube(d,i,x-tw/2,y,tw,th,skin,0);
    if(skin.ball==="liquid"||skin.ball==="juice")drawLiquid(d,i,{x,y},sets[i],null,skin,performance.now(),null);
    else sets[i].forEach((cc,j)=>drawBall(d,x,y+th-bd*.58-j*bd,bd*.43,cc,skin.ball,mode==="mystery"&&j<2&&i%2===0,0));}
  TW=saveTW;BD=saveBD;TH=saveTH;G.cap=saveCap;}

/* ---------------- SETTINGS ---------------- */
function openSettings(){$("#optSound").checked=S.opts.sound;$("#optMusic").checked=S.opts.music;$("#optVibe").checked=S.opts.vibe;$("#optCB").checked=S.opts.cb;$("#ver").textContent=VERSION;show("settings");}
$("#optSound").onchange=e=>{S.opts.sound=e.target.checked;save();SFX.click();};
$("#optMusic").onchange=e=>{S.opts.music=e.target.checked;save();if(S.opts.music)music.start();else music.stop();};
$("#optVibe").onchange=e=>{S.opts.vibe=e.target.checked;save();vibrate(30);};
$("#optCB").onchange=e=>{S.opts.cb=e.target.checked;save();toast(S.opts.cb?"Shapes added to balls":"Color-blind mode off");};
$("#btnPrivacy").onclick=()=>{SFX.click();const pu=N&&N.privacyUrl?N.privacyUrl():"";if(pu){N.openUrl(pu);return;}openModal(`<h2>Privacy</h2><p style="text-align:left;font-size:14px">Ball Sort Joy saves your progress only on your device. The app shows ads from Google AdMob, which may use your device's advertising ID to show ads. We do not collect your name, contacts or location.</p><div class="btns">${N&&N.privacyOptionsRequired&&N.privacyOptionsRequired()?`<button class="btn blue" id="pAds">Ad privacy choices</button>`:""}<button class="btn gold" id="pOk">OK</button></div>`);const o=$("#pOk");if(o)o.onclick=closeModal;const pa=$("#pAds");if(pa)pa.onclick=()=>{closeModal();N.showPrivacyOptions();};};
$("#btnReset").onclick=()=>{SFX.click();openModal(`<h2>Reset Progress?</h2><p>All levels, coins and skins will be cleared.</p><div class="row2"><button class="btn grey" id="rN">Cancel</button><button class="btn pink" id="rY">Reset</button></div>`);
  $("#rN").onclick=()=>{closeModal();};$("#rY").onclick=()=>{S=fresh();save();closeModal();toast("Progress reset");openSettings();};};

/* ---------------- DAILY GIFT ---------------- */
function openGift(){if(S.lastGift===today()){openModal(`<h2>Daily Reward</h2><p>Already claimed today.<br>Come back tomorrow!</p><div class="btns"><button class="btn gold" id="gOk">OK</button></div>`);$("#gOk").onclick=closeModal;return;}
  openModal(`<h2>Daily Reward</h2><div class="reward">${ic("coin")} 100</div><p>Watch a short ad to claim 100 coins, or take 20 for free.</p><div class="btns"><button class="btn green" id="gAd">${ic("video")} Claim 100 <small>AD</small></button><button class="btn grey" id="gFree">Take 20</button></div>`);
  $("#gAd").onclick=()=>{Ads.rewarded("gift",ok=>{if(ok){S.lastGift=today();closeModal();addCoins(100);confetti();renderHome();}});};
  $("#gFree").onclick=()=>{S.lastGift=today();closeModal();addCoins(20);renderHome();};}

/* ---------------- LUCKY SPIN ---------------- */
const PRIZES=[{t:"c",v:25,l:"25",c:"#3B82F6"},{t:"h",v:1,l:"Hint",c:"#22C55E"},{t:"c",v:50,l:"50",c:"#F472B6"},{t:"u",v:1,l:"Tube",c:"#14B8A6"},
  {t:"c",v:100,l:"100",c:"#9B5DE4"},{t:"c",v:15,l:"15",c:"#F97316"},{t:"h",v:2,l:"2 Hints",c:"#6366F1"},{t:"c",v:250,l:"250",c:"#EF4444"}];
const WEIGHTS=[22,14,18,10,10,18,5,3];
let spinAng=0,spinning=false;
function drawWheel(c){const r=devicePixelRatio||1,s=270;c.width=s*r;c.height=s*r;const d=c.getContext("2d");d.scale(r,r);const R=s/2;d.translate(R,R);
  d.fillStyle="#d79a00";d.beginPath();d.arc(0,0,R-1,0,7);d.fill();d.fillStyle="#ffd54a";d.beginPath();d.arc(0,0,R-6,0,7);d.fill();
  d.rotate(spinAng);const seg=Math.PI*2/8;
  for(let i=0;i<8;i++){const a0=-Math.PI/2-seg/2+i*seg;d.fillStyle=PRIZES[i].c;d.beginPath();d.moveTo(0,0);d.arc(0,0,R-14,a0,a0+seg);d.closePath();d.fill();d.strokeStyle="rgba(255,255,255,.6)";d.lineWidth=2;d.stroke();
    d.save();d.rotate(a0+seg/2+Math.PI/2);d.translate(0,-(R-48));
    if(PRIZES[i].t==="c"){d.fillStyle="#FFC300";d.beginPath();d.arc(0,-14,9,0,7);d.fill();d.strokeStyle="#B56F00";d.lineWidth=2;d.stroke();}
    else if(PRIZES[i].t==="h"){d.fillStyle="#fff59d";d.beginPath();d.arc(0,-16,7,0,7);d.fill();d.fillRect(-3.5,-10,7,6);}
    else{d.strokeStyle="#fff";d.lineWidth=2.5;d.beginPath();d.moveTo(-5,-24);d.lineTo(-5,-8);d.arc(0,-8,5,Math.PI,0,true);d.lineTo(5,-24);d.stroke();}
    d.fillStyle="#fff";d.font="900 15px Trebuchet MS,sans-serif";d.textAlign="center";d.textBaseline="middle";d.fillText(PRIZES[i].l,0,10);d.restore();}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;d.fillStyle=i%2?"#fff":"#ff5c8a";d.beginPath();d.arc(Math.cos(a)*(R-7),Math.sin(a)*(R-7),3,0,7);d.fill();}
  d.rotate(-spinAng);const hg=d.createRadialGradient(-6,-6,2,0,0,24);hg.addColorStop(0,"#fff6b0");hg.addColorStop(1,"#e0a000");d.fillStyle=hg;d.beginPath();d.arc(0,0,22,0,7);d.fill();d.strokeStyle="#b56f00";d.lineWidth=3;d.stroke();}
function openSpin(){const free=S.lastSpin!==today();if(S.adSpinDay!==today()){S.adSpinDay=today();S.adSpins=0;save();}
  openModal(`<h2>Lucky Spin</h2><div class="wheel-wrap"><canvas id="wheel"></canvas></div><div class="btns">
    ${free?`<button class="btn gold" id="sFree">FREE SPIN</button>`:""}
    <button class="btn green" id="sAd" ${S.adSpins>=3?"disabled style='opacity:.5'":""}>${ic("video")} Watch ad to spin again</button>
    <button class="btn grey" id="sNo">Not now</button></div>`,()=>{if(!spinning)closeModal();});
  drawWheel($("#wheel"));
  const f=$("#sFree");if(f)f.onclick=()=>{if(spinning)return;S.lastSpin=today();save();f.remove();doSpin();renderHome();};
  $("#sAd").onclick=()=>{if(spinning||S.adSpins>=3)return;Ads.rewarded("spin",ok=>{if(ok){S.adSpins++;save();doSpin();}});};
  $("#sNo").onclick=()=>{if(spinning)return;SFX.click();closeModal();};}
function doSpin(){spinning=true;let tot=WEIGHTS.reduce((a,b)=>a+b),r=Math.random()*tot,idx=0;for(;idx<8;idx++){r-=WEIGHTS[idx];if(r<0)break;}idx=Math.min(idx,7);
  const seg=Math.PI*2/8,start=spinAng%(Math.PI*2),target=Math.PI*2*6+(Math.PI*2-idx*seg)+(Math.random()-.5)*seg*.6;const t0=performance.now(),dur=4200;let lastSeg=-1;
  (function step(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);spinAng=start+(target-start)*e;const cs=Math.floor((spinAng+seg/2)/seg);if(cs!==lastSeg){lastSeg=cs;SFX.tick();}
    const w=$("#wheel");if(w)drawWheel(w);if(k<1)requestAnimationFrame(step);else{spinning=false;spinAng=target%(Math.PI*2);grant(PRIZES[idx]);}})(t0);}
function grant(p){if(p.t==="c"){addCoins(p.v);}else if(p.t==="h"){S.hints+=p.v;save();}else{S.tubes+=p.v;save();}SFX.win();burst(innerWidth/2,innerHeight/2,"#FFC93C",40);
  toast("You won "+(p.t==="c"?p.v+" coins":p.t==="h"?p.v+" hint"+(p.v>1?"s":""):"an extra tube")+"!");}

/* ---------------- boot ---------------- */
paintIcons();coinsUI();renderHome();Ads.banner(true);requestAnimationFrame(frame);
document.addEventListener("pointerdown",()=>{ac();if(S.opts.music)music.start();},{once:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)window.onAppPause();else music.resume();});
window.__BSJ={genLevel,solve,S,G,startLevel,openShop,openSpin,show,win:()=>win(),openLevels,openSettings};
})();
