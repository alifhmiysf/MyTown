/* MyTown — WATER: air danau realistis tanpa render-target (Three.js r128). Hanya visual: renang, tabrakan, dan dunia tidak berubah.
   Pasang SETELAH semua script game, sebelum </body>:  <script src="mytown-water.js"></script>
   Cara kerja: material 3 danau (Danau Utara, Danau Alpine, danau taman) DITUKAR dengan satu jenis shader; material asli disimpan.
   - Kedalaman dipanggang sekali ke tekstur 128x128 dari tinggi tanah (tepi toska, tengah biru gelap, busa di garis air).
   - Riak dihitung di shader; warna pantulan mengikuti S.fog.color (diatur game + realism); kilau memanjang ke piringan matahari.
   - Danau Alpine dinaikkan 0,5 m (visual) karena aslinya tertutup plane laut Alpine.
   Tier: 0/1 penuh, 2 sederhana (juga saat di dalam rumah), 3 mati (material asli).
   Mati: ?water=0 (tersimpan), nyala: ?water=1. Konsol: MT_WATER.state() · MT_WATER.enable(false) */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_WATER)return;
var on=true;
try{var q=location.search;if(/[?&]water=0\b/.test(q))localStorage.setItem('myTownWater','0');else if(/[?&]water=1\b/.test(q))localStorage.removeItem('myTownWater');on=localStorage.getItem('myTownWater')!=='0'}catch(e){}

var VS='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
var FS=[
'uniform sampler2D uD;uniform vec4 uBox;uniform float uT,uHi,uDay,uNear,uFar;uniform vec3 uFog,uSun,uA,uB;uniform float uBank;varying vec3 vW;',
'float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}',
'void main(){',
' vec2 p=vW.xz;float d=texture2D(uD,(p-uBox.xy)/uBox.zw).r;if(d<.004)discard;',
' vec3 tv=cameraPosition-vW;float dist=length(tv);vec3 V=tv/dist;float fade=1.-smoothstep(60.,320.,dist);',
' vec2 g=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*.55+uT*1.1)*.035+vec2(-.5,.87)*cos(dot(p,vec2(-.5,.87))*.93+uT*1.5)*.028;',
' if(uHi>.5){float n=vn(p*.8+vec2(uT*.35,uT*.2));g+=vec2(n-vn(p*.8+vec2(.6,0.)+vec2(uT*.35,uT*.2)),n-vn(p*.8+vec2(0.,.6)+vec2(uT*.35,uT*.2)))*.09;}',
' vec3 N=normalize(vec3(-g.x*fade,1.,-g.y*fade));',
' vec3 col=mix(uA,uB,smoothstep(.05,.85,d))*(.25+.75*uDay);',
' vec3 R=reflect(-V,N);R.y=abs(R.y);',
' vec3 sky=mix(uFog,uFog*vec3(.6,.73,.98),smoothstep(0.,.55,R.y));',
' float fr=.04+.7*pow(1.-clamp(dot(N,V),0.,1.),4.);col=mix(col,sky,fr);',
' float bk=uBank*(1.-smoothstep(.1,.75,d+(vn(p*.7+g*30.)-.5)*.5));col=mix(col,vec3(.05,.17,.08)*(.25+.75*uDay),bk*.6);',
// piringan matahari lebih rendah dari puncak: ketinggian arahnya dibatasi agar kilau tetap wajar
' vec3 L=normalize(uSun-cameraPosition);L.y=clamp(L.y,.12,.7);L=normalize(L);',
' float az=max(dot(normalize(R.xz+1e-5),normalize(L.xz+1e-5)),0.),el=(R.y-L.y)*2.6;',
' float gl=pow(az,260.)*exp(-el*el);if(uHi>.5)gl*=.35+1.3*smoothstep(.45,.85,vn(p*2.6+vec2(uT*.9,-uT*.7)));',
' col+=vec3(1.,.93,.74)*gl*uDay;',
' float foam=(1.-smoothstep(.02,.1+.04*sin(uT*1.4+p.x*.3+p.y*.23),d))*smoothstep(.25,.75,vn(p*1.6+vec2(uT*.25,-uT*.2))+.2);',
' col=mix(col,vec3(.93,.97,1.)*(.3+.7*uDay),foam*.85);',
' float al=max(mix(.55,.95,smoothstep(0.,.5,d)),foam*.9)*smoothstep(.004,.03,d);',
' float f=clamp((dist-uNear)/(uFar-uNear),0.,1.);gl_FragColor=vec4(mix(col,uFog,f),mix(al,1.,f));}'].join('\n');

