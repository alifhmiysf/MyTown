/* MyTown Mall — eksterior baru + interior 3 lantai (atrium, eskalator berjalan, lift, tangga, pagar kaca, toko).
   Dipanggil dari buildEntertainmentDistrict(). Semua balok statis digabung per material (hemat draw call).
   Koordinat lokal: lx = x - mx, lz = z - CZ (depan mall = lz +16). */
(function(){'use strict';
const M=window.MT_MALL={};
const Y=[.32,5.32,10.32],ROOF=15.32,HW=20,HD=16;
let X=null,T=null,mx=0,CZ=0,ext,int,far=false,fill=null;
const mats={},batches=new Map(),stores=[],esc=[];let lift=null,stepMesh=null,stepT=0,ui=null,keyBound=false;

/* Interior: MeshBasic + bayangan per sisi yang "dipanggang" di vertex (cahaya mall konsisten siang/malam, tidak silau, murah).
   Eksterior: Lambert agar ikut matahari game. */
function material(c,o){const inn=!o.ext,k=c+'|'+(inn?1:0)+'|'+(o.op||1)+'|'+(o.basic?1:0);let m=mats[k];if(m)return m;
 const p={color:c};if(o.op){p.transparent=true;p.opacity=o.op;p.depthWrite=false}
 if(o.basic)m=new T.MeshBasicMaterial(p);else if(inn){p.vertexColors=true;m=new T.MeshBasicMaterial(p)}else{m=new T.MeshLambertMaterial(p);if(o.e)m.emissive=new T.Color(c).multiplyScalar(o.e)}
 return mats[k]=m}
function shade(g){const n=g.attributes.normal.array,c=new Float32Array(n.length);
 for(let i=0;i<n.length;i+=3){const v=n[i+1]>.5?.93:n[i+1]<-.5?.8:.74+.1*Math.abs(n[i+2])+.04*n[i+1];c[i]=v;c[i+1]=v*.975;c[i+2]=v*.93}
 g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function push(group,m,geo,cast){const k=group.uuid+m.uuid+(cast?1:0);let b=batches.get(k);if(!b)batches.set(k,b={group,m,cast,p:[],n:[],c:[]});
 const g=geo.index?geo.toNonIndexed():geo;if(m.vertexColors)shade(g);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){b.p.push(p[i]);b.n.push(n[i])}if(m.vertexColors){const c=g.attributes.color.array;for(let i=0;i<c.length;i++)b.c.push(c[i])}}
function flush(){for(const b of batches.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,b.m);mesh.castShadow=!!b.cast;mesh.matrixAutoUpdate=false;mesh.userData.mall=true;if(b.m.transparent)mesh.renderOrder=2;b.group.add(mesh)}batches.clear()}
/* balok pada koordinat lokal mall; y = pusat */
function box(c,w,h,d,lx,y,lz,o){o=o||{};const g=new T.BoxGeometry(w,h,d);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);g.translate(mx+lx,y,CZ+lz);
 const group=o.ext?ext:int,oo=o.ext||o.e!==undefined?o:Object.assign({e:.36},o);push(group,material(c,oo),g,o.ext&&!o.op&&o.cast!==false)}
const E=(c,w,h,d,lx,y,lz,o)=>box(c,w,h,d,lx,y,lz,Object.assign({ext:1},o));
function cyl(c,r0,r1,h,lx,y,lz,o){o=o||{};const g=new T.CylinderGeometry(r0,r1,h,o.seg||14);g.translate(mx+lx,y,CZ+lz);push(o.ext?ext:int,material(c,o.ext||o.e!==undefined?o:Object.assign({e:.36},o)),g,!!o.ext)}
const col=(lx,lz,w,d,y0,top)=>X.addWallCollider(mx+lx,CZ+lz,w,d,top,y0);
const last=()=>X.B[X.B.length-1];
function sign(text,w,h,lx,y,lz,ry,o){o=o||{};const c=document.createElement('canvas');c.width=512;c.height=Math.max(48,Math.round(512*h/w));const g=c.getContext('2d');
 g.fillStyle=o.bg||'#f4ecdd';g.fillRect(0,0,c.width,c.height);g.strokeStyle=o.line||'#b89b5e';g.lineWidth=8;g.strokeRect(6,6,c.width-12,c.height-12);
 g.fillStyle=o.fg||'#14424a';g.textAlign='center';g.textBaseline='middle';const lines=text.split('\n'),fs=Math.round(c.height*(lines.length>1?.22:.52));g.font='bold '+fs+'px Arial';
 lines.forEach((t,i)=>g.fillText(t,c.width/2,c.height/2+(i-(lines.length-1)/2)*fs*1.25+3,c.width-36));
 const tex=new T.CanvasTexture(c);tex.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(mx+lx,y,CZ+lz);m.rotation.y=ry||0;(o.ext?ext:int).add(m)}

/* ---------------------------------------------------------------- lantai, plafon, pagar ---------------------------------------------------------------- */
function rects(holes){const x0=-19.8,x1=19.8,z0=-15.8,z1=15.8,xs=[x0,x1],zs=[z0,z1];for(const h of holes){xs.push(h[0],h[1]);zs.push(h[2],h[3])}
 const u=a=>[...new Set(a)].sort((p,q)=>p-q),X_=u(xs),Z_=u(zs),out=[];
 for(let j=0;j<Z_.length-1;j++){let run=null;for(let i=0;i<X_.length-1;i++){const cx=(X_[i]+X_[i+1])/2,cz=(Z_[j]+Z_[j+1])/2,hole=holes.some(h=>cx>h[0]&&cx<h[1]&&cz>h[2]&&cz<h[3]);
   if(!hole){if(run)run[1]=X_[i+1];else run=[X_[i],X_[i+1],Z_[j],Z_[j+1]]}else if(run){out.push(run);run=null}}if(run)out.push(run)}return out}
