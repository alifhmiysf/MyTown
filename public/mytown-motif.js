/* MyTown — MOTIF LANTAI: 30 motif prosedural (canvas 256px, bisa di-tile) untuk fitur Cat Rumah.
   Dimuat SETELAH three.min.js dan SEBELUM script game:  <script src="mytown-motif.js"></script>
   Setiap motif memakai dua warna: UTAMA (a) dan AKSEN (b). Tekstur dibuat sekali per kombinasi (motif, a, b) lalu di-cache.
   API: MT_FLOORPAT.names (30 nama) · draw(i,a,b)->canvas · tex(i,a,b)->THREE.Texture · uv(verts,skala)->Float32Array
   i = 1..30 (0 = polos, ditangani oleh game). Pemetaan UV memakai koordinat dunia sehingga motif menyambung antar bidang. */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_FLOORPAT)return;
var S=256,P=[];

/* ---------- alat bantu ---------- */
function sh(c,t){var k=new T.Color(c);k.lerp(new T.Color(t>0?0xffffff:0x000000),Math.min(1,Math.abs(t)));return'#'+k.getHexString()}
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hh(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function fill(g,c){g.fillStyle=c;g.fillRect(0,0,S,S)}
function rgb(c){var k=new T.Color(c);return[Math.round(k.r*255),Math.round(k.g*255),Math.round(k.b*255)]}
/* gambar ulang di 9 posisi (±256) agar bentuk yang melewati tepi tetap menyambung; (x,y,r) opsional untuk melewati salinan yang tak terlihat */
function W(g,f,x,y,r){for(var dx=-S;dx<=S;dx+=S)for(var dy=-S;dy<=S;dy+=S){
  if(x!==undefined&&(x+dx+r<0||x+dx-r>S||y+dy+r<0||y+dy-r>S))continue;
  g.save();g.translate(dx,dy);f();g.restore()}}
function px(g,pal,fn){var im=g.createImageData(S,S),d=im.data,p=pal.map(rgb);
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){var c=p[fn(x,y)],i=(y*S+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  g.putImageData(im,0,0)}
function add(n,f){P.push([n,f])}
function poly(g,pts){g.beginPath();for(var i=0;i<pts.length;i+=2)i?g.lineTo(pts[i],pts[i+1]):g.moveTo(pts[i],pts[i+1]);g.closePath()}

/* ---------- 30 motif ---------- */
add('Papan catur',function(g,a,b){for(var i=0;i<4;i++)for(var j=0;j<4;j++){g.fillStyle=(i+j)&1?b:a;g.fillRect(i*64,j*64,64,64)}});

add('Belah ketupat',function(g,a,b){px(g,[a,b],function(x,y){return(Math.floor((x+y)/64)+Math.floor((x-y+S)/64))&1})});

add('Garis lebar',function(g,a,b){for(var i=0;i<8;i++){g.fillStyle=i&1?b:a;g.fillRect(0,i*32,S,32)}});

add('Garis diagonal',function(g,a,b){fill(g,a);g.fillStyle=b;
  for(var k=-4;k<=8;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64+32,0);g.lineTo(k*64+32+S,S);g.lineTo(k*64+S,S);g.fill()}});

add('Tulang ikan',function(g,a,b){var u=32;fill(g,sh(a,-.5));
  function pl(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*u+1.5,y*u+1.5,w*u-3,h*u-3)}
  for(var k=-9;k<=17;k++)for(var m=-4;m<=4;m++){pl(k+4*m,k,2,1,a);pl(k+2+4*m,k-1,1,2,b)}});

add('Chevron kayu',function(g,a,b){g.lineWidth=2;g.strokeStyle=sh(a,-.55);
  for(var cx=0;cx<2;cx++)for(var r=-1;r<9;r++){var x=cx*128,y=r*32;g.fillStyle=(r&1)?b:a;
    poly(g,[x,y,x+64,y+32,x+128,y,x+128,y+32,x+64,y+64,x,y+32]);g.fill();g.stroke()}});

add('Papan kayu',function(g,a,b){var R=rng(11),pc=[],gr=[];fill(g,sh(a,-.55));
  for(var r=0;r<8;r++){pc[r]=[];gr[r]=[];for(var j=0;j<2;j++){pc[r][j]=sh(a,(R()-.5)*.24);var l=[];for(var q=0;q<6;q++)l.push([R()*100,4+R()*21,10+R()*40]);gr[r][j]=l}}
  for(var r=0;r<8;r++){var off=(r*53)%128;
    for(var i=-1;i<3;i++){var j=((i%2)+2)%2,x=i*128+off,y=r*32;g.fillStyle=pc[r][j];g.fillRect(x+1.5,y+1.5,125,29);
      g.strokeStyle=b;g.globalAlpha=.3;g.lineWidth=1.2;
      gr[r][j].forEach(function(l){g.beginPath();g.moveTo(x+4+l[0],y+l[1]);g.lineTo(x+4+l[0]+l[2],y+l[1]);g.stroke()});g.globalAlpha=1}}});