var lakes=[],ready=false,tries=0,sun=null,applied=false,sunPos=new T.Vector3(564,230,84);

function bake(c,y,rx,rz,deep,useGround){ // tekstur: 0 = darat, 1 = dalam
 var N=128,data=new Uint8Array(N*N);
 for(var j=0;j<N;j++)for(var i=0;i<N;i++){
  var u=(i+.5)/N*2-1,v=(j+.5)/N*2-1,r=Math.sqrt(u*u+v*v),x=c.x+u*rx,z=c.z+v*rz;
  var k=Math.min(1,Math.max(0,(1-r)/.45)),h=useGround&&window.__P3H?window.__P3H(x,z):NaN;
  if(isFinite(h))k=Math.min(Math.min(1,Math.max(0,(y-h)/deep)),r<1?Math.min(1,(1-r)*8):0);
  data[j*N+i]=Math.round(k*255)}
 var t=new T.DataTexture(data,N,N,T.LuminanceFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}

function add(name,mesh,rx,rz,deep,lift,useGround,a,b,bank){
 var p=new T.Vector3();mesh.updateMatrixWorld(true);mesh.getWorldPosition(p);
 var mat=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  uniforms:{uD:{value:bake(p,p.y+lift,rx,rz,deep,useGround)},uBox:{value:new T.Vector4(p.x-rx,p.z-rz,2*rx,2*rz)},uT:{value:0},uHi:{value:1},uDay:{value:1},uNear:{value:130},uFar:{value:560},uFog:{value:new T.Color(0x8ec5f0)},uSun:{value:sunPos},uA:{value:new T.Vector3().fromArray(a||[.22,.74,.72])},uB:{value:new T.Vector3().fromArray(b||[.03,.19,.34])},uBank:{value:bank||0}}});
 lakes.push({name:name,mesh:mesh,mat:mat,old:mesh.material,y:mesh.position.y,lift:lift,order:mesh.renderOrder})}

/* tepi alami danau taman: pasir basah tak beraturan, kerikil, gelagah, teratai (semua instancing, tanpa collider) */
var deco=[],torus=null;
function decorate(lake){
 var cx=lake.position.x,cz=lake.position.z,RX=17,RZ=13.94,seed=77,o=new T.Object3D();
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function lam(c){return new T.MeshLambertMaterial({color:c,side:T.DoubleSide})}
 function put(geo,mat,n,fn){var m=new T.InstancedMesh(geo,mat,n);for(var i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(i);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
  m.userData.n=n;m.frustumCulled=false;m.visible=false;S.add(m);deco.push(m)}
 function at(a,k,y){o.position.set(cx+Math.cos(a)*RX*k,y,cz+Math.sin(a)*RZ*k)}
 var rg=new T.RingGeometry(.93,1.1,72,2),p=rg.attributes.position,col=[],wet=new T.Color(0x5d5138),dry=new T.Color(0xa8966c),c=new T.Color();
 for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),r=Math.sqrt(x*x+y*y),a=Math.atan2(y,x),t=Math.min(1,(r-.93)/.17),w=1+(.025*Math.sin(a*7)+.018*Math.sin(a*17+2))*(t>.2?1:.4);
  p.setXYZ(i,x*w*RX,0,-y*w*RZ);c.copy(wet).lerp(dry,t);col.push(c.r,c.g,c.b)}
 rg.setAttribute('color',new T.Float32BufferAttribute(col,3));rg.computeVertexNormals();
 var ring=new T.Mesh(rg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));ring.position.set(cx,.2,cz);ring.receiveShadow=true;ring.visible=false;S.add(ring);deco.push(ring);
 put(new T.DodecahedronGeometry(1,0),lam(0x7d7f74),170,function(){var s=.1+Math.pow(rnd(),3)*.55;at(rnd()*6.283,.95+rnd()*.13,.2);o.rotation.set(rnd()*3,rnd()*3,0);o.scale.set(s,s*.55,s*.8)});
 var clumps=[];while(clumps.length<14){var a=rnd()*6.283-3.1416;if(Math.abs(a+2)>.55)clumps.push(a)} // sisi masuk sungai dikosongkan
 var blade=new T.ConeGeometry(.07,1,4);blade.translate(0,.5,0);
 put(blade,lam(0x5f7f34),280,function(i){at(clumps[i%14]+(rnd()-.5)*.16,.93+rnd()*.09,.15);o.rotation.set((rnd()-.5)*.45,rnd()*6,(rnd()-.5)*.45);o.scale.set(1,.7+rnd()*1.1,1)});
 put(new T.CylinderGeometry(.09,.09,.38,6),lam(0x5a3a20),56,function(i){at(clumps[i%14]+(rnd()-.5)*.1,.94+rnd()*.06,1.2+rnd()*.5)});
 var pads=[];
 put(new T.CircleGeometry(.6,12,.35,5.6),lam(0x3f7d3a),34,function(i){var g=clumps[(i%5)*2],a=g+(rnd()-.5)*.5,k=.6+rnd()*.25,s=.6+rnd()*.7;at(a,k,.215+rnd()*.006);o.rotation.set(-Math.PI/2,0,rnd()*6);o.scale.set(s,s,1);pads.push([a,k])});
 put(new T.ConeGeometry(.24,.22,7,1,true),lam(0xf2b8cc),9,function(i){var q=pads[i*3];at(q[0],q[1],.33);o.rotation.x=Math.PI})}