function marble(){ // ubin marmer (tekstur kanvas kecil, diulang)
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#e6ddcc':'#f3ede1';g.fillRect(i*128,j*128,128,128);
  for(let k=0;k<5;k++){g.strokeStyle='rgba(150,135,112,'+(.1+r()*.18)+')';g.lineWidth=.6+r()*1.6;g.beginPath();let x=i*128+r()*128,y=j*128+r()*128;g.moveTo(x,y);for(let q=0;q<4;q++){x+=r()*40-12;y+=r()*30-15;g.lineTo(Math.max(i*128,Math.min(i*128+128,x)),Math.max(j*128,Math.min(j*128+128,y)))}g.stroke()}}
 g.strokeStyle='#bfb29a';g.lineWidth=2;for(let i=0;i<=256;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function floors(){
 const stairA=[-19.8,-18,-12,-3],stairB=[-18,-16.2,-12,-3],shaft=[15.6,19.8,-15.8,-12.2];
 const holes=[[],[[-7,7,-8,8],stairA,shaft],[[-7,7,-8,1],stairB,shaft],[[-7,7,-8,1],shaft]];
 const tex=marble(),fm=new T.MeshBasicMaterial({map:tex,color:0xdcd6ca});
 const plane=(r,y)=>{const w=r[1]-r[0],d=r[3]-r[2],g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv,p=g.attributes.position,cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+cx)/3.2,(p.getZ(i)+cz)/3.2);const m=new T.Mesh(g,fm);m.position.set(mx+cx,y,CZ+cz);int.add(m)};
 for(let f=0;f<4;f++){const y=f<3?Y[f]:ROOF;
  for(const r of rects(holes[f])){const w=r[1]-r[0],d=r[3]-r[2],cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2;
   if(f===0){plane(r,y);X.WALKSURF.push({x0:mx+r[0],x1:mx+r[1],z0:CZ+r[2],z1:CZ+r[3],y});continue}
   box('#efe8da',w,.33,d,cx,y-.185,cz,{e:.5});if(f<3){plane(r,y);X.WALKSURF.push({x0:mx+r[0],x1:mx+r[1],z0:CZ+r[2],z1:CZ+r[3],y})}
   col(cx,cz,w,d,y-.45,y-.35)}
  /* lampu plafon */
  if(f>0)for(let lx=-17;lx<=17;lx+=4.25)for(let lz=-13;lz<=13;lz+=4.4){if(holes[f].some(h=>lx>h[0]-.8&&lx<h[1]+.8&&lz>h[2]-.8&&lz<h[3]+.8))continue;box('#fff3d2',1.3,.05,.5,lx,y-.37,lz,{basic:1});box('#c9b27a',1.45,.03,.65,lx,y-.355,lz)}}
 /* lisplang emas di tepi void */
 for(const[f,z1]of[[1,8],[2,1]]){const y=Y[f]-.2;for(const sx of[-7,7])box('#c9a557',.06,.2,z1+8,sx,y,(z1-8)/2,{e:.45});box('#c9a557',14,.2,.06,0,y,-8,{e:.45});box('#c9a557',14,.2,.06,0,y,z1,{e:.45})}
}
function rail(f,x0,z0,x1,z1){ // pagar kaca + pegangan logam + collider
 const y=Y[f],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),cx=(x0+x1)/2,cz=(z0+z1)/2,al=Math.abs(dx)>Math.abs(dz);
 box('#bfe3ea',al?len:.05,.92,al?.05:len,cx,y+.55,cz,{op:.28});box('#d8dce0',al?len:.09,.07,al?.09:len,cx,y+1.08,cz,{e:.4});
 const n=Math.max(1,Math.round(len/1.6));for(let i=0;i<=n;i++)box('#b9bec5',.06,1.08,.06,x0+dx*i/n,y+.54,z0+dz*i/n);
 col(cx,cz,al?len:.16,al?.16:len,y-.1,y+1.6)}
function railings(){
 for(const[f,z1]of[[1,8],[2,1]]){rail(f,-7,-8,-7,z1);rail(f,7,-8,7,z1);
  const back=[[-7,-6.45],[-2.75,2.75],[6.45,7]];for(const[a,b]of back)rail(f,a,-8,b,-8);
  if(f===1)rail(f,-7,z1,7,z1);else for(const[a,b]of[[-7,2.75],[6.45,7]])rail(f,a,z1,b,z1)}
 rail(1,-19.8,-3,-18,-3);rail(2,-18,-3,-16.2,-3);rail(2,-18,-12,-18,-3);rail(2,-16.2,-12,-16.2,-3);
}

/* ---------------------------------------------------------------- eskalator & tangga ---------------------------------------------------------------- */
/* ramp: dari (zb, Y[f]) ke (zt, Y[f+1]); dir = arah jalan (+1 naik, -1 turun, 0 tangga) */
function ramp(f,lx,w,zb,zt){const lo=Math.min(zb,zt),hi=Math.max(zb,zt),a=zb<zt?Y[f]:Y[f+1],b=zb<zt?Y[f+1]:Y[f];
 X.WALKSURF.push({x0:mx+lx-w/2,x1:mx+lx+w/2,z0:CZ+lo,z1:CZ+hi,axis:'z',a,b});return{f,lx,w,zb,zt,lo,hi,a,b}}
const rampY=(r,lz)=>r.a+(r.b-r.a)*Math.max(0,Math.min(1,(lz-r.lo)/(r.hi-r.lo)));
function sideWall(f,lx,zb,zt,glass){const lo=Math.min(zb,zt),a=zb<zt?Y[f]:Y[f+1],b=zb<zt?Y[f+1]:Y[f],run=Math.abs(zt-zb),N=9;
 for(let i=0;i<N;i++){const z=lo+run*(i+.5)/N,y0=a+(b-a)*i/N,y1=a+(b-a)*(i+1)/N;col(lx,z,.16,run/N,f===0?Y[0]-.2:Math.max(Y[f]-.1,Math.min(y0,y1)-.5),Math.max(y0,y1)+1.15)}
 const ang=-Math.atan2(b-a,run),len=Math.hypot(run,b-a),cz=lo+run/2,cy=(a+b)/2;
 box(glass?'#bfe3ea':'#cbb999',.05,.8,len,lx,cy+.55,cz,{rx:ang,op:glass?.3:undefined});box('#2f3338',.13,.1,len,lx,cy+1.0,cz,{rx:ang});box('#c9ced4',.17,.34,len,lx,cy+.02,cz,{rx:ang})}
function blocker(f,cx,w,zb,zt){const z=zb+(zt-zb)*2.2/5;col(cx,z,w,.16,Y[f]-.1,Y[f]+1.4)}
function escalators(){
 for(const[f,cx,zb,zt]of[[0,-4.6,1,-8],[1,4.6,-8,1]]){
  for(const[off,dir]of[[-.9,1],[.9,-1]]){const r=ramp(f,cx+off,1.5,zb,zt);r.dir=dir;esc.push(r);
   const run=Math.abs(zt-zb),ang=-Math.atan2(r.b-r.a,r.hi-r.lo),len=Math.hypot(run,5);
   box('#d9d3c6',1.55,.16,len,r.lx,(r.a+r.b)/2-.14,(r.lo+r.hi)/2,{rx:ang});
   for(const z of[zb,zt]){const y=rampY(r,z),s=z===zb?1:-1,out=Math.sign(zb-zt)*s;box('#8f969e',1.55,.03,.9,r.lx,y+.012,z+out*.45);box('#ffd23f',1.45,.012,.06,r.lx,y+.035,z+out*.04,{basic:1})}
   const up=dir>0;sign(up?'▲ NAIK':'▼ TURUN',1.3,.36,r.lx,(up?Y[f]:Y[f+1])+2.55,(up?zb:zt),(up?zb>zt:zt>zb)?0:Math.PI,{bg:'#14424a',fg:up?'#9dffb8':'#ffd9a0'})}
  for(const off of[-1.8,0,1.8])sideWall(f,cx+off,zb,zt,true);
  blocker(f,cx,3.6,zb,zt)}
 /* anak tangga bergerak */
 const PER=22;stepMesh=new T.InstancedMesh(shade(new T.BoxGeometry(1.34,.07,.4)),material('#777f89',{}),esc.length*PER);stepMesh.userData.per=PER;stepMesh.frustumCulled=false;int.add(stepMesh);moveSteps(0)}
