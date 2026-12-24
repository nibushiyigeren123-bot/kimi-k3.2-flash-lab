(()=>{
const pi=Math.PI,{sin,cos,exp,pow,abs,sqrt}=Math,L=(a,b,k)=>a+(b-a)*k,C=x=>Math.max(0,Math.min(1,x)),S=x=>C(x)**2*(3-2*C(x)),bump=(t,w)=>exp(-(t*t/w/w)),ink='#241944',milk='#fff6de',teal='#13e0c1';
let g;
function path(fill,edge,w=6){if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}}
function el(x,y,a,b,f,o,w){g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);path(f,o,w)}
function box(x,y,a,b,r,f,o,w){g.beginPath();g.roundRect(x,y,a,b,r);path(f,o,w)}
function poly(p,f,o,w){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(f)g.closePath();path(f,o,w)}
function line(p,o,w){poly(p,null,o,w)}
function curve(p,o,w,f){g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(...p.slice(2));path(f,o,w)}
function grad(x,y,a,b,...colors){let q=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
function spot(x,y,r,...colors){let q=g.createRadialGradient(x,y,0,x,y,r);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
function at(x,y,rot=0,sx=1,sy=sx){g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy)}
function end(){g.restore()}
function star(x,y,r,col,n=4){let p=[];for(let i=0;i<n*2;i++){let k=i%2?.35*r:r;p.push(x+k*cos(pi*i/n),y+k*sin(pi*i/n))}poly(p,col)}
const floor=840;
let stage;
function set(){
 box(0,0,1920,1080,0,grad(0,0,0,850,'#379fc7','#6ae6dc','#c3f6d5'));
 for(let i of [-1,1]){
 at(960,0,0,i,1);
 poly([-60,782,430,0,760,0,934,782],grad(0,0,0,820,'#fffce256','#fffce206'));
 // cut paper proscenium
 el(870,735,293,294,'#58d3be');
 el(860,713,230,230,'#85f1d1');
 for(let x=640;x<845;x+=22)for(let y=545;y<760;y+=22)if(Math.hypot(x-850,y-700)<190)el(x,y,3,3,'#44bcb9');
 poly([960,0,620,0,760,162,734,270,842,343,791,411,890,587,765,782,960,787],'#23469532');
 poly([960,0,695,0,795,184,771,258,866,343,815,411,914,587,789,782,960,787],grad(720,0,940,0,'#ffac64','#ff6a66','#fa4069'));
 poly([960,0,800,0,909,219,871,368,960,516],grad(800,0,960,0,'#ff637b','#c72967'));
 poly([960,0,915,0,960,120],ink);
 at(660,270,i*.46);
 if(i<0){
 el(8,15,87,87,null,'#24629463',35);el(0,0,87,87,null,'#ffc74a',35);el(0,0,99,99,null,'#ffed95',6);
 }else{
 let p=[-82,-90,107,0,-82,90,-82,-90];at(8,15);line(p,'#24629455',30);end();line(p,'#ff678a',30);line(p,'#ffa49e',7)
 }
 end();
 at(488,410,-.34);
 line([-70,0,-40,-29,-10,0,20,-29,50,0,80,-29],'#2366926b',13);
 end();
 for(let j=0;j<4;j++)star(405+(j*179)%290,150+(j*154)%500,9+j*3,'#fffad8b5');
 end()
 }
 box(0,739,1920,32,0,'#2a2370');
 box(0,744,1920,8,0,'#a0fafa');
 for(let x=27;x<1930;x+=47)el(x,762,4,4,'#ffd577');
 box(0,772,1920,265,0,grad(0,772,0,952,'#ffc878','#ffeaa4','#ffcd77','#ffa36d'));
 for(let x=-400;x<2550;x+=105){
 let a=960+(x-960)*.72,b=960+(x-960)*1.2;
 poly([a,772,a+60,772,b+97,1000,b,1000],'#fffce125');line([a,772,b,1000],'#c5565b45',2)
 }
 box(0,980,1920,105,0,grad(0,980,0,1080,'#552378','#271852','#1a153c'));
 box(0,977,1920,11,0,'#fff3ba');box(0,988,1920,12,0,'#ef5e63');
 for(let i=0;i<24;i++){
 let x=i*80+40;el(x,1040,21,21,'#1e133d');el(x,1040,43,43,spot(x,1040,43,'#fffad6','#ffa55875','#ff895500'));el(x,1040,14,14,spot(x-3,1035,19,'#fffffa','#ffdf8a','#ff9248'))
 }
 box(0,-20,1920,76,20,grad(0,2,0,56,'#181234','#442375','#29205c'));
 box(0,48,1920,10,5,'#ff8370');box(0,57,1920,6,3,'#fff29a');
 for(let x=0;x<1950;x+=55)el(x,23,6,6,'#ffd876');
 // fine print texture
 let seed=303;let rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let j=0;j<67000;j++){g.fillStyle=j%2?'#fffaff1d':'#260f3a0b';g.fillRect(rand()*1920,rand()*1080,1.6,1.6)}
}
function ball(x,y,r,sy,angle){
 at(x,y,0,1/Math.sqrt(sy),sy);g.rotate(angle);
 el(0,0,r,r,spot(-23,-32,104,'#ff8b6d','#ff3345','#de0038','#851847'),ink,6);
 g.save();g.clip();
 curve([-r,-15,2,43,r,0],'#a40d385c',6);
 curve([-r,-19,2,39,r,-4],'#ff98608a',4);
 curve([-24,-r,42,-15,-5,r],'#96043856',5);
 el(-30,-34,16,10,'#ffebc9');el(-48,-17,5,5,'white');
 end();end()
}
function shoe(x,y,a,s){
 at(x,y,a,s,1);box(-28,-19,75,31,14,'#e8e4ff',ink,6);
 box(-28,-41,74,41,17,grad(0,-39,0,1,teal,'#0386ae'),ink,6);
 line([3,-38,4,-28,14,-29,14,-36],milk,4);line([-18,-25,-7,-17],milk,6);end()
}
function glove(x,y,s,a){
 at(x,y,a,s,1);
 box(-21,-25,42,47,19,grad(0,-17,0,21,'#ffffff','#d7e0fa'),ink,5);
 el(-17,-7,9,12,milk,ink,4);line([-16,-11,-11,-5],'#fff6de',8);line([2,10,2,18],'#7074a2',3);end()
}
function kid(t,p,B){
 const {x,y,rot,sx,sy,sit,jump,hit,back,lie}=p;
 at(x,y,rot,sx,sy);
 let lost=t>9.92,flat=t>=15,joy=t>11.3,up=jump+lost,stun=t>6.63&&t<7.6;
 let blink=Math.max(...[.45,1.88,2.77,4,5.2,6.3,7.35,8.14,9.95,12,14,15.1].map(h=>bump(t-h,.065)));
 let run=(t<6.7?sin(t*15):0)*(1-hit)*(1-lie);
 for(let s of [-1,1]){
 let j=s*run,k=C(sit*1.1);
 let ex=s*(45+lie*30+jump*22)+run*14+k*46;
 let ey=161-k*129-(1-k)*(Math.max(0,j)*34+jump*(25+10*sin(12*t+s)));
 let l=[s*29,39,s*(42+up*29)+20*run+k*29,91-k*61,ex,ey-24];
 line(l,ink,39);line(l,'#6240d8',25);
 line([ex,ey-49,ex,ey-24],ink,33);line([ex,ey-49,ex,ey-24],milk,23);line([ex,ey-40,ex,ey-35],'#ff5074',24);
 shoe(ex,ey,s*(j*.2+up*.26+sit*-.8),s);
 }
 for(let s of [-1,1]){
 let k=C(.15+up+lie+stun*.5),ax=s*(103+35*k+run*10),ay=L(45+s*run*32,-95-42*sin(t*17+s),k);
 if(lie>.1)ay=L(ay,-24,lie);
 if(t<3.1){let dodge=Math.max(bump(t-.83,.24),bump(t-2.79,.25));ax-=dodge*90;ay+=dodge*18}
 if(t>3 && t<6.7 && s>0){ay+=C((B.x-x)/180)*78;ax-=60*C((B.x-x)/180)}
 let arm=[s*48,-33,s*(120+28*k),-16+42*hit+sin(t*13)*12,ax,ay];
 curve(arm,ink,37);curve(arm,'#ffae14',25);
 glove(ax,ay,s,s*(-.25+up*.8))
 }
 el(back?18:0,10,back?95:78,76,grad(-33,-15,40,71,'#a575ff','#7044de','#32299b'),ink,7);
 if(back)curve([65,32,81,54,54,64],ink,5);curve([-61,46,0,85,65,37],'#ad8dff',6);
 el(t<1.2?15*hit:0,-16,80+hit*11,72,grad(0,-83,18,42,'#ffed54','#ffcc11','#ff920b'),ink,7);
 curve([-69,0,0,38,69,0],milk,11);
 curve([-67,11,0,49,67,11],'#ff715e',6);
 if(!back){el(17,-22,23,23,'#fffbdb',ink,4);star(17,-22,18,'#fa4b68',5)}
 // headset and face
 at(-8*hit,-125+hit*11,.055*sin(9*t)+run*.06-.08*hit);
 box(-98,-71,196,144,43,grad(0,-70,20,74,'#fff467','#ffca1d','#ff9413'),ink,8);
 box(-89,-62,177,119,37,grad(0,-52,25,50,'#fff67b','#ffcf22'));
 curve([-72,-44,-60,-60,-22,-58],'#fffbbb',8);
 if(back){
 for(let j=0;j<3;j++)box(-22+j*17,27,8,18,4,ink)
 }else{
 let dx=C((B.x-x)/180)*10,dy=Math.max(-9,Math.min(9,(B.y-y+125)/21));
 for(let s of [-1,1]){
 let a=s*35+dx,sh=Math.max(.05,1-blink);
 el(s*61+dx,27,15,8,'#ff9665');
 if(joy&&!flat||blink>.91||t>7.57&&t<8.55)curve([a-14,4,a,-13,a+14,4],ink,8);
 else{
 el(a,0,21,29*sh,milk,ink,5);
 el(a+dx*.66,dy*sh,10,16*sh,ink);
 el(a+dx*.66-3,dy*sh-6*sh,3.6,4*sh,'white');
 }
 let h=stun||lost?-46:-38;
 line([a-10*s,h+(t>3&&t<6.7?6:-3),a+9*s,h-2],ink,6)
 }
 if(joy&&!flat||t<1.6){
 g.beginPath();g.moveTo(dx-19,27);g.lineTo(dx+20,27);g.quadraticCurveTo(dx+14,68,dx-19,27);path(ink,ink,4);el(dx+3,39,8,4,'#ff7389');
 }else if(stun||lost||t>8.55)el(dx,36,9,12,ink);
 else curve([dx-13,33,dx, t<6.62?48:26,dx+13,33],ink,6);
 }
 for(let s of [-1,1]){
 box(s*98-13,-29,26,57,12,'#0cb8ac',ink,6);line([s*98,-17,s*98,4],'#77ffe7',6)
 }
 curve([-96,-35,-88,-82,-45,-75],ink,9);
 curve([96,-35,88,-82,45,-75],ink,9);
 line([-89,-40,87,-40],ink,22);
 line([-89,-40,87,-40],teal,15);line([-89,-40,87,-40],milk,5);
 end();end()
}
const drops=[[0,1480,80,0],[.42,1340,789,0],[.83,835,688,8],[1.38,1270,789,37],[1.92,933,459,33],[2.33,1310,789,10],[2.79,929,706,14],[3.4,1320,789,70],[4,947,352,4],[4.6,1280,789,4],[5.2,905,281,3],[5.8,1250,789,8],[6.35,960,240,2],[6.75,1330,789,0],[8.40,952,151,0],[9.05,952,151,0],[10,952,714,0],[10.14,952,781,0],[16,952,781,0]];
const hits=[.83,1.92,2.79,4,5.2,6.35],fl=[.42,1.38,2.33,3.4,4.6,5.8,6.75],chaos=[10,10.5,11,11.45,11.85,12.22,12.56,12.88,13.17,13.45,13.72,13.97,14.20,14.42,14.63,15,16];
const xs=[884,669,440,860,1330,1490,1210,856,500,410,760,1160,1430,1120,670,900,900];
function interval(t,keys){let i=0;while(i<keys.length-2&&t>=keys[i+1])i++;return [i,C((t-keys[i])/(keys[i+1]-keys[i]))]}
function orbit(t){
 let [i,k]=interval(t,drops.map(a=>a[0])),a=drops[i],b=drops[i+1];
 let hit=Math.max(...[...fl,...hits,10].map(h=>bump(t-h,.065)));
 let sy=1-hit*.32+.12*Math.min(1,abs(a[2]-b[2])/350)*(1-hit);
 let x=L(a[1],b[1],k),y=L(a[2],b[2],k)-b[3]*4*k*(1-k);
 if([3,7,9,11].includes(i)){
 let peak=b[2]+(i===3?40:32),u=1-k;
 x=b[1]+(a[1]-b[1])*(1-k*k);
 y=peak+(a[2]-peak)*u**3-390*u*k;
 }
 if([4,8,10,12].includes(i)){
 let peak=a[2]+(i===4?40:32);
 x=a[1]+(b[1]-a[1])*(1-(1-k)**2);
 y=peak+(b[2]-peak)*k**3-390*k*(1-k);
 }
 if(i===0||i===15)y=L(a[2],b[2],k*k);
 if(i===13){x=L(a[1],b[1],1-(1-k)**2);y=L(a[2],b[2],1-(1-k)**2)}
 if(i===15)y=L(a[2],635,k*k);
 if(i===16)y=L(635,781,S(k));
 if(t>=10.14)sy=.88;
 return {x,y,sy}
}
function pose(t){
 let pulses=hits.map(h=>bump(t-h,.11));
 let hit=Math.max(...pulses),back=t>2.53&&t<3.05;
 let sit=S((t-6.7)/.32)*(1-S((t-7.18)/.5));
 let lie=S((t-7.13)/.55);
 let jump=0;
 for(let j=3;j<6;j++)jump+=Math.max(0,1-((t-hits[j])/.42)**2)*[0,0,0,119,190,231][j];
 let [i,k]=interval(t,[0,.83,1.92,2.79,4,5.2,6.35,6.94,7.75,10]),ax=[511,681,933,793,947,905,960,832,884,884];
 let x=L(ax[i],ax[i+1],S(k));
 let sy=1-.16*hit+.025*sin(t*9)*(1-hit)-.22*sit-.20*bump(t-9.99,.065);
 let sx=1/sqrt(sy);
 let y=L(floor-161*sy-jump-abs(sin(t*15))*10*(1-hit)+sit*98,floor-99*sx,lie);
 let rot=-lie*pi/2-.29*pulses[0]-.59*pulses[2]-.19*sit;
 x-=pulses[2]*17;
 if(t<10)y+=lie*23-60*bump(t-6.89,.087);
 if(t>=10){
 let [j,u]=interval(t,chaos);
 lie=1-S((t-10)*5);let w=chaos[j+1]-chaos[j],m=sin(pi*u),top=j%2===1;
 let push=1-bump(Math.min(u,1-u)*w,.057);
 sy=L(.50,1.21,push);sx=L(1.43,.78,push);
 x=L(xs[j],xs[j+1],u);
 y=L(64+202*sy,floor-141*sy,top?u-.11*sin(u*pi):1-u-.085*sin(u*pi));
 rot=m*(j%2?.24:-.28);
 if(j===0){y=L(floor-88,y,S(u*3));rot-=pi*.5*(1-S(u*3));sx=L(1.12,sx,S(3*u));sy=L(.8,sy,S(u*3))}
 if(j===14){sy-=.24*S((u-.75)*4);sx+=.48*S((u-.75)*4);y=L(y,64+202*sy,S((u-.75)*4))}
 if(t>=15){sy=.26+.018*sin(59*t)*exp((15-t)*3);sx=1.91+.05*sin(59*t);y=64+202*sy;rot=0}
 }
 if(t>=10.2&&t<15)jump=80+55*sin(t*16);
 return {x,y,rot,sx,sy,sit,jump:jump/230,hit,back,lie}
}
function waves(t,b,p){
 const a=[...fl.map((f,i)=>[f,drops[2*i+1][1]]),[10,952],...chaos.map((v,i)=>[v,xs[i]]).filter((v,i)=>i%2===0&&i)];
 for(let j=-2;j<=2;j++){
 let pts=[];
 for(let x=-10;x<1940;x+=7){let y=floor+j*29;
 for(let [f,X] of a){let d=t-f;if(d<0||d>1.3)continue;let u=(abs(x-X)-1280*d)/80;
 y+=(f===6.75?69:24)*bump(u,1.7)*cos(u*2)*exp(-d*1.7)}
 pts.push(x,y)}
 line(pts,j?'#c66e4d66':'#984468a3',j?3:7)
 }
 for(let [f,x] of a){
 let age=t-f;if(age<0||age>.48)continue;
 at(x,floor);g.globalAlpha=1-age/.48;el(0,0,70+age*410,9+age*82,null,milk,6);end()
 }
}
function pop(x,y,u){
 at(x,y);
 g.globalAlpha=1-u;
 for(let k=0;k<10;k++){
 let a=k*.628,r=70+u*82;
 line([r*cos(a),r*sin(a),(r+25)*cos(a),(r+25)*sin(a)],k%2?milk:'#ff6b39',9)
 }end()
}
window.drawFrame=(ctx,t,W,H)=>{
 g=ctx;g.scale(W/1920,H/1080);g.lineCap=g.lineJoin='round';
 if(!stage){stage=document.createElement('canvas');stage.width=1920;stage.height=1080;g=stage.getContext('2d');g.lineCap=g.lineJoin='round';set();g=ctx}
 g.drawImage(stage,0,0);
 let p=pose(t),b=orbit(t);
 waves(t,b,p);
 for(let [x,y,r] of [[p.x,p.y,142],[b.x,b.y,76]]){
 let h=C(y/800);el(x,844,r*(.7+.4*h),12+11*h,'rgba(105,33,78,'+(.08+.24*h*h)+')')
 }
 if(t>=10&&t<10.38){
 let h=(t-10)/.38;
 at(952,688);
 g.globalAlpha=1-h;
 for(let j=0;j<20;j++){
 let a=j*pi/10,r=105+250*h;
 let e=r+70+j%3*20;
 poly([r*cos(a-.052),r*sin(a-.052)*.75,e*cos(a),e*sin(a)*.75,r*cos(a+.052),r*sin(a+.052)*.75],j%2?'#ff6843':milk)
 }
 end()
 }
 if(t>10.08&&t<15.1){
 let [i,u]=interval(t,chaos);
 if(t<15){
 at(p.x,p.y);g.globalAlpha=.77*sin(u*pi);
 let z=pose(t-.07);
 for(let k of [-1,1]){
 line([k*120,0,z.x-p.x+k*127,z.y-p.y],milk,8);
 line([k*143,6,z.x-p.x+k*165,(z.y-p.y)*.57],'#ffdc55',5)
 }
 end()
 }

 for(let i=4;i>=1;i--){let z=pose(t-i*.025);at(z.x,z.y,z.rot,z.sx,z.sy);g.globalAlpha=.06+.04*(4-i);box(-80,-180,160,300,64,'#ffbd06');end()}
 }
 if(t<10)for(let i=3;i>0;i--){let z=orbit(Math.max(0,t-i*.018));if(Math.hypot(z.x-b.x,z.y-b.y)>15){at(z.x,z.y);g.globalAlpha=.1;el(0,0,61,61,'#ff3262');end()}}
 for(let h of [...hits,...fl,10])if(t>=h&&t<h+.23){let z=orbit(h);pop(z.x,z.y,(t-h)/.23)}
 kid(t,p,b);
 ball(b.x,b.y,67,b.sy,Math.min(t,10.1)*3);
 if(t>6.84&&t<7.38)for(let i=0;i<3;i++)star(p.x+123*sin(i*2.09+t*6),p.y-202+17*cos(i*2.09+t*6),22,milk);
 if(t>15.04){
 for(let k of [-1,1])for(let a=0;a<2;a++){
 let x=p.x+k*(254+a*36);
 curve([x,72,x+k*15,104+sin(42*t)*5,x,140-a*14],milk,7)
 }
 }
 if(t>14&&t<14.58)star(982,744,33*sin((t-14)/.58*pi),'white')
}
})();