add('Anyaman',function(g,a,b){fill(g,sh(a,-.5));
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){var hor=(i+j)&1;g.fillStyle=hor?a:b;
    for(var s=0;s<4;s++){if(hor)g.fillRect(i*64+1,j*64+s*16+1,62,14);else g.fillRect(i*64+s*16+1,j*64+1,14,62)}}});

add('Bata susun',function(g,a,b){fill(g,b);
  for(var r=0;r<8;r++)for(var i=-1;i<4;i++){var x=i*64+(r&1)*32,idx=((i%4)+4)%4;
    g.fillStyle=sh(a,(hh(r*4+idx)-.5)*.22);g.fillRect(x+2,r*32+2,60,28)}});

add('Keramik kotak',function(g,a,b){fill(g,b);
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){g.fillStyle=sh(a,(hh(i*4+j)-.5)*.08);g.fillRect(i*64+3,j*64+3,58,58)}});

add('Heksagon',function(g,a,b){fill(g,b);var R=S/9,H=S/5,k=H/(Math.sqrt(3)*R),rr=R-2.5;
  for(var i=-1;i<=7;i++)for(var j=-1;j<=5;j++){var cx=i*1.5*R,cy=j*H+((i&1)?H/2:0),pts=[];
    for(var q=0;q<6;q++){var an=q*Math.PI/3;pts.push(cx+rr*Math.cos(an),cy+rr*k*Math.sin(an))}
    g.fillStyle=(i&1)?sh(a,.12):a;poly(g,pts);g.fill()}});

add('Segitiga',function(g,a,b){
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){var x=i*64,y=j*64;g.fillStyle=a;g.fillRect(x,y,64,64);g.fillStyle=b;
    if((i+j)&1)poly(g,[x+64,y,x+64,y+64,x,y+64]);else poly(g,[x,y,x,y+64,x+64,y+64]);g.fill()}});

add('Tegel titik',function(g,a,b){fill(g,a);g.strokeStyle=sh(a,-.3);g.lineWidth=2;
  for(var i=0;i<4;i++)for(var j=0;j<4;j++)g.strokeRect(i*64+1,j*64+1,62,62);
  g.fillStyle=b;
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){g.beginPath();g.arc(i*64+32,j*64+32,9,0,7);g.fill()}
  for(var i=0;i<=4;i++)for(var j=0;j<=4;j++){g.beginPath();g.arc(i*64,j*64,4.5,0,7);g.fill()}});

add('Polkadot',function(g,a,b){fill(g,a);g.fillStyle=b;
  for(var j=0;j<4;j++)for(var i=-1;i<=4;i++){g.beginPath();g.arc(i*64+((j&1)?32:0),j*64+32,15,0,7);g.fill()}});

add('Gingham',function(g,a,b){fill(g,a);g.fillStyle=b;g.globalAlpha=.55;
  for(var k=0;k<2;k++)g.fillRect(k*128,0,64,S);for(var k=0;k<2;k++)g.fillRect(0,k*128,S,64);g.globalAlpha=1});

add('Argyle',function(g,a,b){fill(g,a);
  function dm(cx,cy,r,c){g.fillStyle=c;poly(g,[cx,cy-r,cx+r,cy,cx,cy+r,cx-r,cy]);g.fill()}
  for(var i=-1;i<=2;i++)for(var j=-1;j<=2;j++){dm(i*128+64,j*128+64,64,b);dm(i*128,j*128,64,sh(a,-.18))}
  g.strokeStyle=sh(b,.55);g.lineWidth=2;g.setLineDash([7,5]);
  for(var n=-4;n<=6;n++){g.beginPath();g.moveTo(n*128,0);g.lineTo(n*128+S,S);g.stroke();g.beginPath();g.moveTo(n*128,0);g.lineTo(n*128-S,S);g.stroke()}
  g.setLineDash([])});

add('Sisik ikan',function(g,a,b){fill(g,a);g.lineWidth=3;g.strokeStyle=sh(a,-.55);
  for(var j=-1;j<=9;j++)for(var i=-1;i<=5;i++){var cx=i*64+((j&1)?32:0),cy=j*32;
    g.fillStyle=(j&1)?b:a;g.beginPath();g.arc(cx,cy,32,0,7);g.fill();g.stroke();
    g.beginPath();g.arc(cx,cy,20,0,7);g.stroke()}});

add('Seigaiha',function(g,a,b){fill(g,a);g.lineWidth=2;g.strokeStyle=sh(b,-.5);var rs=[32,24,16,8],cs=[a,b,a,b];
  for(var j=-1;j<=9;j++)for(var i=-1;i<=5;i++){var cx=i*64+((j&1)?32:0),cy=j*32;
    for(var q=0;q<4;q++){g.fillStyle=cs[q];g.beginPath();g.arc(cx,cy,rs[q],0,7);g.fill();g.stroke()}}});

