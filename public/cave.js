safe('fog-cave',()=>{
 const cv=P3.findCoast(FOG.cx,FOG.cz+12,-1,0,300);if(!cv)return;const ex=cv.x+30,ez=cv.z,y=hx(ex,ez),g=P3.group(ex,ez,30);
 // ======== util: RNG, merge geometri berwarna (1 draw call per jenis dekorasi), tekstur kanvas ========
 let sd=1337;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*rnd();
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
 const part=(geo,x,y,z,col,rx,ry,rz,sx,sy,sz)=>({geo,x,y,z,col,rx,ry,rz,sx,sy,sz});
 const merge=parts=>{const gs=parts.map(p=>{const gg=p.geo.index?p.geo.toNonIndexed():p.geo.clone();_e.set(p.rx||0,p.ry||0,p.rz||0);_q.setFromEuler(_e);_m.compose(_p.set(p.x||0,p.y||0,p.z||0),_q,_s.set(p.sx==null?1:p.sx,p.sy==null?1:p.sy,p.sz==null?1:p.sz));gg.applyMatrix4(_m);return[gg,new THREE.Color(p.col||'#ffffff')]});
  let n=0;for(const[gg]of gs)n+=gg.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const[gg,c]of gs){const k=gg.attributes.position.count;pos.set(gg.attributes.position.array,o);nor.set(gg.attributes.normal.array,o);for(let i=0;i<k;i++){col[o+i*3]=c.r;col[o+i*3+1]=c.g;col[o+i*3+2]=c.b}o+=k*3;gg.dispose()}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('color',new THREE.BufferAttribute(col,3));return bg};
 const vcMat=new THREE.MeshLambertMaterial({vertexColors:true});
 const sph=(r,w,h)=>new THREE.SphereGeometry(r,w||8,h||6),cylG=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||6),boxG=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 const BONE='#cfc6ad',DKB='#8a8068',RUST='#5b3e2c';
 const cvs=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);return t};
 const skullP=(ox,oy,oz,ry,sc)=>{const c=Math.cos(ry),s=Math.sin(ry),T=(x,yy,z)=>[ox+(x*c+z*s)*sc,oy+yy*sc,oz+(-x*s+z*c)*sc],a=[];
  let t=T(0,0,0);a.push(part(sph(.17,8,6),t[0],t[1],t[2],BONE,0,ry,0,sc,1.05*sc,1.15*sc));
  t=T(0,-.15,.07);a.push(part(boxG(.2,.07,.17),t[0],t[1],t[2],DKB,0,ry,0,sc,sc,sc));
  for(const e of[-1,1]){t=T(e*.07,.02,.15);a.push(part(sph(.045,5,4),t[0],t[1],t[2],'#050505',0,0,0,sc,sc,sc))}
  return a};
 const G={};
 G.skull=merge(skullP(0,0,0,0,1));
 {const sk=[...skullP(0,.1,.95,0,1)];sk.push(part(boxG(.07,.05,.7),0,.05,.38,DKB));
  for(let i=0;i<5;i++)for(const sdd of[-1,1])sk.push(part(boxG(.3,.03,.03),sdd*.14,.06,.62-i*.1,BONE,0,0,sdd*.45));
  sk.push(part(boxG(.32,.05,.16),0,.05,-.05,BONE));
  for(const sdd of[-1,1]){sk.push(part(cylG(.03,.03,.55),sdd*.1,.05,-.4,BONE,Math.PI/2));sk.push(part(cylG(.025,.025,.5),sdd*.12,.05,-.9,BONE,Math.PI/2));sk.push(part(cylG(.025,.025,.45),sdd*.3,.05,.45,BONE,Math.PI/2,0,sdd*.2))}
  G.skel=merge(sk)}
 {const bp=[];for(let i=0;i<16;i++)bp.push(part(cylG(.03,.03,rr(.35,.7)),rr(-.7,.7),rr(.04,.3),rr(-.7,.7),i%3?BONE:DKB,rr(0,3),rr(0,6),rr(0,3)));
  bp.push(...skullP(.1,.2,0,.5,1),...skullP(-.3,.12,.3,2,.9),...skullP(.3,.15,-.3,4,1));G.bones=merge(bp)}
 {const sp=[];[5,4,3,2,1].forEach((n,row)=>{for(let i=0;i<n;i++)sp.push(...skullP((i-(n-1)/2)*.36,.17+row*.26,rr(-.05,.05)-row*.08,rr(-.4,.4),1))});G.skullPile=merge(sp)}
 G.candle=merge([part(cylG(.05,.05,.3,8),0,.15,0,'#e6dcc0'),part(cylG(.09,.1,.03,8),0,.015,0,'#cfc6a8')]);
 {const cg=[];for(let i=0;i<8;i++){const a=i/8*6.283;cg.push(part(cylG(.02,.02,1.5,4),Math.cos(a)*.45,0,Math.sin(a)*.45,RUST))}
  for(const yy of[-.7,-.1,.7])cg.push(part(new THREE.TorusGeometry(.45,.02,4,14),0,yy,0,RUST,Math.PI/2));
  cg.push(part(new THREE.ConeGeometry(.5,.35,8),0,.9,0,'#4d3424'));cg.push(...skullP(0,-.55,0,.4,1),part(cylG(.03,.03,.5),.1,-.7,.1,BONE,0,0,1.2));G.cage=merge(cg)}
 G.corpse=merge([part(cylG(.2,.16,1.0,7),0,0,0,'#6b604b'),part(sph(.14,7,5),0,.62,.05,'#8b7e66'),part(cylG(.06,.05,.8,5),-.26,.1,0,'#6b604b',0,0,.15),part(cylG(.06,.05,.8,5),.26,.1,0,'#6b604b',0,0,-.15),part(cylG(.07,.05,.7,5),-.1,-.8,0,'#5e5442'),part(cylG(.07,.05,.7,5),.1,-.8,0,'#5e5442'),part(cylG(.22,.22,.05,7),0,.15,0,'#3a2d1c'),part(sph(.04,4,3),-.05,.64,.17,'#050505'),part(sph(.04,4,3),.05,.64,.17,'#050505')]);
 G.coffin=merge([part(boxG(.9,.6,2.1),0,.3,0,'#3b2a1c'),part(boxG(.7,.03,1.9),0,.61,0,'#040303'),part(boxG(.95,.07,2.1),.12,.68,.15,'#4b3624',0,.12,.03),part(cylG(.03,.03,.5),-.2,.75,.8,BONE,.9,0,.4)]);
 // batu: ikosahedron kasar (normal datar = tampak retak), perpindahan berbasis hash posisi agar tidak robek
 const lumpGeo=[0,1,2,3].map(v=>{const gg=new THREE.IcosahedronGeometry(1,1),p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i),z=p.getZ(i),h=Math.sin(x*12.9898+yy*78.233+z*37.719+v*3.7)*43758.5453,k=.68+(h-Math.floor(h))*.5;p.setXYZ(i,x*k,yy*k*.92,z*k)}gg.computeVertexNormals();return gg});
 const rockTex=cvs(128,128,(x,w,h)=>{x.fillStyle='#55565e';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=40+rnd()*70|0;x.fillStyle='rgba('+v+','+v+','+(v+6)+',.35)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*5)}x.strokeStyle='rgba(10,10,14,.4)';for(let i=0;i<40;i++){x.beginPath();x.moveTo(rnd()*w,rnd()*h);x.lineTo(rnd()*w,rnd()*h);x.stroke()}});
 rockTex.wrapS=rockTex.wrapT=THREE.RepeatWrapping;
 const coreTex=rockTex.clone();coreTex.repeat.set(10,4);coreTex.wrapS=coreTex.wrapT=THREE.RepeatWrapping;coreTex.needsUpdate=true;
 const rockMat=new THREE.MeshLambertMaterial({map:rockTex,color:0xa4a4b0}),rockMat2=new THREE.MeshLambertMaterial({map:rockTex,color:0x6c6c7a}),coreMat=new THREE.MeshLambertMaterial({map:coreTex,color:0x55555f});
 const boneMat=new THREE.MeshLambertMaterial({color:0xcfc6ad}),chainMat=new THREE.MeshLambertMaterial({color:0x2a2a2a});
 const flameMat=new THREE.MeshBasicMaterial({color:0xffa23a});
 // ======== pintu masuk di permukaan: tengkorak, tulang, peringatan ========
 const rk=mat('#4a4a52');P3.box(g,2.4,5.6,2.4,rk,ex,y,ez-3.2);P3.box(g,2.4,5.6,2.4,rk,ex,y,ez+3.2);P3.box(g,2.6,1.6,9,rk,ex,y+5.6,ez,{col:false});
 const mm=new THREE.Mesh(new THREE.PlaneGeometry(4,5.4),new THREE.MeshBasicMaterial({color:0x020204,side:THREE.DoubleSide}));mm.rotation.y=Math.PI/2;mm.position.set(ex+.4,y+2.7,ez);g.add(mm);
 for(const[dx,dz,h]of[[3.2,-5.5,2.8],[3.2,5.5,2.4],[5.5,-3,2],[5.5,3.5,2.6]]){const sx=ex+dx,sz=ez+dz,sy=hx(sx,sz);P3.cyl(g,.06,.08,h,'#3a2b1d',sx,sy,sz,5,false);const sk=new THREE.Mesh(G.skull,vcMat);sk.position.set(sx,sy+h+.1,sz);sk.scale.setScalar(1.3);sk.rotation.y=Math.PI/2+rr(-.4,.4);g.add(sk)}
 for(const dz of[-2.6,2.6]){const b=new THREE.Mesh(G.bones,vcMat);b.position.set(ex+2.2,hx(ex+2.2,ez+dz),ez+dz);b.scale.setScalar(1.4);b.rotation.y=rr(0,6);g.add(b)}
 P3.sign(g,'JANGAN MASUK\nYANG TURUN TAK KEMBALI',4.4,1.5,ex+3.6,y+2.8,ez-6.8,Math.PI/2,{bg:'#1a0707',fg:'#c23030',font:34});
 FOG.cave={x:ex,z:ez};
 // ======== INTERIOR: gua raksasa 64 x 120 x 14 ========
 const W=64,D=120,Hh=14;
 const R=P3.makeRoom({id:'fogcave',theme:'cave',w:W,d:D,h:Hh});R.title='GUA BERKABUT';R.sub='Udara dingin menusuk. Ada yang berbisik dari kegelapan…';R.exit={x:ex+6,z:ez};
 const X=lx=>R.cx+lx,Z=lz=>R.cz+lz,Y0=R.y0;
 const anim={sway:[],flick:[],wisps:[],eyes:[],mist:[],crystals:[],flames:null};
 const buildInterior=()=>{
  const inst=(geo,m,list)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(geo,m,list.length);list.forEach((a,i)=>{_p.set(X(a[0]),Y0+a[1],Z(a[2]));_e.set(a[5]||0,a[3]||0,a[6]||0);_q.setFromEuler(_e);const s=a[4]==null?1:a[4];if(Array.isArray(s))_s.set(s[0],s[1],s[2]);else _s.set(s,s,s);_m.compose(_p,_q,_s);im.setMatrixAt(i,_m)});im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;R.g.add(im);return im};
  const col=(lx,lz,w,d,top)=>addWallCollider(X(lx),Z(lz),w,d,Y0+(top||Hh+1),Y0);
  const lumps=[[],[],[],[],[],[],[],[]];
  const lump=(lx,ly,lz,sx,sy,sz)=>lumps[(rnd()*4|0)*2+(rnd()<.5?0:1)].push([lx,ly,lz,rnd()*6.28,[sx,sy,sz]]);
  // --- dinding luar: tonjolan batu agar tidak tampak kotak ---
  for(let ry=.8;ry<Hh+1.5;ry+=3.4)for(let t=-W/2;t<=W/2;t+=3.4){
   lump(t+rr(-.6,.6),ry+rr(-.5,.5),-D/2-1.1+rr(0,.5),rr(1.5,2.3),rr(1.6,2.4),rr(1.4,1.9));
   if(!(Math.abs(t)<4.5&&ry<5))lump(t+rr(-.6,.6),ry+rr(-.5,.5),D/2+1.1-rr(0,.5),rr(1.5,2.3),rr(1.6,2.4),rr(1.4,1.9))}
  for(let ry=.8;ry<Hh+1.5;ry+=3.4)for(let t=-D/2;t<=D/2;t+=3.4){lump(-W/2-1.1+rr(0,.5),ry+rr(-.5,.5),t+rr(-.6,.6),rr(1.4,1.9),rr(1.6,2.4),rr(1.5,2.3));lump(W/2+1.1-rr(0,.5),ry+rr(-.5,.5),t+rr(-.6,.6),rr(1.4,1.9),rr(1.6,2.4),rr(1.5,2.3))}
  // --- massa batu internal (kolisi + inti bertekstur + tonjolan) ---
  const mass=(x0,z0,x1,z1)=>{const w=x1-x0,d=z1-z0,cxm=(x0+x1)/2,czm=(z0+z1)/2,H=Hh+.5;
   const core=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),coreMat);core.position.set(X(cxm),Y0+H/2,Z(czm));R.g.add(core);
   const a0=x0>-W/2+.1?1.1:0,a1=x1<W/2-.1?1.1:0,b0=z0>-D/2+.1?1.1:0,b1=z1<D/2-.1?1.1:0;
   col((x0-a0+x1+a1)/2,(z0-b0+z1+b1)/2,w+a0+a1,d+b0+b1);
   for(let ry=.8;ry<Hh+1;ry+=3.2){
    if(a0)for(let t=z0;t<=z1;t+=3)lump(x0+.6,ry+rr(-.4,.4),t+rr(-.5,.5),rr(1.5,1.75),rr(1.6,2.4),rr(1.4,1.9));
    if(a1)for(let t=z0;t<=z1;t+=3)lump(x1-.6,ry+rr(-.4,.4),t+rr(-.5,.5),rr(1.5,1.75),rr(1.6,2.4),rr(1.4,1.9));
    if(b0)for(let t=x0;t<=x1;t+=3)lump(t+rr(-.5,.5),ry+rr(-.4,.4),z0+.6,rr(1.4,1.9),rr(1.6,2.4),rr(1.5,1.75));
    if(b1)for(let t=x0;t<=x1;t+=3)lump(t+rr(-.5,.5),ry+rr(-.4,.4),z1-.6,rr(1.4,1.9),rr(1.6,2.4),rr(1.5,1.75))}};
  mass(-32,42,-5,60);mass(5,42,32,60);          // lorong masuk (lebar 10)
  mass(-32,-10,-8,8);mass(8,-10,32,8);          // lorong sempit penghubung
  mass(-32,-46,-27,-38);mass(27,-30,32,-22);mass(-32,-22,-28,-16); // tonjolan dinding aula 2
  // batu besar di tengah lorong penghubung
  col(0,-1,4.4,4.4);for(let i=0;i<14;i++){const a=rnd()*6.28,r=rnd()*1.6;lump(Math.cos(a)*r,rr(.5,5),-1+Math.sin(a)*r,rr(1.2,2),rr(1.2,2.6),rr(1.2,2))}
  // --- stalaktit & stalagmit ---
  const stalG=new THREE.ConeGeometry(1,1,7,1),stH=[],stF=[];
  for(let i=0;i<190;i++){const lx=rr(-W/2+1,W/2-1),lz=rr(-D/2+1,D/2-1),len=rr(1.2,6.5),r=rr(.25,.8);stH.push([lx,Hh-len/2,lz,0,[r,len,r],Math.PI])}
  for(let i=0;i<70;i++){const lx=rr(-W/2+1,W/2-1),lz=rr(-D/2+1,D/2-1);if(Math.abs(lx)<4&&lz>8)continue;const len=rr(.6,2.4),r=rr(.2,.55);stF.push([lx,len/2,lz,0,[r,len,r]])}
  inst(stalG,rockMat2,stH);inst(stalG,rockMat,stF);
  // pilar stalagmit besar (kolisi) — sebagian bersambung ke langit-langit seperti kolom
  const pillar=(lx,lz,r,column)=>{const h=column?Hh*.5:rr(3,6);stF.length=0;inst(stalG,rockMat,[[lx,h/2,lz,0,[r,h,r]]]);if(column)inst(stalG,rockMat2,[[lx,Hh-Hh*.28,lz,0,[r*.8,Hh*.56,r*.8],Math.PI]]);col(lx,lz,r*1.5,r*1.5,column?Hh:h)};
  [[-12,32,1.7,1],[13,30,1.5,0],[-19,20,1.6,1],[19,15,1.5,0],[-9,13,1.3,0],[11,13,1.4,1],[-14,-16,1.7,1],[15,-18,1.6,0],[-22,-30,1.5,1],[22,-36,1.6,0],[-20,-48,1.5,0],[21,-50,1.6,1]].forEach(a=>pillar(a[0],a[1],a[2],a[3]));
  // --- kerikil ---
  for(let i=0;i<110;i++){const lx=rr(-W/2+2,W/2-2),lz=rr(-D/2+2,D/2-2);const s=rr(.18,.5);lump(lx,s*.4,lz,s,s*.7,s)}
  // --- flush batu ---
  for(let i=0;i<8;i++)inst(lumpGeo[i>>1],i&1?rockMat2:rockMat,lumps[i]);
  // --- decal lantai: darah, kolam, genangan ---
  let dz=0;const decal=(lx,lz,r,c,op,sx,sz)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,22),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;m.rotation.z=rnd()*6;m.scale.set(r*(sx||1),r*(sz||1),1);m.position.set(X(lx),Y0+.03+(dz+=.002),Z(lz));R.g.add(m);return m};
  decal(-16,26,6,'#2a0505',.92,1,.8);decal(-16,26,4,'#4a0a0a',.8,1,.9);decal(0,-47,4.5,'#3a0606',.9,1.4,.7);decal(0,-34,9.5,'#240404',.55);
  for(const[lx,lz,r]of[[1,41,1.4],[-1,35,1],[2,30,.8],[0,16,1.1],[-2,3,.9],[3,-14,1.2],[-3,-24,1],[7,-44,1.6],[-8,-43,1.3],[-24,12,1.4],[24,24,1.2]])decal(lx,lz,r,'#3a0707',.85,1,rr(.6,1.3));
  for(const[lx,lz,r]of[[14,36,3],[-26,-6,3.4],[20,-10,2.4],[-6,-52,2.2],[26,48,2]])decal(lx,lz,r,'#0b2230',.7,1,.8);
  // --- lingkaran ritual (pentagram) ---
  const pent=cvs(512,512,(x)=>{x.translate(256,256);x.strokeStyle='#c01010';x.lineWidth=6;x.shadowColor='#ff2020';x.shadowBlur=14;x.beginPath();x.arc(0,0,240,0,6.283);x.stroke();x.lineWidth=3;x.beginPath();x.arc(0,0,214,0,6.283);x.stroke();x.lineWidth=6;x.beginPath();for(let i=0;i<=5;i++){const a=-Math.PI/2+i*4*Math.PI/5;x[i?'lineTo':'moveTo'](Math.cos(a)*214,Math.sin(a)*214)}x.stroke();x.font='bold 22px serif';x.fillStyle='#c01010';x.textAlign='center';const rn='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){x.save();x.rotate(i/24*6.283);x.translate(0,-227);x.fillText(rn[i],0,6);x.restore()}});
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({map:pent,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));pm.rotation.x=-Math.PI/2;pm.position.set(X(0),Y0+.06,Z(-34));R.g.add(pm);anim.pent=pm;
  // batu berdiri mengelilingi lingkaran
  const stones=[];for(let i=0;i<6;i++){const a=i/6*6.283+.3,lx=Math.cos(a)*13,lz=-34+Math.sin(a)*13;P3.box(R.g,1.4,4.2,.9,'#55555e',X(lx),Y0,Z(lz),{ry:-a+Math.PI/2});const rn=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.6),new THREE.MeshBasicMaterial({color:0x7fd8ff,transparent:true,opacity:.75}));rn.position.set(X(lx-Math.cos(a)*.5),Y0+2.4,Z(lz-Math.sin(a)*.5));rn.rotation.y=-a-Math.PI/2;R.g.add(rn);anim.crystals.push(rn)}
  // --- altar ---
  P3.box(R.g,18,.5,9,'#34343c',X(0),Y0,Z(-51));P3.box(R.g,12,1,6.2,'#3e3e46',X(0),Y0+.5,Z(-51.5));
  P3.box(R.g,4.2,1.1,1.7,'#2c2c33',X(0),Y0+1.5,Z(-52));P3.box(R.g,4.3,.12,1.8,'#5a0a0a',X(0),Y0+2.6,Z(-52),{col:false});
  {const sp=new THREE.Mesh(G.skullPile,vcMat);sp.position.set(X(0),Y0+1.5,Z(-56));sp.scale.setScalar(2.6);R.g.add(sp);col(0,-56,6,3,5);
   const sk=new THREE.Mesh(G.skull,vcMat);sk.position.set(X(.8),Y0+2.9,Z(-52));sk.scale.setScalar(1.2);R.g.add(sk)}
  // --- mata raksasa di dinding utara ---
  const eyeT=cvs(512,256,(x,w,h)=>{const gr=x.createRadialGradient(256,128,10,256,128,250);gr.addColorStop(0,'rgba(255,60,20,.55)');gr.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,w,h);x.beginPath();x.moveTo(24,128);x.quadraticCurveTo(256,-34,488,128);x.quadraticCurveTo(256,290,24,128);x.fillStyle='#1a0303';x.fill();x.lineWidth=9;x.strokeStyle='#ff3510';x.shadowColor='#ff2000';x.shadowBlur=22;x.stroke();x.shadowBlur=0;const ir=x.createRadialGradient(256,128,8,256,128,74);ir.addColorStop(0,'#fff2a0');ir.addColorStop(.5,'#ff9a10');ir.addColorStop(1,'#b00a0a');x.fillStyle=ir;x.beginPath();x.arc(256,128,74,0,6.283);x.fill();x.fillStyle='#000';x.beginPath();x.ellipse(256,128,13,66,0,0,6.283);x.fill();x.strokeStyle='rgba(120,0,0,.7)';x.lineWidth=2;for(let i=0;i<14;i++){const a=i/14*6.283;x.beginPath();x.moveTo(256+Math.cos(a)*76,128+Math.sin(a)*76);x.lineTo(256+Math.cos(a)*112,128+Math.sin(a)*70);x.stroke()}});
  const eye=new THREE.Mesh(new THREE.PlaneGeometry(15,7.5),new THREE.MeshBasicMaterial({map:eyeT,transparent:true,depthWrite:false}));eye.position.set(X(0),Y0+8.3,Z(-58.5));R.g.add(eye);anim.eye=eye;
  // --- peta ukir (petunjuk portal — dipertahankan) ---
  P3.box(R.g,5,1.1,2.4,'#3e3f48',X(-14),Y0,Z(-56.6));
  P3.sign(R.g,'PETA UKIR\nPortal: barat laut pulau,\ndi balik lingkar batu',6,2.4,X(-14),Y0+3.6,Z(-58.7),0,{bg:'#14161c',fg:'#8fd0ff',font:36});
  // --- tulang, tengkorak, rangka ---
  inst(G.bones,vcMat,[[16,0,24,.5,1.5],[-22,0,-20,1.2,1.6],[24,0,-12,2,1.3],[-26,0,-44,3,1.5],[-8,0,36,4,1.2],[6,0,-4,1,1],[-3,0,52,2,1],[26,0,6,.4,1.3]]);
  col(16,24,2,2,.8);col(-22,-20,2,2,.8);
  inst(G.skel,vcMat,[[-3,.02,28,.5],[4,.02,38,2],[-20,.02,10,1],[22,.02,28,-1],[-6,.02,-14,.3],[8,.02,-26,2.5],[-16,.02,-36,1.2],[18,.02,-44,.6],[3,.02,50,1.1],[-2,.02,-6,0],[-26,.02,24,2.2],[12,.02,-8,3.5]]);
  // iga raksasa melengkung di atas jalur aula 1
  inst(new THREE.TorusGeometry(4.3,.3,6,14,Math.PI),boneMat,[36,32,28,24,20].map((z,i)=>[0,0,z,0,[1,1+.05*i,1]]));
  {const vb=[];for(let z=19;z<=37;z+=.9)vb.push([0,4.6+Math.sin(z)*.05,z,0,[.28,.22,.5]]);inst(new THREE.SphereGeometry(1,6,5),boneMat,vb)}
  // --- lilin ---
  const cand=[];for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;cand.push([Math.cos(a)*8.6,0,-34+Math.sin(a)*8.6])}
  for(let k=-3;k<=3;k++)cand.push([k*1.7,0,-46.2]);[[-1.4,2.6,-52],[1.6,2.6,-52.4],[-3,.5,-56],[3,.5,-56]].forEach(a=>cand.push([a[0],a[1],a[2]]));
  [[-3,0,26],[5,0,36],[-18,0,-18],[20,0,-30],[-2,0,2],[2,0,-2]].forEach(a=>cand.push(a));
  inst(G.candle,vcMat,cand.map(c=>[c[0],c[1],c[2],0,rr(.8,1.2)]));
  anim.flames=inst(new THREE.ConeGeometry(.04,.14,5),flameMat,cand.map(c=>[c[0],c[1]+.37,c[2],0,1]));
  // --- peti mati ---
  const cof=[[25.5,0,-14,0],[25.5,0,-20,.1],[-25.5,0,-38,0],[25.5,0,-46,-.1],[-24.5,0,-12,.15],[24,0,34,.2]];inst(G.coffin,vcMat,cof);cof.forEach(c=>col(c[0],c[2],1.2,2.4,.8));
  // --- kandang & mayat tergantung (berayun) ---
  const hang=(geo,lx,lz,len,off,fq)=>{const pv=new THREE.Group();pv.position.set(X(lx),Y0+Hh,Z(lz));const m=new THREE.Mesh(geo,vcMat);m.position.y=-len-off;pv.add(m);const ch=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1,4),chainMat);ch.scale.y=len;ch.position.y=-len/2;pv.add(ch);R.g.add(pv);anim.sway.push({g:pv,f:fq||rr(.6,1.2),p:rr(0,6)})};
  [[-9,34],[9,22],[-18,-20],[18,-26],[-12,-44],[12,-44],[0,-18]].forEach(a=>hang(G.cage,a[0],a[1],Hh-5.2+rr(-1,1),.75,0));
  for(let i=0;i<9;i++){const a=i*.7+.4,lx=15*Math.cos(a),lz=-34+15*Math.sin(a);hang(G.corpse,lx,lz,Hh-4.6+rr(-1.2,1.2),.5,0)}
  [[-10,44],[10,38],[-6,6],[6,6]].forEach(a=>hang(G.corpse,a[0],a[1],Hh-5,.5,0));
  // --- jaring laba-laba ---
  const webT=cvs(256,256,(x)=>{x.strokeStyle='rgba(235,235,235,.55)';x.lineWidth=1.2;x.translate(0,0);for(let i=0;i<9;i++){const a=i/8*Math.PI/2;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*256,Math.sin(a)*256);x.stroke()}for(let r=24;r<260;r+=30){x.beginPath();for(let i=0;i<=8;i++){const a=i/8*Math.PI/2,rr2=r*(i%2?.9:1);x[i?'lineTo':'moveTo'](Math.cos(a)*rr2,Math.sin(a)*rr2)}x.stroke()}});
  const webM=new THREE.MeshBasicMaterial({map:webT,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  [[-31,50,1],[31,50,3],[-31,22,1],[31,6,3],[-31,-24,1],[31,-8,3],[-31,-56,1],[31,-56,3],[-6,-59,2],[6,-59,0]].forEach(a=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(5,5),webM);w.position.set(X(a[0]),Y0+Hh-2.5,Z(a[1]));w.rotation.set(rr(-.4,.4),a[2]*Math.PI/2+rr(-.3,.3),0);R.g.add(w)});
  // --- spanduk compang-camping ---
  const banT=cvs(128,256,(x,w,h)=>{x.fillStyle='#3a0808';x.fillRect(0,0,w,h);x.strokeStyle='#120202';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);x.strokeStyle='#c9a24a';x.lineWidth=5;x.beginPath();x.arc(64,100,32,0,6.283);x.moveTo(64,60);x.lineTo(64,150);x.moveTo(40,110);x.lineTo(88,110);x.stroke();x.fillStyle='#120202';for(let i=0;i<5;i++)x.fillRect(i*26,h-18+(i%2)*10,18,30)});
  const banM=new THREE.MeshBasicMaterial({map:banT,side:THREE.DoubleSide});
  [[-31,-30],[-31,-14],[31,-34],[31,-10],[-31,34],[31,26]].forEach(a=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(1.8,3.6),banM);b.position.set(X(a[0]+(a[0]<0?1.2:-1.2)),Y0+7,Z(a[1]));b.rotation.y=a[0]<0?Math.PI/2:-Math.PI/2;R.g.add(b)});
  // --- darah menetes di dinding ---
  const drip=[];for(let i=0;i<26;i++){const side=i%2?1:-1,len=rr(1,3.4);drip.push([side*(W/2-.15),rr(2.5,8)-len/2+len/2,rr(-55,55),0,[.18,len,1],0])}
  {const dm=new THREE.MeshBasicMaterial({color:0x3a0606,side:THREE.DoubleSide});const pg=new THREE.PlaneGeometry(1,1);const im=inst(pg,dm,drip.map(a=>[a[0],a[1],a[2],Math.PI/2,a[4]]))}
  // --- kristal berpendar (biru / ungu) ---
  const crM=[new THREE.MeshBasicMaterial({color:0x62a6ff}),new THREE.MeshBasicMaterial({color:0xa07bff})];
  for(let i=0;i<22;i++){const side=i%2?1:-1,lx=side*rr(26,30.5),lz=rr(-56,56);if(Math.abs(lz-(-1))<1&&Math.abs(lx)<3)continue;const c=new THREE.Mesh(new THREE.ConeGeometry(rr(.3,.6),rr(1.6,3.4),5),crM[i%3?0:1]);c.position.set(X(lx),Y0+.9+rnd(),Z(lz));c.rotation.z=(rnd()-.5)*.6;R.g.add(c);anim.crystals.push(c)}
  // --- kabut tanah ---
  const mistT=cvs(128,128,(x,w,h)=>{const gr=x.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(200,215,235,.55)');gr.addColorStop(1,'rgba(200,215,235,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});
  for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(34,34),new THREE.MeshBasicMaterial({map:mistT,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(X(rr(-16,16)),Y0+.35+i*.14,Z(-52+i*13));R.g.add(m);anim.mist.push({m,b:m.position.clone(),p:rr(0,6)})}
  // --- arwah (wisp) & mata merah di kegelapan ---
  const wispM=new THREE.MeshBasicMaterial({color:0x7fffe0,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
  for(let i=0;i<7;i++){const w=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),wispM);R.g.add(w);anim.wisps.push({m:w,cx:rr(-18,18),cz:rr(-52,40),r:rr(2,6),f:rr(.2,.5),p:rr(0,6),h:rr(1.5,4.5)})}
  const eyeM=new THREE.MeshBasicMaterial({color:0xff1a1a});
  for(let i=0;i<12;i++){const gp=new THREE.Group(),side=i%2?1:-1;for(const e of[-1,1]){const s=new THREE.Mesh(new THREE.SphereGeometry(.07,6,5),eyeM);s.position.x=e*.17;gp.add(s)}gp.position.set(X(side*(W/2-1.9)),Y0+rr(1.2,4),Z(rr(-56,50)));gp.rotation.y=side>0?-Math.PI/2:Math.PI/2;gp.visible=false;R.g.add(gp);anim.eyes.push({g:gp,t:rr(1,6)})}
  // --- lampu ---
  const L=(lx,ly,lz,c,it,dist)=>{const l=new THREE.PointLight(c,it,dist);l.position.set(X(lx),Y0+ly,Z(lz));R.g.add(l);R.lights.push(l);anim.flick.push({l,b:it});return l};
  L(0,4,44,0x5a8cff,1.0,34);L(0,5,22,0x6677ff,1.0,40);L(0,3,-1,0xff8a3a,.9,28);L(0,3.2,-46,0xff7a2a,1.7,38);L(0,2,-34,0xff2a2a,1.4,32);L(-20,4,-26,0x7a5cff,.9,30);
  // --- catatan berdarah ---
  P3.note(X(0),Z(46),'Coretan di Dinding','Dicakar dengan kuku: "Yang turun mencari gerbang tak pernah naik lagi. Jangan menoleh bila kamu mendengar namamu dipanggil."',{r:3.2,y:Y0});
  P3.note(X(-16),Z(26),'Catatan Penjelajah','Hari ke-9. Air kolam itu merah dan hangat. Aku mendengar langkah di belakangku, tapi setiap kali menoleh tidak ada siapa-siapa…',{r:5,y:Y0});
  P3.note(X(0),Z(-40),'Lingkaran Tumbal','Lima lilin, lima nama. Yang keenam sedang dipanggil. Mata di dinding itu tidak pernah benar-benar tertutup.',{r:4,y:Y0});
 };
 try{buildInterior()}catch(e){console.error('[P3] fogcave build',e)}
 // ======== animasi & kejutan (hanya saat di dalam gua) ========
 const ST={in:false,z:[0,0,0,0],drip:3,dr:12};
 P3.post.push((dt,now)=>{
  if(P3.inRoom!=='fogcave'){ST.in=false;return}
  if(!ST.in){ST.in=true;ST.z=[0,0,0,0];ST.drip=2;ST.dr=10;pl.ang=Math.PI;yaw=Math.PI}
  const lz=pl.z-R.cz,t=now*.001;
  for(const s of anim.sway){s.g.rotation.z=Math.sin(t*s.f+s.p)*.05;s.g.rotation.x=Math.cos(t*s.f*.8+s.p)*.04}
  for(const f of anim.flick){f.l.intensity=f.b*(.82+.18*Math.sin(t*(7+f.b*3))+(Math.random()-.5)*.14)}
  if(anim.flames)flameMat.color.setHex(Math.random()<.5?0xffa23a:0xffc15a);
  if(anim.pent)anim.pent.material.opacity=.75+.25*Math.sin(t*2);
  if(anim.eye)anim.eye.material.opacity=.8+.2*Math.sin(t*1.3);
  for(const c of anim.crystals){c.scale.y=1+.05*Math.sin(t*2+c.position.x)}
  for(const w of anim.wisps){const a=t*w.f+w.p;w.m.position.set(R.cx+w.cx+Math.cos(a)*w.r,R.y0+w.h+Math.sin(a*1.7)*.6,R.cz+w.cz+Math.sin(a)*w.r)}
  for(const m of anim.mist){m.m.position.x=m.b.x+Math.sin(t*.12+m.p)*3;m.m.position.z=m.b.z+Math.cos(t*.1+m.p)*3}
  for(const e of anim.eyes){e.t-=dt;if(e.t<=0){e.g.visible=!e.g.visible&&Math.hypot(e.g.position.x-pl.x,e.g.position.z-pl.z)<26;e.t=e.g.visible?rr(.25,.7):rr(2,8)}}
  ST.drip-=dt;if(ST.drip<=0){ST.drip=rr(2.5,7);try{beep(1300+Math.random()*700,.04,'sine',.02);setTimeout(()=>beep(900+Math.random()*300,.05,'sine',.012),90)}catch(e){}}
  ST.dr-=dt;if(ST.dr<=0){ST.dr=rr(14,26);try{beep(52+Math.random()*12,1.4,'sine',.03)}catch(e){}}
  if(!ST.z[0]&&lz<32){ST.z[0]=1;P3.say('TULANG BERSERAKAN','Sesuatu pernah mati di sini… dan banyak.',3000);try{beep(70,.7,'sawtooth',.03)}catch(e){}}
  if(!ST.z[1]&&lz<6){ST.z[1]=1;P3.say('BISIKAN','"…pergi… sebelum dia bangun…"',3200);try{beep(95,.9,'sawtooth',.035)}catch(e){}}
  if(!ST.z[2]&&lz<-24){ST.z[2]=1;P3.say('LILIN MENYALA SENDIRI','Lingkaran di lantai berdenyut merah.',3200);try{beep(60,1.1,'sine',.04)}catch(e){}}
  if(!ST.z[3]&&lz<-44){ST.z[3]=1;P3.say('MATA ITU MENATAPMU','Tidak ada jalan lain — petanya ada di dinding itu.',3600);try{beep(48,1.6,'sawtooth',.045)}catch(e){}}
 });
 // ======== pintu masuk gua (didaftarkan terakhir; tetap bekerja walau dekorasi gagal) ========
 P3.spot({id:'fogcave-in',x:ex+3,z:ez,r:4,label:'Masuk gua',fn:()=>P3.enter('fogcave',{x:ex+6,z:ez,ang:Math.PI/2})});
 P3.defPOI({id:'fogcave',n:'Gua Berkabut',e:'🕳️',x:ex,z:ez,r:16,secret:true,msg:'Mulut gua menganga… ada ukiran peta di dalam'});
});
