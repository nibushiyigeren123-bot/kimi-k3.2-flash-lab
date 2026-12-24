(()=>{
const {PI,sin,cos,hypot,sqrt,abs,exp,pow,max,min,atan2}=Math,T=PI*2;
let seed=3521,g,paper,grain;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),mix=(x,y,k)=>x+(y-x)*k,cl=x=>max(0,min(1,x)),smooth=x=>x*x*(3-2*x),s=(a,b,t)=>smooth(cl((t-a)/(b-a))),V=(x,y)=>({x,y}),polar=(x,y,r,a)=>V(x+r*cos(a),y+r*sin(a)),ink='#10161b';
function grad(f,cols){cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f}
function spot(x,y,r,c,ry=r,a=0){if(r<=0||ry<=0)return;g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,a,0,T);g.fill()}
function halo(x,y,r,c){if(r>0)spot(x,y,r,grad(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']))}
function path(p,c,w=1,fill=false){if(!p.length)return;g.beginPath();g.moveTo(p[0].x,p[0].y);for(let i=1;i<p.length;i++)g.lineTo(p[i].x,p[i].y);if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
function arc(x,y,r,a,b,c,w=1,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function init(){
 let prev=g;
 function layer(){let l=document.createElement('canvas');l.width=1920;l.height=1080;g=l.getContext('2d');return l}
 paper=layer();g.fillStyle=grad(g.createRadialGradient(840,502,30,850,520,1190),['#fffdf5','#f8f6ed','#f0ebdc','#dfd5bd']);g.fillRect(0,0,1920,1080);
 for(let i=0;i<1300;i++)halo(R(0,1920),R(0,1080),R(6,95),rnd()<.5?'#ab935207':'#ffffff39');
 for(let i=0;i<60000;i++){let x=rnd()*1920,y=rnd()*1080,a=R(0,T),p=polar(x,y,R(2,34),a);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+p.x)/2+R(-4,4),(y+p.y)/2+R(-3,3),p.x,p.y);g.strokeStyle=rnd()<.43?'#866e420f':'#ffffff60';g.lineWidth=R(.3,1.6);g.stroke()}
 grain=layer();let d=g.createImageData(1920,1080);for(let i=0;i<d.data.length;i+=4){let v=rnd()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=rnd()*11}g.putImageData(d,0,0);g=prev
}
const branches=[];
function grow(x,y,a,len,w,birth,dur,depth,id){
 let P=[],n=Math.ceil(len/7),bend=R(-.7,.7),phase=R(0,T),a0=a;
 for(let j=0;j<=n;j++){
  let u=j/n;
  a=a0+bend*u+.33*sin(6*u+phase)*sin(PI*u)+.11*sin(13*u)+R(-.12,.12);
  if(j){x+=cos(a)*len/n;y+=sin(a)*len/n}
  P.push({x,y,a,u,w:w*(1-.94*u)**.77*R(.83,1.13)+.45,b:birth+dur*u,r:rnd()});
 }
 branches.push({P,id,depth});
 if(!depth)return;
 let side=rnd()>.5?-1:1;
 for(let j=0;j<(depth===3?5:3);j++){
 let p=P[Math.floor(n*(.25+.7*(j+rnd()*.8)/(depth===3?5:3)))];
 grow(p.x,p.y,p.a+(side*=-1)*R(.43,1.29),len*R(.21,.49)*(1.08-p.u*.28),w*R(.27,.54),p.b+.015,dur*.48,depth-1,id)
 }
}
for(let i=0;i<14;i++){let a=T*i/14+R(-.13,.13);grow(803,533,a,R(.68,1.05)*min(760,416/(.23+abs(sin(a))*.8))*(cos(a)>.7?1.25:1),R(15,36),R(.72,1.25),R(1.65,2.52),3,i)}
function fishPos(t){
 if(t<8){let u=(t-4)/4;return V(2060-1630*u-81*sin(T*u*2),540-169*sin(3*PI*u)+31*sin(T*u*3)+117*sin(PI*s(7.18,8,t))+136*s(7.65,8,t)*sin((8-t)*5))}
 if(t<14.4){let u=(t-8)/6.4,a=PI+PI*5*u;return V(960+cos(a)*(530+150*sin(u*PI)+24*sin(5*PI*u)),540+sin(a)*(394-105*u))}
 let u=cl((t-14.4)/1.77);return V(1490+68*sin(PI*u)-528*smooth(u),540+142*sin(T*u)*(.94-.48*u)-210*smooth(u)+307*s(.57,1,u))
}
function turn(t){let p=fishPos(t-.1),q=fishPos(t+.1);return atan2(q.y-p.y,q.x-p.x)}
function sparkle(x,y,r,p){g.save();g.translate(x,y);g.rotate(.23);halo(0,0,r*2.4,'#ffc444a1');path([V(0,-r*1.4),V(r*.12,-r*.14),V(r,0),V(r*.12,r*.14),V(0,r*1.4),V(-r*.12,r*.14),V(-r,0),V(-r*.12,-r*.14)],'#fffad9',1,true);g.restore()}
function droplet(t){
 let k=s(0,.4,t),y=530-408*(1-k*k),r=51+34*(1-s(.39,.65,t))+12*sin(PI*s(.4,.81,t));
 g.save();g.globalAlpha=1-s(.93,2.03,t);halo(803,536,160,'#63513f40');spot(803,y,r,grad(g.createRadialGradient(783,y-24,3,799,y,r),['#69716f','#1a2025','#050609','#182127']),r*(1+.46*(1-k)));arc(803,y,r*.84,3.57,4.93,'#ffffffaa',4);spot(780,y-30,10,'#ffffffb0',4,-.4);g.restore()
}

function coral(t){
 if(t<.7||t>14.62)return;
 let head=fishPos(t),shift=s(7.7,10,t),tw=s(8.02,12.7,t),fold=s(12.12,14.6,t),gold=[];
 g.save();g.translate(803+157*shift,533+7*shift);g.rotate(tw*.32+fold*3.3);g.scale(1-.87*fold,1-.87*fold);g.globalAlpha=1-s(13.68,14.59,t);
 for(let {P,id,depth} of branches){
 let pts=[],L=[],D=[];
 for(let p of P){
 if(p.b>t+.04) break;
 let x=p.x-803,y=p.y-533,r=hypot(x,y),a=atan2(y,x),roll=tw*(r*.0053+.14*sin(a*3)+.28*sin(t*2-r*.01))+.045*sin(t*2+r*.009+a)*r/350;
 let X=x*cos(roll)-y*sin(roll),Y=y*cos(roll)+x*sin(roll);
 let d=hypot(X,Y),k=mix(1,627/(460+d*.42),shift);
 X*=k;Y*=k*mix(1,.71,shift);
 let fx=X+803+157*shift-head.x,fy=Y+533+7*shift-head.y;
 let b=(1-s(8,8.8,t))*s(225,0,hypot(fx,fy));
 let avoid=fy/sqrt(fy*fy+1150);
 Y+=144*b*avoid;X+=fx*.44*b;
 let w=p.w*s(p.b-.05,p.b+.13,t)*(1-.2*tw);
 pts.push({x:X,y:Y,w,p});
 if(p.r<.23&&abs(avoid*b)>.31)gold.push({x:X,y:Y,w,gl:b,r:p.r});
 }
 if(pts.length<2)continue;
 let n=pts.length;
 for(let i=0;i<n;i++){
 let p=pts[i],q=pts[min(n-1,i+1)],v=pts[max(0,i-1)],a=atan2(q.y-v.y,q.x-v.x)+PI/2;
 L.push(polar(p.x,p.y,p.w,a));D.push(polar(p.x,p.y,-p.w,a));
 }
 let outline=L.concat(D.slice().reverse()),first=pts[0],last=pts[n-1];
 if(depth>=1){
  path(pts,'#2638440a',first.w*3.2+14);path(pts,'#19293211',first.w*2.36+7)
 }
 if(last.p.r<.54&&depth<2){
  let r=2+first.w*1.19, a=last.p.a;
  spot(last.x,last.y,r*2,'#394f571e',r*1.6,a);
  spot(last.x,last.y,r,'#263339ab',r*.78,a);
  spot(last.x-1,last.y-1,r*.35,'#fffbe4a5');
  for(let j=1;j<5;j++){let q=polar(last.x,last.y,r*(2+j),a+sin(j*43+a));spot(q.x,q.y,r*.39,'#26333966')}
 }
 path(outline,'#1e261917',depth*3+2);path(outline,'#29343130',depth+1);
 path(outline,grad(g.createLinearGradient(first.x,first.y,last.x,last.y),['#03090dee','#131b20f9','#182124e9','#273638cc','#10242abc']),1,true);
 for(let i=0;i<n;i++){
 let {x,y,w,p}=pts[i];
 if(w<.1)continue;
 if(p.r<.51)spot(x,y,w*(1.4+p.r),'#28333726',w*1.22,p.a);
 if(p.r<.11){spot(x,y,w*1.08,'#0c171bc2');spot(x+w*2.4,y-w*.7,w*.32,'#132229ab')}
 if(p.r>.77){let r=.7+p.r*w*.72;spot(x,y,r,'#10191de9');spot(x-r*.34,y-r*.4,r*.21,'#ffffff50')}
 }
 if(depth>=2){path(L,'#ebe6d04a',.9);path(pts,'#fff9d22e',1.3)}
 if(depth===0&&last.p.r<.35)spot(last.x,last.y,1.1+first.w*.65,'#10181dc5');
 }
 for(let p of gold){let x=p.x,y=p.y;spot(x,y,4+p.w*.2,'#dea132');for(let j=0;j<9;j++)spot(x+sin(j*23)*j*3,y+cos(j*23)*j*2,1+j*.22,'#c48a22');if(p.r<.028)sparkle(x,y,7+12*p.gl,p.r)}
 if(t>8.5){
 for(let j=0;j<11;j++){let a=j*T/11+.3,r=498+122*sin(j*2.29),p=[],span=s(8.6+.21*j,10.55+.18*j,t);
 for(let i=0;i<=165;i++){
 let u=i/165,b=a+u*span*(2+j%3*.62)+.42*t,h=r*(.45+.7*u)+sin(u*12+j)*6;p.push(V(h*cos(b),.708*h*sin(b)));
 }
 path(p,j%3===0?'#b88028':'#c29647ab',j%3===0?2.8:1.4);
 for(let i=0;i<p.length;i+=3){let q=p[i];spot(q.x+7*sin(i*7),q.y+7*cos(i*7),1+1.8*abs(sin(i*3)),'#bd862bce')}
 if(span>0&&span<1)sparkle(p[165].x,p[165].y,12)
 }
 }
 g.restore()
}
function fish(t,scale=1){
 let h=fishPos(t),wave=t*11.1,sp=[{...h,a:turn(t)}];
 function point(u,v=0){
 let i=max(0,min(100,Math.round(u*100))),p=sp[i];return polar(p.x,p.y,v,p.a+PI/2)
 }
 for(let i=1;i<=100;i++){let u=i/100,a=turn(t-u*.206)+(.06+.75*u**1.86)*sin(wave-6.6*u)+.064*cos(12*u-wave*.4),p=polar(sp[i-1].x,sp[i-1].y,-3.76*scale,a);sp.push({...p,a})}
 let pt=(u,v)=>point(u,v*scale);
 let A=pt(0,0),B=pt(.69,0),C=pt(.32,-47),D=pt(.32,47);
 let across=(cols)=>grad(g.createLinearGradient(C.x,C.y,D.x,D.y),cols),long=(cols)=>grad(g.createLinearGradient(A.x,A.y,B.x,B.y),cols);
 function fin(a,b,z,w,side){
 let out=[],back=[],ribs=[];
 for(let i=0;i<=35;i++){let u=i/35,m=side*(z+sin(u*PI)*w),v=mix(a,b,u);
 let p=pt(v,m*(.55*u+u**1.8*.45)+side*w*.32*sin(PI*u)),q=pt(mix(a,b-.09,u),side*z*u*.12);
 out.push(p);back.push(q);
 if(i%3===0)ribs.push([pt(a,0),pt(mix(a,v,.6),side*z*u*.19),p])
 }
 let poly=out.concat(back.reverse());
 path(poly,'#1d333cd5',3.5);path(poly,long(['#849c9bce','#fffdefea','#789da9ea','#acc6c7ee']),1,true);
 ribs.forEach(r=>path(r,'#5167677a',1.3));path(out,'#b38135',1.8);
 }
 for(let side of [-1,1]){fin(.6,1,76,57,side);fin(.23,.53,72+sin(wave*.6)*12,34,side);fin(.43,.61,37,26,side)}
 function width(u){return 52*pow(max(0,sin(PI*u/.715)),.58)*(1.18-u*1.23)+4}
 let body=(q,from=0,to=.71)=>Array.from({length:Math.round((to-from)*100)+1},(_,i)=>{let u=from+i*.01;return pt(u,q*width(u))});
 let sil=body(1).concat(body(-1).reverse());
 g.save();g.shadowBlur=19;g.shadowColor='#122a3399';g.shadowOffsetY=8;
 path(sil,across(['#30434a','#9bb2bb','#f8fcf9','#ffffef','#a8bdc0','#4f6469','#172734']),1,true);g.restore();
 path(sil,'#192a32',3);path(body(-.78),'#fcfff7',3);path(body(.66),'#e7b857',3);
 for(let i=17;i<62;i+=3)for(let j=-3;j<=3;j++){
 let u=i/100+.014*(j%2),v=j*.216*width(u),p=pt(u,v),a=sp[i].a;
 arc(p.x,p.y,5*scale,a+2,a+4.1,(i+j)%2?'#41556075':'#ffffffce',1.55)
 }
 path(body(0,.07,.67),'#456171be',3);path(body(-.08,.07,.69),'#fdf8c9',2);
 for(let side of [-1,1]){
 let curve=[];for(let i=0;i<=24;i++){let u=i/24;curve.push(pt(.21-.1*u+.04*sin(PI*u),side*(9+32*u)))}path(curve,'#374e55',2.7);
 let e=pt(.086,side*25);spot(e.x,e.y,10*scale,'#15252b');spot(e.x,e.y,8*scale,'#deb461');spot(e.x,e.y,6*scale,'#0a1824');spot(e.x-2,e.y-3,2.8*scale,'#ffffff')
 }
 let q=pt(.28+.16*sin(t*3),-8);sparkle(q.x,q.y,13);
}

function shell(t){
 let k=s(12.42,14.7,t);if(k<=0)return;
 g.save();g.translate(965,550);g.rotate(-.15-(1-k)*1.96);g.scale(k,k);g.translate(0,302);g.globalAlpha=k;
 let N=19;
 function shellpt(u,r,offset=0){
 let a=1.53*(2*u-1),q=544+18*sin(PI*(u*N%1))+.8*sin(u*623);
 return V(sin(a)*q*r*(1-.23*sin(a)**8),(-1.32*cos(a)*q*r+offset)-134*sin(a)**2*r)
 }
 let rim=(r,offset=0)=>Array.from({length:571},(_,j)=>shellpt(j/570,r,offset));
 let surface=rim(1).concat([V(330,-97),V(214,-62),V(102,21),V(57,34),V(0,38),V(-57,34),V(-102,21),V(-214,-62),V(-330,-97)]);
 for(let sign of [-1,1]){
 g.save();g.scale(sign,1);g.beginPath();g.moveTo(0,28);g.lineTo(230,32);g.bezierCurveTo(274,42,250,-30,256,-133);g.lineTo(0,-208);g.closePath();
 g.fillStyle=grad(g.createLinearGradient(0,-120,0,30),['#14181c','#7b817d','#0d1920','#516168','#0a1317']);g.fill();
 g.strokeStyle='#bf9b59';g.lineWidth=3;g.stroke();
 for(let i=0;i<14;i++)path([V(55,9),V(249,-120+i*11)],'#ccd2c868',1);
 g.restore()
 }
 g.save();g.shadowBlur=46;g.shadowColor='#49392273';g.shadowOffsetY=18;path(surface,ink,1,true);g.restore();
 path(surface,grad(g.createLinearGradient(0,-648,0,50),['#324243','#050a0c','#17252a','#091419','#343d3c']),1,true);
 path(rim(.989),'#e2bc79',3);
 let light=s(15.79,16.93,t)*(.71+.29*sin(T*(t-17)-.48)*s(17,17.2,t));
 for(let j=0;j<N;j++){
 let a=j/N,b=(j+1)/N,d=s(12.69+j*.069,13.56+j*.069,t);
 let p=shellpt(a,.8),q=shellpt(b,.8);
 let sector=[V(0,9),...Array.from({length:31},(_,i)=>shellpt(mix(a,b,i/30),.986))];
 let shade=grad(g.createLinearGradient(p.x,p.y,q.x,q.y),['#02080a','#101d22','#334143','#14222b','#0b131c','#02080a']);
 g.globalAlpha=k*d;path(sector,shade,1,true);
 for(let m=0;m<24;m++){
 let f=m/24,u=mix(a,b,f),l=[];
 for(let z=0;z<23;z++)l.push(shellpt(u+.0012*sin(2*z+m*.2),.06+.04*z));
 path(l,m===10?'#eaddae74':m%4?'#0c141c53':'#dae4d638',m===10?1.9:.8);
 }
 for(let z=0;z<26;z++){
 let u=mix(a,b,rnd()),p=shellpt(u,R(.55,.995));
 spot(p.x,p.y,R(.3,2.4),'#e0c99667')
 }
 g.globalAlpha=k;path([V(0,8),shellpt(a,.995)],'#c5985067',1.8);
 }
 g.save();path(surface,'#ffffff00',1,true);g.clip();
 halo(-90,-405,449,'#8bb1ae45');halo(-166,-518,235,'#fff1cf28');
 g.restore();
 for(let z=0;z<64;z++){
 let r=R(.08,.99);path(rim(r),z%4?'#00000840':'#fcfce52f',R(.5,2.3))
 }
 for(let z=0;z<400;z++){
 let u=rnd(),p=shellpt(u,R(.961,1.08));
 spot(p.x,p.y,R(.34,3),z%3?'#b07a2aa6':'#111a1ebb')
 }

 let lip=[],back=[],lower=[];
 for(let i=0;i<=300;i++){
 let u=i/300,x=(u-.5)*944,v=sin(PI*u)**.74,y=-215-167*v+5*sin(PI*(u*15%1));
 lip.push(V(x,y));back.push(V(x,y-140*v));lower.push(V(x,y+43*v))
 }
 let mouth=back.concat(lip.slice().reverse());
 path(mouth,grad(g.createLinearGradient(0,-523,0,-342),['#889790','#242929','#050710','#000309']),1,true);
 path(back,'#eedbbc',4);path(back.map(q=>V(q.x,q.y-5)),'#a1cfccad',3);
 path(lip.concat(lower.slice().reverse()),grad(g.createLinearGradient(-432,0,432,0),['#252f35','#688787','#ebedcf','#67838a','#273038']),1,true);
 path(lower,'#070f18',5);path(lip,'#fff2bc',5);
 if(t>14.41&&t<16.16){
  g.save();if(t>15.48){path([V(-3000,-3000),V(-3000,3000),V(-520,3000),...lip,V(520,3000),V(3000,3000),V(3000,-3000)],'#00000000',1,true);g.clip();
  }g.translate(0,-302);g.scale(1/k,1/k);g.rotate(.15+(1-k)*1.96);g.translate(-965,-550);
  fish(t,.76-.42*s(15.38,16.14,t));
  g.restore()
 }
 let x=16,y=-443;
 g.globalAlpha=k*min(1,light*1.3);
 halo(x,y,288,'#c6e3e0b0');halo(x-50,y-12,236,'#ffdbadbf');
 spot(x,y,92,grad(g.createRadialGradient(x-35,y-42,6,x,y,105),['#fffffd','#fff8cb','#afdcda','#c4b6c0','#ffe6bb','#96acac']));
 arc(x,y,87,1,4,'#fffdf9af',4);spot(x-31,y-53,24,'#fffff6c9',12,-.55);halo(x-34,y-43,84,'#ffffffcb');
 g.save();g.translate(x,y);g.rotate(.18*sin(T*(t-17)));g.scale(.45,.45);g.globalAlpha=light*.6;
 path([V(-44,0),V(-179,-75),V(-139,0),V(-184,68)],'#485968',1,true);
 spot(0,0,100,'#596e76',30);spot(62,-8,6,'#fdfffd');g.restore();
 g.globalAlpha=k;
 for(let j=1;j<N;j++){
 let u=j/N;
 for(let z=0;z<25;z++){
 let r=R(.1,.99),p=shellpt(u+R(-.004,.004),r);spot(p.x,p.y,R(.6,2.8),'#eac377');
 if(z===3&&j%3===1)sparkle(p.x,p.y,3+9*light)
 }}
 g.restore()
}
window.drawFrame=(ctx,t,W,H)=>{
 g=ctx;g.scale(W/1920,H/1080);if(!paper)init();
 g.drawImage(paper,0,0);g.lineJoin=g.lineCap='round';seed=1234;
 coral(t);droplet(t);shell(t);
 if(t>3.99&&t<=14.41){g.save();g.globalAlpha=1-s(15.64,16.15,t);fish(t,1-.24*s(7,9,t)-.58*s(15.42,16.18,t));g.restore()}
 g.drawImage(grain,0,0)
}
})();