add('Arabesque',function(g,a,b){fill(g,a);g.strokeStyle=b;g.lineWidth=5;var r=64/Math.SQRT2;
  for(var i=-1;i<=5;i++)for(var j=-1;j<=5;j++){g.beginPath();g.arc(i*64,j*64,r,0,7);g.stroke()}
  g.fillStyle=b;for(var i=0;i<4;i++)for(var j=0;j<4;j++)poly(g,[i*64+32,j*64+22,i*64+42,j*64+32,i*64+32,j*64+42,i*64+22,j*64+32]),g.fill()});

add('Bintang',function(g,a,b){fill(g,a);g.lineWidth=2;
  for(var i=0;i<=2;i++)for(var j=0;j<=2;j++){g.fillStyle=sh(a,-.2);var x=i*128,y=j*128;poly(g,[x,y-13,x+13,y,x,y+13,x-13,y]);g.fill()}
  for(var i=0;i<2;i++)for(var j=0;j<2;j++){var cx=i*128+64,cy=j*128+64,pts=[];
    for(var n=0;n<16;n++){var an=n*Math.PI/8-Math.PI/2,rd=(n&1)?30:55;pts.push(cx+rd*Math.cos(an),cy+rd*Math.sin(an))}
    g.fillStyle=b;g.strokeStyle=sh(b,-.45);poly(g,pts);g.fill();g.stroke();
    g.fillStyle=a;g.beginPath();g.arc(cx,cy,10,0,7);g.fill();g.stroke()}});

add('Batik kawung',function(g,a,b){fill(g,a);g.lineWidth=3;g.strokeStyle=sh(b,-.55);
  function el(cx,cy,rx,ry){g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();g.stroke()}
  for(var i=0;i<2;i++)for(var j=0;j<2;j++){var cx=i*128+64,cy=j*128+64;g.fillStyle=b;
    el(cx,cy-30,17,32);el(cx,cy+30,17,32);el(cx-30,cy,32,17);el(cx+30,cy,32,17);
    g.fillStyle=a;g.beginPath();g.arc(cx,cy,6,0,7);g.fill();g.stroke()}
  g.fillStyle=b;for(var i=0;i<=2;i++)for(var j=0;j<=2;j++){g.beginPath();g.arc(i*128,j*128,7,0,7);g.fill();g.stroke()}});

add('Batik parang',function(g,a,b){px(g,[a,b,sh(a,-.4)],function(x,y){
  var w=12*Math.sin(2*Math.PI*(x-y)/128),t=(((x+y+w)%64)+64)%64;return t<28?1:(t<34?2:0)})});

add('Mosaik',function(g,a,b){var R=rng(3);fill(g,sh(a,-.6));
  for(var i=0;i<16;i++)for(var j=0;j<16;j++){var base=R()<.5?a:b;g.fillStyle=sh(base,(R()-.5)*.35);g.fillRect(i*16+1,j*16+1,14,14)}});

add('Marmer',function(g,a,b){var R=rng(21);fill(g,sh(a,.1));
  for(var k=0;k<40;k++){(function(x,y,r,c){W(g,function(){g.fillStyle=c;for(var q=0;q<5;q++){g.globalAlpha=.05;g.beginPath();g.arc(x,y,r*(1-q*.18),0,7);g.fill()}g.globalAlpha=1},x,y,r)})(R()*S,R()*S,30+R()*50,R()<.5?sh(a,-.1):sh(a,.25))}
  for(var v=0;v<7;v++){var x=R()*S,y=R()*S,an=R()*6.28,pts=[[x,y]];
    for(var s=0;s<32;s++){an+=(R()-.5)*1.1;x+=Math.cos(an)*10;y+=Math.sin(an)*10;pts.push([x,y])}
    (function(pts,w,al){W(g,function(){g.strokeStyle=b;g.globalAlpha=al;g.lineWidth=w;g.lineJoin='round';g.beginPath();pts.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();g.globalAlpha=1})})(pts,.8+R()*2.4,.35+R()*.3)}});

add('Granit',function(g,a,b){var R=rng(8);fill(g,a);
  for(var k=0;k<2600;k++){var x=R()*S,y=R()*S,s=1+R()*2.2,t=R(),c=t<.4?sh(a,-.35):t<.7?sh(a,.35):b;
    (function(x,y,s,c){W(g,function(){g.globalAlpha=.8;g.fillStyle=c;g.fillRect(x,y,s,s);g.globalAlpha=1},x,y,s)})(x,y,s,c)}});