const dummy={o:null};
function moveSteps(dt){stepT=(stepT+dt*1.05/10.3)%1;const o=dummy.o||(dummy.o=new T.Object3D()),PER=stepMesh.userData.per;let k=0;
 for(const r of esc){for(let i=0;i<PER;i++){let t=(i/PER+stepT)%1;if(r.dir<0)t=1-t;const lz=r.zb+(r.zt-r.zb)*t;o.position.set(mx+r.lx,rampY(r,lz)-.04,CZ+lz);o.updateMatrix();stepMesh.setMatrixAt(k++,o.matrix)}}
 stepMesh.instanceMatrix.needsUpdate=true}
function stairs(){
 for(const[f,lx]of[[0,-18.9],[1,-17.1]]){ramp(f,lx,1.8,-3,-12);
  for(let i=0;i<20;i++){const z=-3-9*(i+.5)/20,y=Y[f]+5*(i+.5)/20;box(i%2?'#ddd3c0':'#e9e1d0',1.6,.16,.47,lx,y-.09,z)}
  box('#c9bda6',1.6,.12,Math.hypot(9,5),lx,Y[f]+2.28,-7.5,{rx:Math.atan2(5,9)});blocker(f,lx,1.8,-3,-12)}
 sideWall(0,-18,-3,-12,false);sideWall(1,-18,-3,-12,false);sideWall(1,-16.2,-3,-12,false);
 for(const f of[0,1,2])sign('TANGGA',1.6,.4,-18,Y[f]+3,-2.2,0,{bg:'#14424a',fg:'#fff'})}

/* ---------------------------------------------------------------- lift ---------------------------------------------------------------- */
function buildLift(){
 const cx=17.7,cz=-14,L=lift={cx,cz,y:Y[0],floor:0,target:0,door:0,doors:[],cab:new T.Group(),surf:null,moving:false,hold:0};
 /* rangka & dinding kaca luncur */
 for(const[x,z]of[[15.6,-12.2],[19.7,-12.2],[15.6,-15.7],[19.7,-15.7]])box('#c9ced4',.16,ROOF,.16,x,ROOF/2,z);
 box('#cfe8ef',.06,ROOF,3.5,15.6,ROOF/2,-13.95,{op:.22});col(15.6,-13.95,.2,3.6,0,ROOF);
 for(const sx of[16.1,19.3])col(sx,-12.2,1,.2,0,ROOF);
 for(let f=0;f<3;f++){const y=Y[f];for(const sx of[16.1,19.3])box('#d9c9a4',1,3.1,.12,sx,y+1.55,-12.2);box('#d9c9a4',4.2,.55,.14,17.7,y+3.35,-12.2);
  sign('LIFT · LANTAI '+(f+1),2,.42,17.7,y+3.35,-12.11,0);
  const leaf=sx=>{const m=new T.Mesh(shade(new T.BoxGeometry(1.1,3.0,.07)),material('#b7bec7',{}));m.position.set(mx+17.7+sx*.55,y+1.5,CZ-12.2);int.add(m);return m};
  col(17.7,-12.2,2.2,.18,y-.1,y+3);const b=last();L.doors.push({l:leaf(-1),r:leaf(1),b,h:b.h,open:0})}
 const part=(c,w,h,d,x,y,z,o)=>{const m=new T.Mesh(shade(new T.BoxGeometry(w,h,d)),material(c,o||{}));m.position.set(x,y,z);L.cab.add(m)};
 part('#8d7a58',3.7,.1,3.2,0,-.055,0);part('#efe6d2',3.7,.1,3.2,0,3.0,0);part('#fff3d2',2.2,.04,1.6,0,2.93,0,{basic:1});
 part('#d8cbb0',3.7,3,.08,0,1.5,-1.58);part('#bfe3ea',2.8,2,.05,0,1.7,-1.52,{op:.3});part('#cfd4da',3.4,.07,.07,0,1.05,-1.45);for(const s of[-1,1])part('#cfd4da',.07,.07,2.8,s*1.8,1.05,0);
 part('#22272e',.34,.6,.04,1.35,1.4,1.3);for(let i=0;i<3;i++)part('#ffd36a',.1,.1,.02,1.35,1.22+i*.16,1.33,{basic:1});
 L.cab.position.set(mx+cx,L.y,CZ+cz);int.add(L.cab);
 X.WALKSURF.push(L.surf={x0:mx+15.6,x1:mx+19.8,z0:CZ-15.8,z1:CZ-12.15,y:L.y})}
function liftUI(show){
 if(!ui){if(!show)return;ui=document.createElement('div');ui.id='mtLift';ui.style.cssText='position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:11;display:none;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:#0b1118e0;border:1px solid #ffffff33;font:700 13px sans-serif;color:#fff;text-align:center';
  ui.innerHTML='<div>🛗 LIFT<br><small>tekan 1 · 2 · 3</small></div>';for(const f of[2,1,0]){const b=document.createElement('button');b.type='button';b.textContent='Lantai '+(f+1);b.dataset.f=f;b.style.cssText='padding:10px 18px;border-radius:8px;border:1px solid #ffffff44;background:#1d2b44;color:#fff;font:700 14px sans-serif;cursor:pointer';b.onclick=e=>{e.stopPropagation();call(f)};ui.appendChild(b)}document.body.appendChild(ui)}
 ui.style.display=show?'flex':'none'}
