(()=>{
let c,t,grain;
const pi=Math.PI,{sin,cos,abs,pow}=Math, R=n=>((sin(n*45.721+9.7)*8527.1)%1+1)%1,
 L=(a,b,u)=>a+(b-a)*u,cl=x=>Math.max(0,Math.min(1,x)),e=x=>(x=cl(x),x*x*(3-2*x)),s=(a,b,q=t)=>e((q-a)/(b-a)),pulse=(a,b)=>sin(pi*cl((t-a)/(b-a))),
 ink='#181727',black='#110f1c',cream='#ffe3a4',blue='#203857',wine='#622c38',red='#d63c23',gold='#ffac39';
function mix(a,b,u){let out='#';for(let i=1;i<7;i+=2)out+=Math.round(L(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),cl(u))).toString(16).padStart(2,'0');return out}
function tr(x=0,y=0,w=1,h=w,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(w,h)}
function end(){c.restore()}
function fade(a){c.save();c.globalAlpha*=cl(a)}
function B(f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
function O(f,x,y,w,h=w,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,r,0,pi*2);c.fill()}
function P(f,...v){c.fillStyle=f;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()}
function D(f,d){c.fillStyle=f;c.fill(new Path2D(d))}
function S(f,w,...v){c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.stroke()}
function C(f,w,d){c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))}
function G(y,z,...v){const g=c.createLinearGradient(0,y,0,z);v.forEach((a,i)=>g.addColorStop(i/(v.length-1),a));return g}
function glow(x,y,r,col){let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');O(q,x,y,r)}
function paper(){
 if(!grain){grain=document.createElement('canvas');grain.width=1920;grain.height=1080;let q=grain.getContext('2d'),im=q.createImageData(1920,1080),d=im.data,seed=27;for(let i=0;i<d.length;i+=4){seed=Math.imul(seed,1664525)+1013904223|0;d[i]=d[i+1]=d[i+2]=seed>>>24;d[i+3]=255}q.putImageData(im,0,0);q.globalAlpha=.26;for(let i=0;i<42000;i++){q.fillStyle=i%2?'#fff':'#000';q.fillRect(1920*R(i),1080*R(i+83),1+R(i*3)*10,.65)}}
 fade(.145);c.globalCompositeOperation='soft-light';c.drawImage(grain,0,0);end()
}
function field(u){
 let col=(a,b)=>mix(a,b,u);
 B(col('#101934','#b44730'),-200,-200,2320,1480)
 for(let i=5;i>=0;i--){
 let rx=747+i*132,ry=364+i*90,y=537+i*10;
 O('#11152b',960,y+44,rx+6,ry+6);
 O(col('#274065','#aa4c2a'),960,y+32,rx,ry);
 O(col('#142d50','#de6a29'),960,y+13,rx,ry);
 O(col('#79b8ba','#ffdf90'),960,y,rx,ry);
 O(G(y-ry,y+ry,col('#284775','#ffb545'),col('#487da2','#ffdb80'),col('#264165','#e38841')),960,y,rx-1,ry-3);
 for(let k=0;k<410;k++){
 let n=i*711+k,a=R(n)*6.284,r=R(n+25)*48,x=960+(rx-12-r)*cos(a),z=y+(ry-10-r)*sin(a);
 if(x<0||x>1920||z<0||z>1120)continue;
 tr(x,z,1,1,a+pi/2);B(k%3?'#bffaff38':'#16244d48',0,0,4+R(n+88)*21,1.5);end()
 if(i>0&&R(n+43)>.64){let h=9+R(n+8)*32,m=sin(2*t+a*10)*4;P(col('#102849','#994022'),x-8,z-h,x,z-5,x+m+3,z-h-6,x+4,z-6,x+14,z-h*.7,x+4,z+1,x-4,z);S(col('#73a3a9','#ffc350'),1.4,x+1,z,x+m,z-h-3);O(col('#e7d895','#ffef9c'),x+m,z-h-3,2,5,.3)}
 }
 }
 glow(943,475,740,col('#8cc9e3','#fff5c2')+'ac')
 tr(960,549);c.transform(1,0,-.26,.63,0,0);
 for(let i=-1;i<=1;i++){
 let x=i*326-157;B('#15244788',x+9,-131,314,315);B(col('#223456','#bc5c38'),x,-149,314,319);B(col('#aad4d9','#fff6c0'),x,-158,314,314);
 B(G(-157,154,col('#6594bb','#ffd578'),col('#9ec5d3','#ffefa1')),x+2,-155,310,311);
 for(let j=0;j<110;j++){let n=j+144*i,v=x+8+R(n)*291,z=-150+R(n+44)*296;B(j%2?'#1433683d':'#fff0bf66',v,z,2+6*R(n+4),2)}
 for(let a=0;a<4;a++){tr(x+157,-1,1,1,pi/2*a);S('#fff2bd85',2,-146,-104,-146,-145,-104,-145);end()}
 }end();
 for(let i=0;i<42;i++){let x=R(i)*1920+18*sin(t*.4+i),y=R(i+120)*1080-20*sin(t*.9+i);if(abs(x-960)<535&&abs(y-540)<208)continue;fade(.6+.4*cos(t*2+i));glow(x,y,18,'#ffe39288');O('#fff6b3',x,y,2.6);end()}
}
function dog(a,lit,walk){
 const f=black,wag=sin(t*12)*.54,trim=lit?'#ed8436':f;
 tr(35,-37,1,1,wag);
 D(f,'M-10 4Q5 -2 14 -24Q24 -47 32 -41Q40 -34 27 -14Q13 8 -7 14Z');if(lit)D(cream,'M16 -29Q25 -46 32 -41Q39 -36 32 -24L26 -27L23 -22Z');end();
 D(f,'M-34 -63Q-5 -52 19 -53Q47 -49 48 -23L42 -5L2 -7L-19 -17L-44 -26Z')
 for(let i=0;i<4;i++){let x=i<2?28-i*16:-25-(i-2)*14,step=walk*sin(21*t+i*3.9);S(f,11,x,-27,x+step*11,-6-Math.max(0,step)*8);O(f,x+step*11-3,-5-Math.max(0,step)*8,9,5)}
 tr(-35,-55,1,1,a*.07+sin(5*t)*.05+.31*s(18.6,19.16))
 D(f,'M-17 8Q-44 8 -50 -8L-51 -17L-30 -19Q-26 -46 -1 -44Q22 -45 23 -14Q22 5 7 11Z');
 O(f,-51,-16,7,6);O(f,-38,5,5,7,.4);
 if(lit){D('#ffc67a','M-48 -15Q-29 -23 -21 -10Q-17 3 -32 3Q-46 1 -48 -15Z');O(f,-51,-16,7,6);O('#fff',-53,-18,2);O('#fff7d6',-20,-23,4);O('#ffffff',-21,-24,1.75);O('#e79447',-16,-32,5,2,-.2);D('#f2544d','M-42 0L-32 1Q-35 16 -41 11Q-45 9 -42 0Z');D('#ef3224','M-21 4L16 -1L23 8L-13 18L-20 28Z');P('#ff5e23',10,8,39,0,26,14,41,20,9,13);O(gold,-13,17,4)}
 tr(6,-39,1,1,.14*sin(t*8)*walk);D(lit?'#88402b':f,'M-5 6Q3 -11 21 3Q39 22 31 39Q27 52 12 49Q-2 46 -3 26Z');if(lit)C('#e38846',2.3,'M4 1Q18 -6 28 15Q38 35 26 44');end();
 
 end()
}
function chair(lit){
 let f=lit?'#682d28':black,h=lit?'#d6672c':black;
 for(let x of [-47,21]){S(f,9,x,0,x-6,-125);S(f,8,x+24,-13,x+19,-64);S(f,6,x,-21,x+24,-34)}
 S(f,6,-47,-22,22,-22);S(f,11,-59,-123,26,-123);S(f,7,-51,-87,18,-87);for(let x=-38;x<14;x+=14)S(f,5,x,-91,x-2,-120);
 P(h,-54,-52,-30,-67,52,-67,29,-52);B(f,-54,-53,84,8);P(f,30,-53,52,-67,52,-59,30,-45)
}
function tree(lit){
 let f=lit?'#392135':black;
 D(f,'M-42 0Q-12 -13 -12 -75L-24 -116L-65 -143L-72 -176L-55 -149L-13 -130L-20 -205L0 -143L39 -178L46 -208L51 -171L8 -119L12 -95L53 -126L97 -126L57 -117L11 -77Q5 -15 39 0Z');
 for(let i=0;i<49;i++){let x=sin(i*4.03)*108*R(i*5),y=-175+cos(i*4.03)*58*R(i*5);O(lit?['#582133','#a63122','#c9441a','#ed7019','#ffab26'][Math.min(4,Math.floor((260+y)/34))]:f,x,y,21+R(i+17)*31,18+R(i+43)*22)}
 if(lit)for(let i=0;i<220;i++){let x=sin(i*4.03)*147*R(i*5),y=-179+cos(i*4.03)*88*R(i*5);tr(x,y,1,1,i);P(i%3?'#ffbe3d':'#891e1f',-7,0,0,-4,6,0,0,3);end()}
}

function key(x,y,r,scale){
 tr(x,y,scale,scale,r);C(black,7,'M-1 -11A11 11 0 1 0 1 -11Z');S(black,8,9,0,55,0,55,12);S(black,6,41,0,41,10);S('#ffd478',1,11,-3,58,-3);end()
}
function person(x,y,z,walk,bend,pour,back,tilt){
 let bounce=abs(sin(t*10))*walk*8,h=-76+bend*35-bounce,a=bend*.88+pour*.19+.04*sin(4*t),g=s(18.42,19.27),side=1-g*2;
 tr(x,y,z);
 for(let i of [-1,1]){
 let q=sin(t*10)*walk*i,dx=i*17+q*27,dy=-9-Math.max(0,i*cos(t*10))*walk*17;
 S(i>0?ink:blue,24,i*10,h,dx*.64+33*bend,(h+dy)*.5,dx,dy);O(black,dx+5,dy,19,9);S('#e48944',3,dx-12,dy+6,dx+19,dy+6)
 }
 tr(0,h,1,1,a);
 let bag=1-s(17.63,18.86)*.8;
 S('#1c232e',9,-41,-67,-36,-94,-27,-95);
 tr(-30,-39,bag,1);D('#145364','M0 -43L-30 -48L-25 -36Q-79 19 -33 43Q23 53 10 13Z');D('#347e84','M-28 -37Q-66 24 -28 30L-9 23L-4 -26Z');C('#7db5a7',3,'M-32 -32Q-60 21 -39 23');S('#efc588',6,-34,-37,-12,-36);S('#ae6339',8,-45,-9,-12,-2);O(gold,-23,-3,5);end();
 D('#a2391d','M-23 -78L20 -82L37 5L-36 8Z');P('#f28a23',-18,-74,22,-76,30,-7,-27,1);P('#ffc043',9,-74,24,-72,35,-6,16,-5);
 for(let i=0;i<3;i++)S('#723127',3,13,-51+i*14,23,-52+i*14)
 S('#67383a',10,-17,-72,-22,-22,-32,-13);
 tr(-12,-74,1-.36*g,1,sin(7*t)*.08-walk*.18);
 D('#d42921','M-3 -7Q-35 11 -60 -1T-117 4L-102 12L-118 21Q-95 9 -69 17T-1 12Z');P('#ff6632',-12,-2,-68,8,-100,4,-73,2);end();
 tr(1,-81,side<0?-1:1,1,-a*.43+tilt-.31*g);
 O('#29192a',-3,-28,43,43);D('#ffbb74','M-18 -37Q0 -53 33 -39L36 -25L45 -18L38 -14Q38 6 12 8L-12 3Z');O('#ea7c50',-13,-15,10);O('#bd543c',-13,-15,5);
 P('#35202b',-17,-16,-10,-38,9,-29,8,-41,22,-35,19,-51,-29,-49);O(ink,24,-23,4,(pulse(18.91,19.09)>.6?1:6));O('#e87947',18,-10,8,4);C('#812b2a',2,'M28 -6Q31 -3 35 -6');
 D('#eb461d','M-46 -40Q-45 -83 -11 -88Q25 -91 37 -44Z');D('#ff7821','M-23 -47Q-23 -88 0 -85Q30 -78 34 -45Z');S('#ffac3b',4,-19,-55,-17,-68,-10,-79);O('#762c29',-8,-88,9,5);P('#9d311e',-49,-47,54,-48,47,-39,-49,-34);P('#ff9322',-47,-50,53,-54,55,-47,-47,-42);end()
 D('#c92a1d','M-31 -85Q2 -69 31 -82L33 -66Q8 -56 -31 -69Z');S('#fc632a',4,-28,-79,-5,-72,29,-75)
 end()
 const reach=s(16.86,17.33)*(1-s(17.37,17.88)),pick=+(t>=17.32);
 let hx=L(24+68*bend+41*pour-25*walk*sin(10*t)+29*bend*(1-s(4,5)),98,reach),hy=L(h+19-41*bend*(1-s(4,5))-68*pour,-3,reach);
 let ax=sin(a)*59-10,ay=h-59*cos(a);
 S('#912b24',26,ax,ay,ax*.36+hx*.64-14,hy-20,hx,hy);S('#f78921',20,ax,ay,ax*.36+hx*.64-14,hy-20,hx,hy-5);O('#ffbc78',hx,hy,11);
 if(pick>0&&t<18.93){fade(pick*(1-s(18.41,18.93)));key(hx+4,hy+3,.1+1.4*(1-reach),.65);end()}
 if(pour>0){
 tr(hx+8,hy+8,pour,pour,.44+.12*sin(6*t));
 C('#18445a',8,'M-25 6Q-52 -10 -29 -26Q-9 -43 9 -20');P('#277a86',-31,-13,21,-13,23,25,-31,25);B('#65bbaa',-30,-13,11,38);S('#18445a',5,-34,-13,22,-13);P('#277a86',18,7,61,-25,66,-19,19,21);P('#ffbb4e',55,-23,65,-38,79,-13,61,-15);S('#143455',4,-32,26,23,26);
 end()
 }
 end()
}
function lantern(x,y,z){
 tr(x,y,z,z,.038*sin(t*2+x));S(ink,4,0,-63,0,72);B(wine,-18,-42,36,14);glow(0,0,119,'#ff7317a3');O('#951d21',0,0,46,39);O('#f44215',0,0,41,39);O('#ff8117',0,0,29,39);O('#ffd456',0,0,15,39);
 for(let i of [-1,1])C('#c4381f',2,'M'+i*9+' -37Q'+i*32+' 0 '+i*9+' 37');
 B('#602331',-18,35,36,9);B(gold,-15,38,30,3);O(red,0,52,6);P(red,-3,55,4,55,10,84,-8,84);end()
}
function windowPane(x,y,w,h,k){
 B('#341d2b',x-7,y-5,w+14,h+14);B(G(y,y+h,'#b64225',k?'#ffab35':'#d46c34',k?'#ffe386':'#ffa63c'),x,y,w,h);
 for(let i=0;i<5;i++){let a=x+i*w/4;B(wine,a-3,y,6,h);if(i<4){S(wine,3,a,y+17,a+w/8,y+30,a+w/4,y+17);S(wine,3,a,y+h-17,a+w/8,y+h-30,a+w/4,y+h-17)}}
 for(let v of [15,35,h-35,h-15])B(wine,x,y+v-2,w,4);B('#f49b53',x-10,y+h+7,w+20,5)
}
function roof(x,y,w,h,k){
 tr(x,y,w/1000,h/200)
 D('#1c1729','M-30 143Q57 179 130 3L869 0Q920 157 1030 136L980 202L13 202Z');
 for(let i=0;i<5;i++){
 let a=i*33,b=120-i*27,d=761+i*54;
 P(i%2?'#3b3040':'#322637',b,a,b+d,a,b+d+26,a+36,b-26,a+36);
 for(let j=0;j<38;j++){let u=b+j*d/38,v=u+(j/38-.5)*55;
 S(i%2?'#211c2d':'#1b192b',10,u,a+1,v,a+34);S('#715045',3,u+4,a+1,v+4,a+34);O('#181626',v,a+34,10,5);S('#ad6b46',1,v-7,a+35,v+7,a+35)}
 }
 D('#151429','M-34 126Q20 163 220 164L815 164Q991 162 1032 119L996 177Q908 190 806 190L142 190Q48 188 -10 175Z')
 C('#ef9a4e',5,'M-33 125Q20 163 220 164L815 164Q991 162 1032 119');C('#2e2032',18,'M90 -18Q112 0 164 0L841 0Q900 -2 918 -24');C('#ffb347',4,'M90 -27Q112 -9 164 -9L841 -9Q900 -11 918 -33')
 for(let j=0;j<31;j++){let a=j*32+16;B('#643232',a,187,19,19);B('#ac4e2c',a,188,11,16)}
 end()
}
function house(x,y,w,h,k,p){
 if(p<.003)return;
 tr(x,y,w/1000,h/700);
 if(p<.999){
 let l=(1-p);
 P('#451b31a6',0,0,1000,0,1000+490*l,180*l,490*l,180*l);
 P('#ffc873',0,0,1000,0,1000+95*l,31*l,95*l,31*l);
 S('#ffe7a7',6,0,1,1000,1);
 }
 c.transform(1,0,-.67*(1-p),p,0,0)
 B(G(-530,0,'#492338','#d06e38','#87412f'),34,-540,932,540);
 B('#361c2d',43,-541,914,91);B('#211627',37,-85,927,85);
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){let a=44+i*99+j%2*18,b=-79+j*27;B((i+j)%3?'#503039':'#573a40',a,b,95,24);B('#8c5042',a,b,95,2)}
 for(let i=0;i<62;i++){let a=50+R(i+30)*845,b=-406+R(i+17)*299;B('#6823364a',a,b,14+R(i)*48,9)}
 let door=s(16.65,17.89),light=k?door:0;
 B('#251426',330,-421,340,421);B(G(-405,0,'#ff9127','#ffdb65','#ffffcf'),345,-405,310,405);
 if(k){
 glow(500,-160,203,'#fffcd0e0');B('#ffed91',388,-377,225,14);B('#ffc251',386,-301,221,10);B('#ffc251',405,-365,11,245);B('#ffc251',566,-365,12,245)
 }
 for(let n of [-1,1]){
 tr(500+n*156,0,-n*(1-light*.77),1);c.transform(1,-.34*light,0,1,0,0);
 B('#51212b',0,-402,155,402);B('#853626',7,-391,141,382);
 for(let i=0;i<4;i++){B('#672331',11+34*i,-389,3,374);B('#a74a2c',15+34*i,-389,2,374)}
 B('#4b202b',13,-376,127,148);for(let i=0;i<6;i++)B('#873026',20+20*i,-366,8,127)
 O('#341827',124,-181,17);O('#ea9b41',124,-181,10);C('#f0aa44',4,'M125 -180a12 12 0 1 1 -1 0');end()
 }
 for(let a of [98,721]){windowPane(a,-363,181,228,k);B(wine,a-22,-111,224,22)}
 for(let a of [51,301,675,920]){B('#2a192b',a,-475,34,475);B('#8c3022',a+4,-463,19,434);B('#e07931',a+4,-463,4,434);B('#572637',a-9,-46,52,46);B('#bd613b',a-10,-49,54,7)}
 for(let i=0;i<14;i++){B('#732f2c',70+i*62,-495,34,42);B('#d17134',71+i*62,-493,14,37)}
 B('#422032',46,-445,905,13);B('#ffad4c',46,-448,905,4);
 roof(0,-712,1000,218,k)
 for(let a of [251,748])lantern(a,-421,.93)
 B('#382034',28,-10,944,26);B('#bc603e',28,-11,944,6)
 if(p<.94){fade(1-s(.15,.94,p));P('#371934',24,0,24,-513,-24,-590,130,-721,874,-721,1024,-590,965,-500,965,0);S('#ffe8a1',6,23,-540,983,-540);S('#ffab4d',3,30,-7,963,-7);end()}if(light>0){fade(light);glow(500,-125,339,'#ffb031a9');end()}
 end()
}