add('Terrazzo',function(g,a,b){var R=rng(4);fill(g,a);var cols=[b,sh(b,.4),sh(b,-.4),'#ffffff',sh(a,-.4)];
  for(var k=0;k<70;k++){var x=R()*S,y=R()*S,r=5+R()*9,n=5+(R()*3|0),pts=[],c=cols[R()*cols.length|0],ph=R()*6.28;
    for(var q=0;q<n;q++){var an=ph+q/n*6.283,rd=r*(.6+R()*.5);pts.push(x+Math.cos(an)*rd,y+Math.sin(an)*rd)}
    (function(pts,c,x,y,r){W(g,function(){g.globalAlpha=.95;g.fillStyle=c;poly(g,pts);g.fill();g.globalAlpha=1},x,y,r*1.2)})(pts,c,x,y,r)}});

add('Beton',function(g,a,b){var R=rng(15);fill(g,a);
  for(var k=0;k<6;k++){(function(x,y,r){W(g,function(){g.globalAlpha=.06;g.fillStyle=b;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1},x,y,r)})(R()*S,R()*S,40+R()*40)}
  for(var k=0;k<7000;k++){var x=R()*S,y=R()*S,w=1+R()*3,h=1+R()*3,al=.06+R()*.1,c=R()<.5?'#000':'#fff';
    (function(x,y,w,h,al,c){W(g,function(){g.globalAlpha=al;g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=1},x,y,4)})(x,y,w,h,al,c)}
  g.strokeStyle=sh(a,-.4);g.lineWidth=3;g.strokeRect(1.5,1.5,S-3,S-3)});

add('Kisi tegel',function(g,a,b){fill(g,a);g.strokeStyle=b;g.globalAlpha=.55;g.lineWidth=2;
  for(var k=0;k<=8;k++){g.beginPath();g.moveTo(k*32,0);g.lineTo(k*32,S);g.stroke();g.beginPath();g.moveTo(0,k*32);g.lineTo(S,k*32);g.stroke()}
  g.globalAlpha=1;g.lineWidth=7;
  for(var k=0;k<=2;k++){g.beginPath();g.moveTo(k*128,0);g.lineTo(k*128,S);g.stroke();g.beginPath();g.moveTo(0,k*128);g.lineTo(S,k*128);g.stroke()}});

add('Zigzag',function(g,a,b){fill(g,a);g.strokeStyle=b;g.lineWidth=7;g.lineJoin='miter';
  for(var r=0;r<8;r++){g.beginPath();for(var i=0;i<=16;i++){var x=i*16,y=r*32+16+((i&1)?10:-10);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}});

add('Gelombang',function(g,a,b){fill(g,a);g.strokeStyle=b;g.lineWidth=7;
  for(var r=0;r<8;r++){g.beginPath();for(var x=0;x<=S;x+=4){var y=r*32+16+11*Math.sin(x/S*Math.PI*4);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}});

/* ---------- API ---------- */
var cache=new Map(),MAXTEX=48; // pemilih warna bebas bisa menghasilkan ratusan kombinasi: batasi cache (LRU) dan bebaskan VRAM yang tertua
function draw(i,a,b){var c=document.createElement('canvas');c.width=c.height=S;P[i-1][1](c.getContext('2d'),a,b);return c}
function tex(i,a,b){var k=i+'|'+a+'|'+b,t=cache.get(k);
  if(t){cache.delete(k);cache.set(k,t);return t} // tandai paling baru dipakai
  t=new T.CanvasTexture(draw(i,a,b));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;cache.set(k,t);
  if(cache.size>MAXTEX){var it=cache.keys(),old=it.next().value,ot=cache.get(old);cache.delete(old);
   try{ot.dispose()}catch(e){}} // dispose hanya melepas salinan GPU; bila masih dipakai material, three mengunggah ulang otomatis (tanpa objek hilang)
  return t}
/* UV dari koordinat dunia: lantai/plafon -> (x,z), dinding -> (z,y) atau (x,y); satu ulangan tekstur = skala meter */
function uv(v,s){s=s||1.2;var n=v.length/3,o=new Float32Array(n*2),
  ax=v[3]-v[0],ay=v[4]-v[1],az=v[5]-v[2],bx=v[6]-v[0],by=v[7]-v[1],bz=v[8]-v[2],
  nx=Math.abs(ay*bz-az*by),ny=Math.abs(az*bx-ax*bz),nz=Math.abs(ax*by-ay*bx);
  for(var i=0;i<n;i++){var x=v[i*3],y=v[i*3+1],z=v[i*3+2],u,w;
    if(ny>=nx&&ny>=nz){u=x;w=z}else if(nx>=nz){u=z;w=y}else{u=x;w=y}
    o[i*2]=u/s;o[i*2+1]=w/s}
  return o}
window.MT_FLOORPAT={names:P.map(function(p){return p[0]}),draw:draw,tex:tex,uv:uv};
})();