function call(f){if(!lift||f===lift.floor&&!lift.moving)return;lift.target=f;lift.moving=true;lift.hold=0}
function liftTick(dt,pl,free){
 const L=lift,lx=pl.x-mx,lz=pl.z-CZ,inCab=free&&lx>15.7&&lx<19.7&&lz>-15.7&&lz<-12.3&&Math.abs(pl.y-L.y)<1.2;
 L.inCab=inCab;
 /* panggil lift: berdiri di depan pintu pada lantai lain */
 if(!L.moving&&!inCab&&free&&lx>16.4&&lx<19&&lz>-12.2&&lz<-9.8)for(let f=0;f<3;f++)if(f!==L.floor&&Math.abs(pl.y-Y[f])<.6)call(f);
 let want=0;
 if(!L.moving){const near=Math.abs(lx-17.7)<2.2&&lz>-14.5&&lz<-9.5&&Math.abs(pl.y-L.y)<1;want=near||inCab?1:0}
 for(let f=0;f<3;f++){const d=L.doors[f],t=f===L.floor&&!L.moving?want:0;
  if(d.open!==t){d.open+=Math.sign(t-d.open)*Math.min(Math.abs(t-d.open),dt*2);d.l.position.x=mx+17.15-d.open*.98;d.r.position.x=mx+18.25+d.open*.98}
  d.b.h=d.open>.7?-1:d.h}
 if(L.moving&&L.doors[L.floor].open<=0){const ty=Y[L.target],step=Math.sign(ty-L.y)*Math.min(Math.abs(ty-L.y),2.4*dt);L.y+=step;
  if(inCab){pl.y=L.y;pl.vy=0;pl.x=Math.max(mx+16.1,Math.min(mx+19.3,pl.x));pl.z=Math.max(CZ-15.3,Math.min(CZ-12.7,pl.z));pl.g.position.set(pl.x,pl.y,pl.z)}
  if(Math.abs(ty-L.y)<.001){L.y=ty;L.floor=L.target;L.moving=false;X.beep&&X.beep(880,.12)}}
 L.cab.position.y=L.y;L.surf.y=L.y;liftUI(inCab)}

/* ---------------------------------------------------------------- patung & perabot ---------------------------------------------------------------- */
function mannequin(lx,y,lz,ry,female,items,colors){
 const F=window.MT_FASHION,g=X.human({skin:'#e4ddd2',gender:female?'f':'m',shirt:'#e4ddd2',pants:'#e4ddd2',hair:'#e4ddd2'}),u=g.userData;
 for(const c of u.head.children)if(!(c.geometry&&(c.geometry===HG.head||c.geometry===HG.headF)))c.visible=false;
 const worn={};for(const id of items)F.equip(worn,id);F.dress(g,worn,{colors:colors||{}});
 u.sL.rotation.z=-.12;u.sR.rotation.z=.12;g.position.set(mx+lx,y+.14,CZ+lz);g.rotation.y=ry;g.updateMatrixWorld(true);
 for(const p of F.bake(g)){p.geo.applyMatrix4(g.matrix);const c='#'+p.material.color.getHexString();push(int,material(c,{e:.28,op:p.material.transparent?p.material.opacity:undefined}),p.geo)}
 F.release(g);cyl('#c9a557',.34,.38,.09,lx,y+.045,lz)}
const COLS=['#c0392b','#2e7d5b','#27466e','#e0a526','#8a1f3d','#5b3f9a','#1f8a8a','#e9e4d6','#2a2c31','#e7675b'];
function rack(lx,y,lz,alongX,seed){const w=alongX?2.4:.55,d=alongX?.55:2.4;
 for(const s of[-1,1])box('#c9a557',.07,1.55,.07,lx+(alongX?s*1.2:0),y+.78,lz+(alongX?0:s*1.2));box('#c9a557',alongX?2.45:.06,.06,alongX?.06:2.45,lx,y+1.55,lz);
 for(let i=0;i<8;i++){const c=COLS[(seed+i*3)%COLS.length],o=-.98+i*.28,x=lx+(alongX?o:0),z=lz+(alongX?0:o);
  box(c,alongX?.1:.46,.72,alongX?.46:.1,x,y+1.08,z);box(c,alongX?.09:.66,.2,alongX?.66:.09,x,y+1.38,z);box('#8a8f96',.02,.1,.02,x,y+1.53,z)}
 col(lx,lz,w,d,y-.1,y+1.6)}
function plant(lx,y,lz){cyl('#d8cfbd',.36,.28,.62,lx,y+.31,lz);cyl('#2f7a42',.05,.52,.7,lx,y+1.0,lz,{seg:9});cyl('#3f9a55',.02,.4,.62,lx,y+1.42,lz,{seg:9});col(lx,lz,.7,.7,y-.1,y+1.7)}
function sofa(lx,y,lz,f,c){box(c,2.4,.34,.95,lx,y+.3,lz);box(c,2.4,.62,.24,lx,y+.76,lz-f*.36);for(const s of[-1,1])box(c,.24,.3,.95,lx+s*1.08,y+.6,lz);for(const s of[-1,1])box('#6b5237',.1,.14,.8,lx+s*1.0,y+.07,lz);
 col(lx,lz,2.4,.95,y-.1,y+1);for(const s of[-.55,.55])X.registerFreeSeat(mx+lx+s,CZ+lz,y+.5,f>0?0:Math.PI,'chair',y)}
function table(lx,y,lz){cyl('#f4efe4',.55,.55,.06,lx,y+.76,lz,{seg:20});cyl('#b9bec5',.05,.05,.74,lx,y+.38,lz);cyl('#b9bec5',.3,.3,.04,lx,y+.02,lz);col(lx,lz,.9,.9,y-.1,y+.85)}
function counter(lx,y,lz,w,d){box('#e9dfcb',w,1.0,d,lx,y+.5,lz);box('#5b4634',w+.1,.07,d+.1,lx,y+1.04,lz);box('#c9a557',w+.02,.06,d+.02,lx,y+.16,lz);col(lx,lz,w,d,y-.1,y+1.3)}
function displayTable(lx,y,lz,kind){box('#f4efe4',1.8,.1,.9,lx,y+.8,lz);for(const s of[-.8,.8])box('#c9a557',.08,.76,.8,lx+s,y+.38,lz);
 for(let i=0;i<4;i++){const x=lx-.6+i*.4,c=COLS[(i*3+kind.length)%COLS.length];
  if(kind==='shoes'){box('#f1f1ee',.16,.05,.36,x,y+.88,lz);box(c,.14,.11,.24,x,y+.95,lz-.05)}
  else if(kind==='glasses'){box('#ffffff',.3,.06,.2,x,y+.88,lz);for(const s of[-.06,.06])box(c,.09,.05,.015,x+s,y+.95,lz)}
  else if(kind==='beauty'){cyl(c,.05,.05,.22,x,y+.96,lz,{seg:8});cyl('#c9a557',.03,.03,.08,x,y+1.11,lz,{seg:8})}
  else if(kind==='watch'){box('#2a2c31',.2,.14,.2,x,y+.92,lz);box('#d4a63a',.09,.02,.09,x,y+1.0,lz)}
  else{box(c,.3,.09,.42,x,y+.9,lz);box(COLS[(i+4)%COLS.length],.28,.08,.4,x,y+.985,lz)}}
 col(lx,lz,1.8,.9,y-.1,y+1.1)}