function init(){
 var found={};
 S.traverse(function(o){
  if(!o.isMesh||!o.geometry)return;var g=o.geometry,p=g.parameters||{};
  if(p.radius===18&&o.material&&o.material.isMeshBasicMaterial&&o.material.fog===false&&g.type==='SphereGeometry')sun=o;
  if(g.type==='TorusGeometry'&&p.radius===17&&p.tube===.7)torus=o;
  if(g.type!=='CircleGeometry')return;
  if(window.P3&&o===P3.lakeMesh)found.utara=o;
  else if(p.radius===1&&Math.abs(o.position.x-230)<1&&Math.abs(o.position.z+1330)<1)found.alpine=o;
  else if(p.radius===17&&o.position.y<.3)found.taman=o});
 if(found.utara)add('utara',found.utara,130,91,2.2,0,true);
 if(found.alpine)add('alpine',found.alpine,121,77,.8,.5,true);
 if(found.taman){add('taman',found.taman,17,13.94,1,0,false,[.27,.47,.34],[.02,.14,.15],1);decorate(found.taman)}
 return lakes.length>0}

function apply(v){applied=v;lakes.forEach(function(l){l.mesh.material=v?l.mat:l.old;l.mesh.position.y=l.y+(v?l.lift:0);l.mesh.renderOrder=v?Math.max(1,l.order):l.order});
 deco.forEach(function(m){m.visible=v});if(torus&&deco.length)torus.visible=!v}

function tick(now){
 requestAnimationFrame(tick);
 if(typeof S==='undefined'||!S.fog)return;
 if(!ready){if(!on||tries>600)return;if(++tries%30!==1)return;try{ready=init()}catch(e){tries=1e9;console.warn('[MyTown water]',e)}return}
 var tier=window.MT_PERF?MT_PERF.tier:1,want=on&&tier<3;
 if(want!==applied)apply(want);
 if(!want)return;
 deco.forEach(function(m){if(m.isInstancedMesh)m.count=tier<2?m.userData.n:Math.ceil(m.userData.n/2)});
 if(sun)sun.getWorldPosition(sunPos);
 var c=S.fog.color,day=Math.min(1,Math.max(0,(c.r*.3+c.g*.59+c.b*.11-.1)/.55)),hi=tier<2&&!window.__mtIndoor?1:0;
 for(var i=0;i<lakes.length;i++){var u=lakes[i].mat.uniforms;u.uT.value=now*.001%3600;u.uHi.value=hi;u.uDay.value=day;u.uFog.value.copy(c);u.uNear.value=S.fog.near+20;u.uFar.value=S.fog.far+90}}
requestAnimationFrame(tick);

window.MT_WATER={
 enable:function(v){on=!!v;tries=0;try{if(on)localStorage.removeItem('myTownWater');else localStorage.setItem('myTownWater','0')}catch(e){}if(!on&&applied)apply(false)},
 state:function(){return{aktif:on,dipakai:applied,danau:lakes.map(function(l){return l.name}),matahari:!!sun}}};
})();