function sky(p){
 B(G(0,670,'#da5537','#ffab47','#ffdf84','#fffac1'),-360,-320,2600,1640);
 glow(469,369,410,'#fff987c9');O('#fffbd0',469,369,119);
 for(let i=0;i<21;i++){let x=R(i)*1200-100+t*3,y=R(i+17)*453;P('#fff6a965',x,y,x+168,y-9,x+216,y-4,x+326,y,x+213,y+3,x+22,y+5)}
 for(let j=0;j<4;j++){
 let f=['#ffb64e','#ef8740','#c25132','#963541'][j]
 for(let i=-9;i<27;i++){let x=i*97,y=440+j*54+sin(i*.81+j)*54+R(i+j)*27;P(f,x-155,750,x-130,y+64,x-70,y+42,x,y,x+56,y+12,x+123,y+87,x+222,750)}
 }
 for(let i=0;i<14;i++){let x=-120+i*91,y=572-R(i)*71;
 B('#993836',x,y,107,180);P('#7b3438',x-11,y,x+27,y-23,x+82,y-22,x+118,y)
 for(let j=0;j<5;j++)B('#ffbc49',x+j*17+3,y+15,7,17)}
 for(let i=0;i<6;i++){let w=7+4*cos(t*6+i);tr(301+44*i+38*(t-15),274-28*sin(i*4)-35*i+sin(t+i)*5,.75+i*.06);S('#532533',3,-16,-w,-5,-6,0,0,7,-8,17,-w);end()}
}
function lanes(){
 B(G(602,1140,'#ffd977','#ffac43','#c85837','#712b39'),-270,602,2460,720);
 for(let j=0;j<13;j++){
 let a=pow(1.236,j),y=599+42*(a-1),b=42*a*.236;
 for(let i=-27;i<46;i++){let x=490+(i+j%2*.4)*39*a;if(x< -940||x>2250)continue;
 P(['#812a383b','#ffee873d','#f02f1c2c','#ff954c5e'][Math.floor(4*R(j*42+i))],x,y,x+39*a-3,y,x+(x-490)*.236+48*a-3,y+b-2,x+(x-490)*.236+2,y+b-2);
 S('#fffbbd44',1.2,x,y+1,x+26*a,y+1)}
 }
 P('#fff8a446',447,610,567,610,887,1190,101,1190);
 P('#31152b83',-230,700,365,696,97,1190,-229,1190);
 P('#3c183263',658,711,2054,747,2317,1201,1559,1201);
 for(let i=0;i<128;i++){let x=R(i)*1920,y=648+R(i+381)*519;tr(x,y,(y-534)/480,.7,R(i+98)*3);P(i%3?'#ffb532':'#b63b24',-15,0,-2,-6,13,0,2,5);end()}
}
function town(v){
 let edge=-50+1170*s(12.19,13.25);
 c.save();c.beginPath();c.rect(-500,-600,2900,edge+600);c.clip();sky(v);lanes();end();
 if(edge<1118){B('#fff2a5',-160,edge-10,2300,11);B('#ffebb18c',-160,edge,2300,19)}
 if(t<12.72)return;
 for(let i=0;i<4;i++){
 let d=pow(1.75,i),p=s(12.29+.16*i,14.1+.37*i);
 house(504-199*d,608+43*d,179*d,112*d,false,p);
 house(535+40*d,602+42*d,207*d,130*d,false,p)
 }
 if(v>.38){
 fade(s(.38,.8,v));
 for(let i=0;i<3;i++){
 tr(192+148*i,0,1,1);let h=179+i*128;B('#492038',-5,h,12,695-h);B('#371d33',-42,h+14,90,7);for(let x of [-36,-4,29])B('#492038',x,h+3,6,15);end()}
 C('#462335',3,'M-60 42Q43 194 156 182Q411 534 813 118');C('#462335',3,'M-80 103Q62 241 222 187Q452 580 883 191');C('#48243a',2,'M-90 239Q228 468 339 311Q569 459 842 231');end()
 }
 house(-768,923,1066,866,false,s(13.01,15.3));
 house(650,790,1140,793,true,s(13.09,15.5));
 house(1733,875,1275,1010,false,s(13.2,15.7));
 if(v>.71){
 fade(s(.71,1,v));B('#642e37',1007,802,429,34);B('#d4763c',1002,801,440,10);B('#3d1e31',969,844,505,30);B('#b54e30',969,832,505,12);
 let door=s(16.65,17.89);
 fade(door);P(G(789,1180,'#fffbbb','#ffd641c8','#ffe77516'),1087,789,1357,789,1515,1184,830,1184);
 glow(1208,751,292,'#ffe7528a');end()
 for(let a of [329,687,1523,1772]){
 tr(a,a===329?847:865,.9);O('#572136',0,0,61,10);
 for(let i=0;i<21;i++){let x=132*(R(i)-.5),y=-68-R(i+11)*105;P(i%2?'#3d3031':'#74733a',0,-38,x-9,y+31,x,y,x+11,y+24,0,-38)}
 P('#622437',-42,-67,46,-67,31,0,-27,0);P('#b24e32',-31,-67,12,-67,9,-2,-16,-2);B('#e57837',-46,-73,93,13);end()}
 end()}
}
function main(){
 let v=s(12,15.95),u=s(8.6,12.93),turn=s(3.01,4.08),returning=pulse(3.01,4.08);
 let move=(a,b)=>s(a,b),w=(a,b)=>pulse(a,b);
 let x=475+326*(move(.66,1.36)+move(1.99,2.67))-652*turn+326*(move(4.89,5.7)+move(6.23,7.02))-100*move(12.8,15.9)+193*move(17.66,18.84),y=701+62*returning-40*move(3,4)+241*v-111*move(17.66,18.84);
 let walk=w(.66,1.36)+w(1.99,2.67)+returning+w(4.89,5.7)+w(6.23,7.02)+w(12.81,15.83)+w(17.66,18.84);
 let bend=.17*(1-move(.15,.27))+.98*(w(-.1,.76)+w(1.29,2.05)+w(2.56,3.27))+.95*w(16.79,17.82);
 let pour=move(3.64,4.1)*(1-move(12.09,12.65)),z=1.18+.52*v-.16*move(17.66,18.83);
 tr(960,540,1.065+.075*v);c.translate(-960,-540-23*v);
 if(v<1)field(u);
 if(v>0){town(v)}
 fade(1-v);P('#14204387',x-38,y,x+130,y-127,x+154,y-183,x+201,y-219,x+263,y-202,x+219,y-165,x+177,y-137,x+47,y+3);end()
 let grow=move(8.1,12.4),flat=1-.52*grow,dx=0,dy=0;
 for(let i=0;i<3;i++){
 let planted=.19+1.29*i,water=4.19+1.32*i,seed=s(planted,planted+.29),h=s(water,water+.79),m=s(12.47,15.73);
 let a=615+326*i,b=618;
 if(!i)a+=9;
 let px=L(a,[882,1706,1416][i],m),py=L(b,[862,915,920][i],m);
 if(i===2){px-=331*s(17.72,19.07)-12*w(18.32,18.72);py-=61*s(17.81,19.05)+36*w(18.27,18.76);dx=px;dy=py}
 if(t<water+.8){fade(1-h);O(black,a,b-(1-seed)*41,seed*16,seed*13);
 for(let j=0;j<11;j++){let p=cl((t-planted-.1)/.37);O('#fae59c',a+(R(j)-.5)*112*p,b-sin(p*pi)*(25+R(j+23)*43),5*sin(pi*p))}end()}
 if(h>0){
 let scale=[1.26,1.02,1.62][i]*h,skew=(.46+grow*1.8)*(1-m);
 if(i===2)scale*=1-.23*m;if(i===1)scale*=1+.74*m;
 if(m>0){fade(m);O('#311629ac',px+17,py,101+82*(i===1),13);end()}
 tr(px,py,scale,scale*L(.81*flat,[1.02,1.46,1][i],m));c.transform(1,0,-skew,1,0,0);
 let lit=m>.59;
 if(!i)chair(lit);else if(i===1)tree(lit);else {c.scale(cos(pi*s(18.465,18.577)),1);dog(m,lit,w(17.72,19.07));}
 end()
 }
 }
 let kx=1194,ky=897,assemble=s(15.97,16.57);
 for(let j=0;j<17;j++){
 let a=7.53+j*.295,b=cl((t-a)/1.28);if(b<=0)continue;
 let start=1390+grow*174,xx=L(start,L(x+55+R(j)*98,kx+j*4,assemble),b),yy=L(529+grow*35,L(y+R(j+1)*18,ky,assemble),b)-158*sin(pi*b);
 tr(xx,yy,1-assemble,1-assemble,b*12+j);P(black,-8,-5,7,-3,9,2,0,7,-6,2);end()
 }
 if(t>16&&t<17.32){fade(assemble);let yy=ky-84*w(16,16.68);
 glow(kx+26,yy,92,'#ffdf65ca');key(kx,yy,-.13-5*(1-assemble)+.23*s(17.15,17.32),1.28-.18*s(17.15,17.32));end()}
 if(pour>0){
 let target=x+140;
 for(let j=0;j<38;j++){
 let b=(R(j)+t*(1.43+.6*grow))%1,a=x+174+(R(j+1)-.5)*(4+11*b),yy=y-132+12*sin(6*t)-abs(sin(t*10))*walk*9;
 let xx=L(a,target+16+(R(j+18)-.5)*65,b)+18*sin(b*pi),zz=L(yy,630,b*b);
 fade(pour**6);S('#c8ffff',3.8,xx,zz,xx+1,zz-9);end()
 }
 }if(v>0){fade(v);P('#20152df4',x-36,y-14,x+46,y-7,x+131,1131,x-213,1148);if(t>18.4){fade(s(18.4,19));tr(dx,dy-8,-1.28,-1.07);c.transform(1,0,.26,1,0,0);dog(0,false,0);end();end()};O('#1b1225',x,y,85,14);end()}
 person(x,y,z,walk,bend,pour,turn,-.14*v+.19*bend)
 if(v>.8){
 fade(s(.8,1,v));
 for(let i=0;i<54;i++){let x=((R(i)*2200-(t-15)*(29+26*R(i+18))+2200)%2200)-140,y=(R(i+32)*1300+(t-15)*52)%1300-120;
 if(i%3){glow(x,y,15,'#ffe78396');O(cream,x,y,R(i+119)*3)}else{tr(x,y,.75,cos(t*4+i),t*2+i);P(i%2?'#eb4c14':'#ffb42b',-11,0,-3,-5,10,0,-3,5);end()}}
 end()}
 end();
 let flash=pulse(12.02,13.34);if(flash>0){fade(flash*.96);B('#fff8d8',0,0,1920,1080);end()}
 paper()
}
window.drawFrame=(ctx,time,W,H)=>{c=ctx;t=Math.min(time,19.8);c.scale(W/1920,H/1080);c.lineJoin='round';c.lineCap='round';main()}
})();