function fitting(lx,y,lz,s){box('#cdbb98',1.7,2.5,.08,lx,y+1.25,lz-.8);box('#cdbb98',.08,2.5,1.6,lx+s*.85,y+1.25,lz);box('#8a2f3f',.06,2.1,.95,lx-s*.82,y+1.25,lz-.3);box('#c9a557',.05,.05,1.6,lx-s*.82,y+2.34,lz);
 sign('FITTING ROOM',1.4,.3,lx-s*.87,y+2.6,lz,-s*Math.PI/2);col(lx,lz-.8,1.7,.16,y-.1,y+2.5);col(lx+s*.85,lz,.16,1.6,y-.1,y+2.5)}

/* ---------------------------------------------------------------- unit toko ---------------------------------------------------------------- */
/* s = -1 (kiri) / +1 (kanan); toko menghadap atrium di |x| = 12.5 */
function shop(f,s,z0,z1,o){
 const y=Y[f],zc=(z0+z1)/2,w=z1-z0,fx=s*12.5,ry=-s*Math.PI/2;
 for(const z of[z0,z1]){box('#efe6d4',7.1,4.55,.16,s*16.35,y+2.28,z);col(s*16.35,z,7.1,.2,y-.1,y+4.55);box('#c9a557',.22,4.55,.22,fx,y+2.28,z)}
 box(o.wall,.08,4.55,w,s*19.72,y+2.28,zc,{e:.34});box(o.floor,6.9,.015,w-.2,s*16.2,y+.012,zc);
 box('#f4ecdd',.3,1.0,w,fx,y+4.05,zc,{e:.5});box('#c9a557',.34,.07,w,fx,y+3.52,zc,{e:.5});
 sign(o.name,Math.min(5,w-1),.72,fx-s*.17,y+4.06,zc,ry,{bg:o.bg,fg:o.fg});
 /* etalase di dua ujung: podium, kaca, patung */
 const bay=(w-4.4)/2;
 for(const[e,k]of[[z0,1],[z1,-1]]){const c=e+k*bay/2;box('#e4d8c0',1.1,.14,bay-.1,s*13.2,y+.07,c);box('#cfeaf2',.04,3.3,bay-.15,fx,y+1.82,c,{op:.16});box('#c9ced4',.07,3.4,.07,fx,y+1.7,e+k*bay);
  col(s*13.15,c,1.25,bay,y-.1,y+3.4)
  if(o.looks){const lk=o.looks[k>0?0:1];mannequin(s*13.2,y+.06,c,ry,lk.f,lk.i,lk.c)}else plant(s*13.2,y+.1,c)}
 /* isi */
 const bx=s*18.4;
 for(let i=0;i<3;i++){const z=z0+.9+i*(w-1.8)/2;box('#b59a72',.5,2.6,1.5,s*19.4,y+1.3,z);for(let r=0;r<4;r++)for(let q=0;q<3;q++){const c=COLS[(r+q*3+i+f)%COLS.length];box(c,.34,o.kind==='shoes'?.16:.24,.34,s*19.22,y+.42+r*.62,z-.45+q*.45)}col(s*19.4,z,.55,1.5,y-.1,y+2.6)}
 if(o.kind==='clothes'){rack(s*16.9,y,z0+1.3,true,f+2);rack(s*16.9,y,z1-1.3,true,f+7)}else{displayTable(s*16.7,y,z0+1.5,o.kind);displayTable(s*16.7,y,z1-1.5,o.kind)}
 if(o.tab){counter(bx,y,zc,.8,2.2);sign('KASIR',1.1,.3,s*17.97,y+.72,zc,ry);
  if(o.kind==='clothes')fitting(s*14.9,y,z0+1.2,s*-1);
  box('#c9a557',1.5,.012,1.5,s*16.2,y+.028,zc,{e:.6});box('#14424a',1.3,.014,1.3,s*16.2,y+.03,zc,{e:.5});
  const st={x:mx+s*16.2,y,z:CZ+zc,label:o.name,tab:o.tab,side:s,kind:o.tab};X.clothingStores.push(st);stores.push(st)}
 else if(o.clinic){ /* Klinik Kecantikan (mytown-beauty.js): kasir + tanda lantai, terdaftar sebagai toko sehingga langkah/E di tanda membuka studio */
  counter(bx,y,zc,.8,2.2);sign('KLINIK',1.1,.3,s*17.97,y+.72,zc,ry);
  box('#c9a557',1.5,.012,1.5,s*16.2,y+.028,zc,{e:.6});box('#8a2f55',1.3,.014,1.3,s*16.2,y+.03,zc,{e:.5});
  const st={x:mx+s*16.2,y,z:CZ+zc,label:o.name,tab:'beauty',side:s,kind:'beauty',clinic:1};X.clothingStores.push(st);stores.push(st)}
}
function interior(){
 const L=(f,i,c)=>({f,i,c});
 /* Lantai 1 */
 shop(0,-1,-2,6.8,{name:'URBAN WEAR',tab:'top',kind:'clothes',wall:'#d9e2df',floor:'#c8a981',bg:'#14424a',fg:'#f4ecdd',looks:[L(false,['top-hoodie','bot-jogger','sh-sneaker']),L(true,['top-crop','bot-skirt-pleat','sh-lowtop'])]});
 shop(0,-1,7,15.8,{name:'DENIM & CO',tab:'bottom',kind:'clothes',wall:'#d5dbe6',floor:'#b9936a',bg:'#27466e',fg:'#ffffff',looks:[L(false,['top-flanel','bot-straight','sh-boots']),L(true,['top-tee','bot-flare','sh-sneaker'])]});
 shop(0,1,7,15.8,{name:'BEAUTY & KOSMETIK',kind:'beauty',clinic:1,wall:'#f3dbe0',floor:'#efe3d6',bg:'#8a2f55',fg:'#fff0f4',looks:[L(true,['dr-casual','sh-flats']),L(true,['top-blouse','bot-skirt-pencil','sh-heels'])]});
 /* kedai kopi */
 {const y=Y[0];box('#c8a981',7,.015,8.8,16.2,y+.012,2.4);counter(18.7,y,2.4,1,4);box('#3a2a22',.1,1.4,4.2,19.7,y+2.2,2.4);sign('KOPI MYTOWN\nespresso · latte · roti',3.6,1.3,19.6,y+2.3,2.4,-Math.PI/2,{bg:'#3a2a22',fg:'#f4ecdd'});
  for(const z of[-.4,5.2]){table(15,y,z);for(const s of[-1,1]){box('#8a5a3c',.5,.08,.5,15+s*.85,y+.48,z);box('#8a5a3c',.08,.55,.5,15+s*1.08,y+.78,z);box('#5b4634',.08,.46,.08,15+s*.85,y+.23,z);X.registerFreeSeat(mx+15+s*.85,CZ+z,y+.52,s<0?Math.PI/2:-Math.PI/2,'chair',y)}}
  plant(13,y,7);plant(13,y,-2.4)}
 shop(0,1,-11,-2.6,{name:'LIFESTYLE & HOME',kind:'beauty',wall:'#dfe4d3',floor:'#b9936a',bg:'#4d5a3a',fg:'#ffffff'});
 /* Lantai 2 */
 shop(1,-1,-2,6.8,{name:'OUTERWEAR LAB',tab:'outer',kind:'clothes',wall:'#e0d5c6',floor:'#9a7b58',bg:'#4d3a2a',fg:'#f4ecdd',looks:[L(false,['top-tee','out-leather','bot-skinny','sh-chelsea']),L(true,['top-turtle','out-trench','bot-straight','sh-boots'])]});
 shop(1,-1,7,15.8,{name:'DRESS STUDIO',tab:'dress',kind:'clothes',wall:'#f0dfe6',floor:'#d8c6ad',bg:'#7a1f3d',fg:'#fff0f4',looks:[L(true,['dr-cheongsam','sh-heels']),L(true,['dr-shirt','sh-flats'])]});
 shop(1,1,-2,6.8,{name:'SHOE GALLERY',tab:'shoes',kind:'shoes',wall:'#d8d9dd',floor:'#8d8f95',bg:'#1f6fb2',fg:'#ffffff',looks:[L(false,['top-raglan','bot-short','sh-running']),L(true,['top-polo','bot-skirt-mini','sh-hightop'])]});
 shop(1,1,7,15.8,{name:'OPTIK KACAMATA',tab:'glasses',kind:'glasses',wall:'#d4e6ea',floor:'#cfc4b0',bg:'#1f8a8a',fg:'#ffffff',looks:[L(false,['top-polo','bot-chino','gl-aviator','sh-loafer']),L(true,['top-tee-over','bot-legging','gl-cateye','sh-sneaker'])]});
 /* Lantai 3 */
 shop(2,-1,-2,6.8,{name:'FORMAL ATELIER',tab:'formal',kind:'clothes',wall:'#d9d3c8',floor:'#6f5238',bg:'#232a3d',fg:'#e8c87a',looks:[L(false,['dr-suit','sh-oxford']),L(true,['dr-gown','sh-heels'])]});
 shop(2,-1,7,15.8,{name:'AKSESORI & JAM',tab:'acc',kind:'watch',wall:'#e6ddc8',floor:'#b9936a',bg:'#6b5420',fg:'#fff3c9',looks:[L(false,['out-jas','top-kemeja-formal','bot-formal','watch-gold','sh-leather']),L(true,['out-blazer','top-blouse','bot-culotte','watch-silver','sh-flats'])]});
 shop(2,1,-2,6.8,{name:'SPORT CORNER',tab:'shoes',kind:'shoes',wall:'#dbe8d6',floor:'#8d8f95',bg:'#2e7d5b',fg:'#ffffff',looks:[L(false,['top-basket','bot-sport','sh-sport']),L(true,['out-track','bot-track','sh-running'])]});
 /* lounge lantai 3 */
 {const y=Y[2];box('#b7a58a',6.8,.015,8.6,16.2,y+.012,11.4);for(const[z,f]of[[8.6,1],[14.2,-1]])sofa(16,y,z,f,'#2f6a7a');table(16,y,11.4);plant(19,y,8);plant(19,y,15);plant(13,y,15);sign('FOOD & LOUNGE',5,.8,19.6,y+3,11.4,-Math.PI/2,{bg:'#14424a',fg:'#fff'});
  shop(2,1,-11,-2.6,{name:'BUKU & HOBI',kind:'beauty',wall:'#e3d8c3',floor:'#8a6a4a',bg:'#5e4730',fg:'#fff'})}
 shop(1,1,-11,-2.6,{name:'RUMAH & DEKOR',kind:'watch',wall:'#dde1e6',floor:'#b9936a',bg:'#3a4252',fg:'#fff'});
 /* lobi & area umum */
 {const y=Y[0];counter(0,y,-12.6,5,1.1);sign('INFORMASI & KASIR PUSAT',5,.6,0,y+3.3,-15.6,0,{bg:'#14424a',fg:'#ffe7a8'});
  sign('DIREKTORI\nL1 Fashion · Denim · Beauty · Kopi\nL2 Outerwear · Dress · Sepatu · Optik\nL3 Formal · Aksesori · Sport · Lounge',4.4,2,-7.5,y+2.1,-15.6,0);
  mannequin(-1.8,y,-14.2,0,false,['dr-tux','sh-oxford']);mannequin(1.8,y,-14.2,0,true,['dr-cocktail','sh-heels']);
  cyl('#d8cfbd',1.5,1.6,.45,0,y+.22,4.5,{seg:28});cyl('#7fc7de',1.3,1.3,.04,0,y+.47,4.5,{seg:28,e:.5});cyl('#d8cfbd',.18,.26,1.1,0,y+.9,4.5);cyl('#d8cfbd',.55,.2,.18,0,y+1.45,4.5);cyl('#bfe8f5',.04,.18,.7,0,y+1.9,4.5,{op:.6});col(0,4.5,3.1,3.1,y-.1,y+1.6);
  box('#8a2f3f',3.4,.014,6,0,y+.012,12.6,{e:.45});for(const s of[-1,1]){plant(s*2.9,y,14.6);sofa(s*9,y,-6,1,'#7a5a86');sofa(s*9,y,-.2,-1,'#7a5a86');table(s*9,y,-3.1);plant(s*9.8,y,13.5)}}
 for(const f of[1,2]){const y=Y[f];for(const s of[-1,1]){sofa(s*9.7,y,11.5,f===1?-1:1,f===1?'#2f5f7a':'#8a5a3c');plant(s*9.7,y,-11)}}
 for(let f=0;f<3;f++){const y=Y[f];for(const s of[-1,1])sign('LANTAI '+(f+1)+'\n'+['Fashion & Beauty','Outer · Sepatu · Optik','Formal · Aksesori · Lounge'][f],3.4,1,s*9.5,y+3.3,-15.6,0,{bg:'#14424a',fg:'#ffe7a8'});
  sign('⬅ TANGGA    LIFT ➡',4.6,.5,0,y+3.9,-15.6,0,{bg:'#f4ecdd'})}
 /* lapisan dinding dalam + panel dekor */
 box('#f2eadb',39.6,ROOF,.08,0,ROOF/2,-15.74,{e:.42});for(const s of[-1,1])box('#f2eadb',.08,ROOF,31.5,s*19.8,ROOF/2,0,{e:.42});
 for(const s of[-1,1])box('#f2eadb',13.6,ROOF,.08,s*13.1,ROOF/2,15.72,{e:.42});
 for(let x=-15;x<=15;x+=5)box('#c9a557',.12,ROOF,.04,x,ROOF/2,-15.68,{e:.45});
 /* skylight & lampu gantung atrium */
 for(let x=-7;x<=7;x+=2.8)box('#c9ced4',.1,.14,9,x,ROOF+.55,-3.5);for(let z=-8;z<=1;z+=2.25)box('#c9ced4',14,.14,.1,0,ROOF+.55,z);box('#cfefff',14,.04,9,0,ROOF+.6,-3.5,{op:.25,ext:1});
 for(const[x,z,d]of[[0,-4,4],[-1.6,-1.5,5.5],[1.8,-6,6.2],[1.2,-.5,3.2]]){cyl('#8a8f96',.015,.015,d,x,ROOF-d/2,z,{seg:5});cyl('#fff0c0',.34,.44,.3,x,ROOF-d-.14,z,{basic:1});cyl('#c9a557',.47,.47,.05,x,ROOF-d-.02,z)}
 for(const[x,y,z,k]of[[0,4.4,8,.22],[0,9.4,2,.2],[0,14,-4,.18]]){const l=new T.PointLight(0xffe6bd,k,30,1.6);l.position.set(mx+x,y,CZ+z);int.add(l)}
}

