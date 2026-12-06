const fs=require('fs');
const mk=(name)=>{const cache={};const f=function(){};const p=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k==='length')return 0;if(k===Symbol.iterator)return function*(){};if(k==='toString')return()=>'0';if(k==='valueOf')return()=>0;if(k==='name')return name;return cache[k]||(cache[k]=mk(name+'.'+String(k)))},set(t,k,v){cache[k]=v;return true},apply(){return mk(name+'()')},construct(){return mk('new '+name)},has(){return true}});return p};
// real-ish pieces needed for logic
class V0{length(){return 1}lengthSq(){return 1}dot(){return 0}distanceTo(){return 1}distanceToSquared(){return 1}applyMatrix3(){return this}applyMatrix4(){return this}applyQuaternion(){return this}multiplyScalar(){return this}sub(){return this}subVectors(){return this}addVectors(){return this}cross(){return this}crossVectors(){return this}divideScalar(){return this}fromBufferAttribute(){return this}setFromUnitVectors(){return this}}
class V extends V0{constructor(x=0,y=0,z=0){super();this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(o){this.x=o.x;this.y=o.y;this.z=o.z;return this}clone(){return new V(this.x,this.y,this.z)}project(){this.z=0;return this}setScalar(s){this.x=this.y=this.z=s;return this}add(o){this.x+=o.x;this.y+=o.y;this.z+=o.z;return this}normalize(){return this}lerp(o,t){return this}distanceToSquared(o){return 0}getWorldPosition(){return this}}
class Col{constructor(){this.r=this.g=this.b=1}set(){return this}copy(){return this}lerp(){return this}setScalar(){return this}multiplyScalar(){return this}getHexString(){return'ffffff'}}
const THREE=new Proxy({},{get(t,k){if(k==='Vector3')return V;if(k==='Color')return Col;if(typeof k!=='string')return undefined;if(/^(AdditiveBlending|NormalBlending|BackSide|DoubleSide|LinearMipmapLinearFilter)$/.test(k))return 1;return t[k]||(t[k]=mk(k))}});
const els={};const el=()=>{const e=mk('el');e.style=mk('style');e.classList={toggle(){},add(){},remove(){}};e.children=[mk('c0'),mk('c1'),mk('c2')];e.appendChild=()=>{};e.querySelector=()=>el();e.getContext=()=>mk('ctx');e.addEventListener=()=>{};e.firstChild=mk('fc');e.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});return e};
const doc={getElementById:id=>els[id]||(els[id]=el()),createElement:()=>el(),head:{appendChild(){}},body:{classList:{add(){}},appendChild(){}},documentElement:{classList:{contains:()=>false,add(){}},clientWidth:1280,clientHeight:720,requestFullscreen(){}},addEventListener(){},exitPointerLock(){},pointerLockElement:null,querySelector:()=>el()};
const handlers={};const raf=[];
const g={THREE,document:doc,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,visualViewport:null,performance:{now:()=>0},requestAnimationFrame:f=>{raf.push(f);return 1},setTimeout:(f,t)=>{return 0},clearTimeout(){},addEventListener:(k,f)=>{(handlers[k]=handlers[k]||[]).push(f)},AudioContext:undefined,MT_PERF:{tier:0,adapt(){},attach:()=>({render(){}})},MT_NAV:{go(){}},console};
Object.assign(globalThis,g);globalThis.window=globalThis;globalThis.self=globalThis;
const js=fs.readFileSync('main.js','utf8');
globalThis.setTimeout=(f,t)=>{if(t>=0&&t<20000)pend.push(f);return 0};const pend=[];
(0,eval)(js);
(async()=>{
 for(let i=0;i<200;i++){await new Promise(r=>setImmediate(r));for(const f of pend.splice(0))try{f()}catch(e){}if(window.__SKY)break}
 const S=window.__SKY;if(!S){console.log('FAIL world not built');process.exit(1)}
 console.log('world built; start play');S.startPlay();
 const H=S.HUNT,I=S.ISLM.hunt;const camp=H.safe;
 const key=(c)=>{for(const f of handlers.keydown||[])f({code:c,target:{tagName:'DIV'},preventDefault(){},stopImmediatePropagation(){}})};
 let t=0;const frame=(n,dt)=>{for(let i=0;i<n;i++){t+=dt*1000;const fs2=raf.splice(0);for(const f of fs2)f(t)}};
 frame(3,.016);
 S.pl.x=camp.x;S.pl.z=camp.z;S.pl.y=S.floorAt(S.pl.x,S.pl.z,999)||0;frame(5,.016);
 console.log('inSafe',S.RPG.inSafe,'onHunt',S.RPG.onHunt,'arenas',H.arenas.length,'zones',H.zones.length);
 // step out of the gate toward the interior
 const gt=H.gate;S.pl.x=gt.x+Math.cos(gt.ang)*12;S.pl.z=gt.z+Math.sin(gt.ang)*12;S.pl.y=S.floorAt(S.pl.x,S.pl.z,999)||0;
 for(let k=0;k<400;k++)frame(1,.05);
 console.log('after 20s outside: monsters active',S.MON.act.length,'cap',S.MON.cap);
 // cast every spell
 for(let i=0;i<8;i++){key('Digit'+(i+1));frame(3,.05)}
 console.log('cooldowns',S.RPG.cd.map(x=>+x.toFixed(1)).join(','));
 // kill a monster -> reward once
 const m=S.MON.act.find(q=>!q.dead);const m0=window.__money||0;
 if(m){let r=0;for(let k=0;k<30;k++){m.hurt(50,'x')}frame(5,.05);console.log('monster dead',m.dead,'rewarded',m.rewarded)}
 // monster boundary test: place monster aggro, player inside safe
 const mm=S.MON.act.find(q=>!q.dead);
 if(mm){mm.aggro=true;S.pl.x=camp.x;S.pl.z=camp.z;S.pl.y=S.floorAt(S.pl.x,S.pl.z,999)||0;mm.x=gt.x+Math.cos(gt.ang)*8;mm.z=gt.z+Math.sin(gt.ang)*8;mm.hx=mm.x;mm.hz=mm.z;let minD=1e9;for(let k=0;k<400;k++){frame(1,.05);minD=Math.min(minD,Math.hypot(mm.x-camp.x,mm.z-camp.z))}console.log('monster min dist to camp center',minD.toFixed(1),'safe r',camp.r,'inside?',minD<camp.r)}
 const money=()=>els.moneyTxt&&els.moneyTxt.textContent;
 for(const A of H.arenas){S.pl.x=A.x+A.r*.4;S.pl.z=A.z;S.pl.y=S.floorAt(S.pl.x,S.pl.z,999)||0;let hits=0,minhp=100;
  for(let k=0;k<700;k++){S.pl.hp=100;frame(1,.05);}
  const b=S.BOSS.list.find(q=>q.A===A);console.log(A.id,'fight 35s ok; engaged',b.engaged,'cast',b.cast,'x',b.x.toFixed(0),'z',b.z.toFixed(0),'dist',Math.hypot(b.x-A.x,b.z-A.z).toFixed(0));
  const m0=money();b.hurt(b.mhp*2,'x');frame(10,.05);const m1=money();b.hurt(999,'x');frame(5,.05);console.log('  killed dead',b.dead,'money',m0,'->',m1,'->',money(),'rewarded',b.rewarded);for(let k=0;k<100;k++)frame(1,.05)}
 // lava damage test
 const lk=S.ISLM.hunt.lakes[0];S.pl.x=lk.x-lk.r*.5;S.pl.z=lk.z;S.pl.y=lk.level-1;S.pl.vy=0;S.pl.hp=100;for(let k=0;k<30;k++)frame(1,.05);console.log('lava test hp',S.pl.hp.toFixed(0),'pos',S.pl.x.toFixed(0));
 console.log('DONE');
})().catch(e=>{console.log('ERR',e&&e.stack||e);process.exit(1)});