/* ---------------------------------------------------------------- eksterior ---------------------------------------------------------------- */
function exterior(){
 const CREAM='#ece2cc',OFF='#f6f2e8',BEIGE='#d8c6a2',GREY='#c9ccd0',METAL='#b9a06a',GLASS='#6fa9bf',H=ROOF+.3;
 E(GREY,41,.3,33,0,.13,0,{cast:false});
 /* dinding samping & belakang */
 for(const s of[-1,1]){E(CREAM,.4,H,32,s*20.05,H/2,0);col(s*20,0,.5,32,0,H+1)}
 E(CREAM,40.4,H,.4,0,H/2,-16.05);col(0,-16,40.5,.5,0,H+1);
 for(let f=0;f<3;f++){const y=Y[f]+2.2;
  for(const s of[-1,1])for(let z=-12;z<=12;z+=4.8){E(GLASS,.08,2.4,3,s*20.28,y,z,{e:.22});E(METAL,.12,2.5,.08,s*20.3,y,z);E(OFF,.14,.14,3.2,s*20.3,y-1.3,z)}
  for(let x=-15;x<=15;x+=5){E(GLASS,3,2.4,.08,x,y,-16.28,{e:.22});E(OFF,3.2,.14,.14,x,y-1.3,-16.3)}}
 for(const s of[-1,1]){for(let z=-16;z<=16;z+=8)E(OFF,.5,H,.5,s*20.3,H/2,z);for(const y of[Y[1]-.2,Y[2]-.2]){E(BEIGE,.3,.3,32.4,s*20.3,y,0)}}
 /* parapet & atap */
 for(const s of[-1,1]){E(OFF,.9,1.1,33,s*20.1,H+.5,0);E(METAL,1,.1,33.1,s*20.1,H+1.1,0)}for(const z of[-16.1,16.1]){E(OFF,41,1.1,.9,0,H+.5,z);E(METAL,41.1,.1,1,0,H+1.1,z)}
 for(const[x,z]of[[-13,-9],[-13,6],[12,8]]){E(GREY,4,1,3,x,ROOF+.6,z);for(const d of[-1,1])cyl('#8a9097',.7,.7,.2,x+d,ROOF+1.2,z,{ext:1})}
 /* fasad depan */
 for(const s of[-1,1]){
  E(CREAM,14,H,.4,s*13,H/2,16.05);col(s*13,16,14,.5,0,H+1);
  E('#a99c86',14.1,1.1,.55,s*13,.55,16.1);
  /* etalase lantai dasar dengan patung */
  for(const k of[0,1]){const x=s*(9.6+k*6.2);E('#f0e7d6',5.2,3.4,.1,x,2.35,16.3,{e:.45});E(BEIGE,5.5,.3,1.25,x,.72,16.75);E(METAL,5.6,.25,1.35,x,4.22,16.75);
   E('#cfeaf2',5.2,3.2,.05,x,2.45,17.32,{op:.14});for(const d of[-2.62,0,2.62])E(METAL,.08,3.4,.1,x+d,2.45,17.32);
   col(x,16.8,5.5,1.3,0,4.3)}
  /* curtain wall lantai 2 & 3 */
  for(const y of[7.5,12.5]){E(GLASS,12.4,3.6,.12,s*13,y,16.3,{e:.3});for(let i=0;i<=8;i++)E(OFF,.12,3.8,.2,s*(6.8+i*1.55),y,16.36);E(METAL,12.6,.14,.24,s*13,y+.5,16.36);E('#a8d8e6',12.4,.8,.04,s*13,y+1.3,16.38,{e:.3})}
  E(BEIGE,13.8,.7,.7,s*13,Y[1]-.1,16.35);E(BEIGE,13.8,.7,.7,s*13,Y[2]-.1,16.35);
  for(const x of[6.3,19.6]){E(OFF,.8,H+1.4,.9,s*x,(H+1.4)/2,16.4);E(METAL,.18,H+1,.1,s*x,(H+1)/2,16.9);E('#fff2c8',.3,.5,.14,s*x,4.6,16.95,{basic:1})}
  for(let i=0;i<5;i++)E(METAL,.16,8.6,.5,s*(8.2+i*2.6),10,16.6)}
 /* portal pintu utama: kaca transparan tinggi */
 E('#cfeaf2',12,H-4,.06,0,4+(H-4)/2,16.15,{op:.2});col(0,16,4.4,.4,4,H+1);
 for(let x=-6;x<=6;x+=2)E(METAL,.12,H-4,.22,x,4+(H-4)/2,16.2);for(const y of[4,7.6,Y[2]-.1,13.4,H])E(METAL,12.2,.16,.24,0,y,16.2);
 for(const s of[-1,1]){E('#cfeaf2',3.8,3.6,.06,s*4.1,2.1,16.15,{op:.24});col(s*4.1,16,3.9,.4,0,4);for(const x of[2.15,4.1,6])E(METAL,.14,3.9,.24,s*x,1.95,16.2)}
 X.addSlidingDoor(mx,CZ+16,4.2,3.6,0x9fd2e6);
 /* kanopi kaca + tiang */
 E(METAL,14,.22,4.6,0,4.35,18.5);E('#bfe6f0',13.4,.06,4.2,0,4.5,18.5,{op:.4});E('#fff2c8',12,.04,.25,0,4.22,20.6,{basic:1});
 for(const s of[-1,1]){cyl(METAL,.16,.18,4.3,s*6.4,2.15,20.4,{ext:1});col(s*6.4,20.4,.4,.4,0,4.4)}
 E(OFF,15,2.7,.35,0,H+1.55,16.35);E(METAL,15.4,.18,.5,0,H+2.98,16.35);E(METAL,15.4,.18,.5,0,H+.15,16.35);
 sign('MYTOWN MALL',14,2.2,0,H+1.55,16.56,0,{ext:1,bg:'#f8f3e6',fg:'#14555f'});
 sign('✦ PINTU UTAMA ✦',5,.6,0,4.85,20.82,0,{ext:1,bg:'#14555f',fg:'#ffe7a8'});
 for(const[t,x,bg]of[['URBAN WEAR',-9.6,'#14424a'],['DENIM & CO',-15.8,'#27466e'],['BEAUTY',9.6,'#8a2f55'],['OPTIK',15.8,'#1f8a8a']])sign(t,4.4,.62,x,4.62,17.45,0,{ext:1,bg,fg:'#ffffff'});
 /* area drop-off, taman, parkir (z lokal = depan mall) */
 E('#7d8189',42,.04,4.6,0,.15,24,{cast:false});E('#e8e2d2',42,.14,.35,0,.19,21.55,{cast:false});for(let x=-18;x<=18;x+=4)E('#f4f4ef',1.8,.02,.14,x,.18,24,{cast:false});
 sign('DROP OFF ⬇',2.6,.55,11,2.4,21.4,0,{ext:1,bg:'#1f6fb2',fg:'#fff'});E(METAL,.12,2.2,.12,11,1.1,21.35);col(11,21.35,.3,.3,0,2.7);
 for(const x of[-8,-6,-4,4,6,8]){cyl('#d8dbe0',.12,.14,.85,x,.55,21.3,{ext:1});cyl('#ffd36a',.13,.13,.08,x,1.0,21.3,{ext:1});col(x,21.3,.3,.3,0,1)}
 for(const s of[-1,1])for(const x of[14,17.5]){E(BEIGE,2.6,.6,1.3,s*x,.42,20);E('#3f8f4a',2.3,.5,1.0,s*x,.95,20);for(let i=-2;i<=2;i++)E(i%2?'#e7675b':'#f0c53a',.22,.18,.22,s*x+i*.45,1.26,20);col(s*x,20,2.6,1.3,0,1.2)}
 E('#5c6068',42,.04,9,0,.14,31,{cast:false});for(let i=-7;i<=7;i++)E('#eeeeea',.12,.02,4.8,i*2.7,.17,32.8,{cast:false});
 for(const[i,c]of[[-6,'#b5483a'],[-4,'#2f5d8a'],[-3,'#e8e2d4'],[2,'#2e7d5b'],[5,'#d8a62a']]){const x=(i+.5)*2.7,z=32.8;
  E(c,1.95,.55,4,x,.66,z);E(c,1.75,.18,2.1,x,1.55,z-.25);E('#8fc4d6',1.72,.5,2.2,x,1.22,z-.25,{e:.2});E('#22262c',1.99,.2,3.2,x,.42,z);
  for(const sx of[-1,1])for(const sz of[-1.3,1.3]){E('#17191d',.28,.66,.7,x+sx*.92,.46,z+sz);E('#c9ced6',.3,.28,.3,x+sx*.93,.46,z+sz)}
  E('#fff4c8',1.5,.14,.05,x,.72,z+2.01,{basic:1});E('#d8342c',1.5,.14,.05,x,.72,z-2.01,{basic:1});col(x,z,2.1,4.2,0,1.6)}
 for(const[x,z]of[[-20,22],[20,22],[-20,35],[20,35]]){E('#8d939b',.2,5.4,.2,x,2.7,z);E('#fff0c0',1,.16,.5,x,5.45,z,{basic:1});col(x,z,.4,.4,0,5.5)}
 for(const s of[-1,1]){E(METAL,.1,6,.1,s*11.5,3,20);E(s<0?'#14555f':'#8a2f55',1.1,2.4,.05,s*(11.5+.6),4.6,20,{e:.3});col(s*11.5,20,.25,.25,0,6)}
}

M.build=function(ctx){X=ctx;T=ctx.THREE;mx=ctx.mx;CZ=ctx.doorZ-HD;ext=new T.Group();int=new T.Group();ctx.S.add(ext,int);
 /* cahaya isi: interior pakai MeshBasic (terang konstan), tetapi karakter/NPC memakai Lambert sehingga gelap saat malam. Lampu ini menyalakan mereka di dalam mall. */
 fill=new T.HemisphereLight(0xfff3dc,0x9a8a74,0);fill.userData.k=0;int.add(fill);
 floors();railings();escalators();stairs();buildLift();interior();exterior();flush();
 if(!keyBound){keyBound=true;addEventListener('keydown',e=>{if(!lift||!lift.inCab)return;const f={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[e.code];if(f===undefined)return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;e.preventDefault();e.stopImmediatePropagation();call(f)},true)}
 M.info={stores,esc,Y,mx,CZ}};
M.inside=(x,z,y)=>!!X&&Math.abs(x-mx)<HW-.3&&Math.abs(z-CZ)<HD-.3&&y<ROOF;
M.sheltered=(x,y,z)=>!!X&&Math.abs(x-mx)<HW+.4&&Math.abs(z-CZ)<HD+.4&&y<ROOF+1;
M.floorOf=y=>y>Y[2]-1?3:y>Y[1]-1?2:1;
M.lift=()=>lift;M.call=call;
/* dipanggil tiap frame; free = pemain berjalan kaki & tidak sedang duduk/naik wahana */
M.tick=function(dt,pl,free,cam){if(!X)return;
 if(fill){const inM=M.sheltered(pl.x,pl.y,pl.z),tg=inM?.95:0;fill.userData.k+=(tg-fill.userData.k)*Math.min(1,dt*6);fill.intensity=fill.userData.k}
 const d=Math.hypot((cam||pl.g.position).x-mx,(cam||pl.g.position).z-CZ),show=d<(far?68:60);far=show;int.visible=show;
 const near=show&&d<40;
 if(free&&!pl.tumble){const lx=pl.x-mx,lz=pl.z-CZ;
  for(const r of esc){if(Math.abs(lx-r.lx)>r.w/2||lz<r.lo||lz>r.hi)continue;const yy=rampY(r,lz);if(pl.y>yy+.3||pl.y<yy-.45)continue;
   const sg=(r.zt>r.zb?1:-1)*r.dir,nz=lz+sg*1.05*dt;pl.z=CZ+nz;if(pl.vy<=0){pl.y=rampY(r,nz);pl.vy=0}pl.g.position.z=pl.z;pl.g.position.y=pl.y;break}}
 if(near)moveSteps(dt);
 liftTick(dt,pl,free)};
})();
