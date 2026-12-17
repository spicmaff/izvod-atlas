// Извод. Рисунок в исходном разрешении 360 × 192, без внешних изображений.
function hearthArt(canvas,kind,t=0,opt={}){
 const c=canvas.getContext('2d',{alpha:false}),W=360,H=192;
 c.imageSmoothingEnabled=false;
 const ink='#0e101e',deep='#18192d',rock='#28283d',dim='#413343',wood='#57363a',log='#342335',rust='#95503c',gold='#de8650',light='#ffd78c',ice='#9ab4c3',snow='#ffe7ac',lake='#344866',blue='#516482',vio='#64546b';
 let seed=3849412,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),r=n=>Math.floor(rand()*n);
 function R(x,y,w,h,f){c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))}
 function L(x,y,u,v,f,w=1){let d=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));for(let i=0;i<=d;i++)R(Math.round(x+(u-x)*i/d),Math.round(y+(v-y)*i/d),w,w,f)}
 function O(x,y,w,h,f){for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(Math.max(0,1-j*j/(h*h))));R(x-a,y+j,2*a+1,1,f)}}
 function P(p,f){for(let y=Math.min(...p.filter((_,i)=>i%2));y<=Math.max(...p.filter((_,i)=>i%2));y++){
 let z=[];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){if((p[i+1]>y)!==(p[j+1]>y))z.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]))}
 z.sort((a,b)=>a-b);for(let i=0;i<z.length;i+=2)R(z[i],y,z[i+1]-z[i]+1,1,f)}}
 function glow(x,y,w,col){let g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');R(x-w,y-w,w*2,w*2,g)}
 function star(x,y,f=snow,a=2){R(x-a,y,a*2+1,1,f);R(x,y-a,1,a*2+1,f);R(x-1,y-1,3,3,f);R(x,y,1,1,'#fffada')}
 function tree(x,y,h,f,b){L(x,y,x,y-h,f,Math.max(1,Math.floor(h*.043)));for(let i=3;i<h-2;i+=Math.max(2,Math.floor(h/13))){let w=Math.floor(i*.24*(.65+rand()*.45))+1;P([x,y-h+i-h*.16,x-w,y-h+i,x+1,y-h+i-2,x+w,y-h+i],f);if(b){L(x-1,y-h+i-h*.09,x-w,y-h+i,b);L(x+1,y-h+i-2,x+w,y-h+i,b)}}}
 function flame(x,y,w){
 glow(x,y-w*.62,w*5,'#ff853043');O(x,y+3,w+5,3,ink);
 for(let i=0;i<9;i++){let u=x-w+i*w/4;L(u,y+2,u+4,y-2,i%2?rust:wood,3);R(u,y,2,1,gold)}
 for(let i=0;i<7;i++){let u=x-w*.75+i*w/4,h=w*(.6+.7*Math.sin(i*.6)+.28*Math.sin(i*9+t*.72)),s=u+Math.sin(t*.7+i)*3;P([u-w*.35,y,u+1,y-h*.68,s,y-h,u+w*.31,y-h*.38,u+w*.3,y],i%2?gold:'#f15c29');P([u-2,y,u,y-h*.58,u+3,y],light)}
 for(let i=0;i<20;i++){let a=(i*17+t*1.35)%(w*3);R(x+Math.sin(i*31+a*.15)*w*.8,y-a,1,1,i%3?light:gold)}
 glow(x,y-w*.6,w*1.8,'#ff99385b')
 }
 function bird(x,y,s){c.save();c.translate(x,y);c.scale(s,s);L(-3,-4,-1,0,ink);L(2,-4,4,0,ink);O(-1,-10,6,8,ink);P([-5,-13,-13,-3,-5,-5,-11,-1,1,-7],ink);O(3,-17,5,4,ink);P([6,-19,14,-16,6,-15],ink);L(1,-21,6,-21,blue);L(-4,-13,-8,-7,lake);L(-2,-12,-6,-7,rock);R(5,-18,1,1,t%39===0?deep:light);c.restore()}
 function moon(x,y){glow(x,y,36,'#ffedb431');O(x,y,11,11,snow);O(x-4,y-3,10,10,'#273354')}
 function night(mx=279,my=29,h=118){
 R(0,0,W,H,'#151931');for(let i=0;i<12;i++)R(0,i*10,W,10,['#151931','#1c213b','#212b48','#273354','#2f3c5b','#374664','#434e6b','#555372','#655976','#806274','#a67573','#c98675'][i]);
 for(let i=0;i<274;i++){let x=r(W),y=r(88);R(x,y,1,1,i%11?blue:ice);if(i%29===0)star(x,y,(t+i)%35<12?light:ice,1)}
 moon(mx,my);
 for(let i=0;i<42;i++){let x=r(W),y=56+r(44);R(x,y,6+r(33),1,rand()<.5?'#b8a2a128':'#e2af942c')}
 for(let a=0;a<3;a++){
 let y=0,vel=0;for(let x=0;x<W;x++){let u=h-20+a*10+8*Math.sin(.046*x+a*9)+5*Math.sin(.12*x+a*4)+13*Math.cos(x*.023+a*7);
 vel=.55*vel+(rand()-.5)*1.6;y+=vel-y*.14;R(x,u+y,1,75,[blue,lake,rock][a]);if(!a&&u<h-26)R(x,u+y,1,r(6)+1,'#798398')}
 }
 R(0,h,W,H-h,'#273551');for(let i=0;i<450;i++){let y=r(H-h);R(r(W),h+y,r(9)+1,1,[lake,deep,'#475376'][i%3]);if(i%5===0)R(mx-6+(r(21)-10)*(.4+y/49),h+y,2+r(11),1,i%15?blue:'#b6a398')}
 for(let j=0;j<52;j++){let x=r(W);tree(x,h-2,4+r(10),deep)}
 }
 function snowing(){for(let i=0;i<63;i++)R((r(W)+Math.sin(t*.08+i)*4),(r(H)+t*(.33+i%4*.19))%H,1,1,ice)}
 function cabin(){
 R(0,0,W,H,ink);
 for(let y=4;y<145;y+=13){R(0,y,W,12,log);R(0,y+1,W,2,dim);for(let j=0;j<34;j++)R(r(W),y+2+r(10),r(26),1,j%2?'#221a2b':wood)}
 for(let y=145;y<H;y+=7){R(0,y,W,6,y<151?log:wood);R(0,y,W,1,rust);for(let i=0;i<12;i++)R(r(W),y+r(6),r(40),1,log)}
 for(let x=0;x<390;x+=45)L(x,145,x+(x-180)*.25,H,ink,2);
 for(let x of [6,126,230,349]){R(x,0,13,146,ink);R(x+2,0,9,142,log);R(x+3,0,1,140,wood)}
 // Window in the back wall
 O(185,65,47,45,ink);R(138,64,95,67,ink);O(185,65,43,41,wood);R(142,64,87,63,wood);
 c.save();c.beginPath();c.arc(185,66,39,Math.PI,0);c.lineTo(224,122);c.lineTo(146,122);c.closePath();c.clip();night(201,51,98);snowing();tree(152,125,58,deep,blue);tree(217,133,43,deep,blue);c.restore();
 R(183,22,4,104,ink);R(146,69,79,4,log);R(146,69,79,1,blue);R(134,122,102,9,ink);R(135,122,100,2,'#ac7860');R(139,125,92,3,wood);bird(166,122,2);
 // Mantel and masonry
 R(31,0,72,97,ink);for(let y=0;y<77;y+=8)for(let x=33;x<100;x+=15)R(x,y,13,7,[dim,log,wood][r(3)]);
 R(18,76,101,70,deep);for(let j=0;j<8;j++)for(let i=0;i<6;i++)R(20+i*16,78+j*8,15,7,[dim,log,wood][r(3)]);
 O(68,111,30,21,ink);R(38,109,61,34,ink);R(15,143,108,6,ink);R(15,143,108,2,rust);
 R(14,72,109,10,ink);R(14,72,109,3,rust);R(17,75,103,4,wood);
 // Framed star map
 R(44,23,49,42,ink);R(46,25,45,38,rust);R(48,27,41,34,deep);
 for(let i=0;i<48;i++)R(51+r(35),29+r(30),1,1,blue);
 constellation(52,37,.21,7);R(29,58,5,14,light);R(27,69,9,3,rust);R(31,54,1,4,light);glow(31,55,17,'#ffae5377');
 for(let i=0;i<3;i++){R(95,69-i*4,17+i*2,3,[rust,blue,log][i]);R(97,69-i*4,12,1,gold)}
 flame(68,139,20);
 for(let i=0;i<7;i++){let x=112+(i%3)*8,y=143-Math.floor(i/3)*8;O(x,y,5,5,ink);O(x,y,4,4,wood);O(x-1,y,2,2,rust)}
 // Bookcase
 R(251,28,92,118,ink);R(253,29,87,4,rust);R(255,34,4,110,wood);R(335,34,4,110,wood);
 for(let y of [59,88,117,144]){R(248,y,98,5,wood);R(248,y,98,1,rust);let x=261;while(x<327){let h=12+r(11),w=3+r(5);R(x,y-h,w,h,[wood,dim,blue,rock,rust,log,log][r(7)]);R(x,y-h+2,w,1,r(4)?rust:gold);if(w>4)R(x+2,y-h+5,1,h-8,dim);R(x,y-3,w,1,log);x+=w+1}}
 for(let x of [270,291,318]){O(x,22,6,6,log);R(x-4,14,9,5,wood);R(x-5,13,11,2,rust);R(x+3,19,1,4,rust)}
 for(let i=0;i<6;i++){R(0,i*3,W,3,[ink,log,wood,log,ink,'#151220'][i])}
 for(let x of [5,125,223,341]){R(x,0,14,26,ink);R(x,1,12,22,log);R(x+1,17,10,3,wood)}
 // patterned rug
 P([33,156,146,156,163,192,3,192],log);for(let i=0;i<4;i++){let y=157+i*9;L(35-i*7,y,143+i*4,y,rust,2);for(let x=40-i*7;x<138+i*4;x+=13){P([x,y+5,x+4,y+2,x+8,y+5,x+4,y+8],i%2?wood:rust);R(x+4,y+4,1,2,gold)}}
 glow(66,144,63,'#e574353e');
 // Writing desk and oil lamp
 R(175,161,10,31,ink);R(321,161,11,31,ink);R(173,164,161,9,log);P([185,133,320,133,347,163,164,163],rust);
 for(let i=0;i<54;i++)R(190+r(127),134+r(28),3+r(13),1,i%3?wood:gold);R(164,163,184,6,log);R(164,162,184,3,gold);
 for(let j=0;j<3;j++){R(296+j*2,148-j*6,33,6,[log,deep,wood][j]);R(298+j*2,149-j*6,28,3,'#bf865d')}
 P([223,138,246,141,268,138,274,157,246,160,215,156],wood);P([223,136,246,139,268,136,273,154,246,157,216,154],light);L(246,139,246,156,rust);
 for(let j=0;j<5;j++){L(225,140+j*3,241,142+j*3,rust);L(252,142+j*3,264,140+j*3,rust)}
 R(279,140,10,9,ink);R(281,137,6,4,ink);P([284,139,292,116,304,110,298,128],ice);L(283,141,300,116,wood);
 R(195,114,15,26,ink);R(197,116,11,20,light);R(199,120,7,13,snow);R(193,112,19,4,wood);R(198,107,9,5,ink);R(192,139,21,4,log);glow(202,126,50+Math.sin(t*.51)*2,'#ffb34e99')
 }
 const seven=[[0,0],[24,3],[41,11],[61,12],[72,32],[99,34],[108,13]];
 function constellation(x,y,s,n){let last;for(let [u,v] of seven.slice(0,n)){u=x+u*s;v=y+v*s;if(last)L(...last,u,v,s<1?blue:'#626583');if(s<1)R(u,v,1,1,light);else{star(u,v,light,2);glow(u,v,9,'#ffda7552')}last=[u,v]}}
 function people(x,y,d){
 c.save();c.translate(x,y);c.scale(d,1);
 O(-3,-22,5,6,ink);R(1,-22,3,3,ink);P([-8,-19,-1,-18,5,-12,13,-8,15,-1,-11,0],ink);L(2,-14,10,-10,wood,2);L(2,-23,2,-20,gold);R(-1,-18,4,1,rust);L(-9,-12,-10,-3,rock,2);c.restore()
 }
 function yurta(x,y,s){c.save();c.translate(x,y);c.scale(s,s);R(-24,-14,48,14,dim);P([-27,-14,-7,-24,7,-24,27,-14],ice);P([-26,-13,-7,-22,6,-22,25,-13],vio);R(-7,-25,14,3,rock);R(-24,-14,48,2,lake);R(-23,-4,45,2,wood);R(4,-11,7,11,light);R(4,-11,4,11,wood);glow(10,-6,16,'#ffc05656');for(let j=0;j<7;j++)R(3*Math.sin(j+t*.12)-j*1.4,-27-3*j,3+j,2,'#9b93ab60');c.restore()}
 function camp(){
 night(287,35,111);constellation(87,21,1.18,opt.n??7);
 P([0,105,66,112,149,137,264,128,360,104,360,192,0,192],deep);
 for(let i=0;i<52;i++){let x=r(360);if(x<108||x>266)tree(x,127+r(20),r(38)+10,rock,lake)}
 if(opt.away){for(let i=0;i<8;i++){let x=15+i*11,y=119+r(13);R(x,y-13,13,14,log);P([x-3,y-13,x+6,y-23,x+16,y-13],deep);R(x+3,y-9,3,4,light)}}
 else {yurta(51,129,.8);yurta(96,133,1.22)}
 for(let i=0;i<115;i++){let x=r(360),y=139+r(52);R(x,y,r(9)+1,1,x>90&&x<255?dim:rock)}
 O(179,166,91,16,log);O(179,166,57,9,wood);glow(180,150,78,'#f195332a');
 for(let x of [12,26,312,346,361])tree(x,177,76+r(70),ink,rock);
 people(127,162,1);people(138,173,1);people(225,164,-1);flame(181,162,17);
 P([0,151,124,187,203,191,360,157,360,192,0,192],ink);
 for(let i=0;i<75;i++){let x=r(W),y=194-30*Math.abs((x-180)/180)+r(10);L(x,y,x+r(8)-4,y-r(10),ink)}
 }

 function hay(){
 night(73,31,104);
 for(let y=107;y<192;y++){R(0,y,360,1,y<123?rock:y<144?dim:y<164?wood:log);for(let n=0;n<10;n++){let x=r(360);R(x,y,2+r(15),1,r(2)?wood:log)}}
 for(let i=0;i<45;i++){let x=r(360);if(x<134||x>266)tree(x,117+r(5),r(26)+5,deep,lake)}
 for(let i=0;i<6;i++){let x=21+14*i,y=r(7)+104;R(x,y,13,12,log);P([x-2,y,x+6,y-8,x+15,y],deep);R(x+3,y+3,3,4,light);glow(x+3,y+4,7,'#ffaa552c')}
 L(0,167,359,148,wood,14);L(0,168,359,149,rust,2);
 O(210,160,79,4,log);
 for(let x of [165,203]){O(x,149,12,12,ink);O(x,149,10,10,rust);O(x,149,8,8,log);for(let j=0;j<4;j++)L(x+7*Math.cos(j*.8),149+7*Math.sin(j*.8),x-7*Math.cos(j*.8),149-7*Math.sin(j*.8),rust);O(x,149,2,2,gold)}
 L(202,132,253,140,ink,3);P([147,122,217,122,211,142,154,142],rust);
 O(181,120,31,13,gold);O(184,111,20,10,gold);
 for(let i=0;i<182;i++){let x=154+r(53),y=121+r(9)-Math.sin((x-154)*.059)*20;L(x,y,x-5+r(14),y+5,i%2?light:rust)}
 for(let i=0;i<3;i++){R(149+2*i,123+6*i,69-4*i,4,wood);R(149+2*i,123+6*i,69-4*i,1,gold)}
 // horse
 O(251,132,17,8,ink);P([254,130,263,112,270,115,268,131,259,137],ink);O(271,117,6,5,ink);L(272,116,280,122,ink,4);L(268,115,267,109,ink,2);L(271,116,273,110,ink);R(272,116,1,1,light);L(235,127,226,145,ink,3);
 for(let i=0;i<4;i++){let x=238+i*7;L(x,135,x+(i%2?5:-4),145,ink,3);L(x+(i%2?5:-4),145,x+(i%2?3:-6),157,ink,2)}
 L(250,126,262,118,rust);L(249,125,252,139,rust,2);L(262,118,277,122,rust);
 for(let j=0;j<57;j++){let x=r(360),y=179+r(14);L(x,y,x+r(8),y-6-r(18),deep,2);L(x+3,y-9,x+5,y-14,rust,2)}
 let p=opt.p??.45;
 for(let j=0;j<365;j++){let d=rand(),x=155-d*150,ax=-12+d*394,y=124+Math.min(1,d*3)*44+r(12)-7,ay=83-64*d+Math.sin(d*7)*17+(r(21)-10)*Math.sin(d*3);
 let u=x*(1-p)+ax*p,v=y*(1-p)+ay*p+Math.sin(j+t*.16)*p;R(u,v,1+r(3)*(1-p),1,j%3?light:gold);if(j%28===0&&p>.38)star(u,v,snow,1)}
 }
 function quake(){
 night(55,30,116);let bull=opt.bull,y=140+Math.round(1.7*Math.sin(t*.23)),h=opt.move||0,x=180,base=bull?54:y-27;
 R(0,131,360,61,deep);for(let n=0;n<266;n++){let x=r(360),y=131+r(60);R(x,y,2+r(9),1,y<147?lake:rock)}
 c.save();c.translate(x,y);if(!bull&&h>0)c.scale(Math.cos(h*Math.PI*2),1);
 let w=Math.sin(.21*t)*6;
 P([-51,-1,-98,-24+w,-87,-2,-98,21+w],lake);
 P([-22,-14,-50,-32,14,-19],blue);
 O(0,0,71,22,lake);O(6,-6,61,15,blue);O(5,9,59,12,'#728396');O(1,1,68,15,blue);
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){let x=-39+i*9,u=-10+j*6;L(x,u,x-2,u+2,lake);L(x-2,u+3,x,u+4,lake)}
 O(48,-6,6,6,ice);O(50,-6,4,4,ink);R(51,-8,2,2,snow);L(47,6,69,2,deep);P([-3,4,-33,22,-14,5],lake);
 c.restore();
 if(bull){
 P([130,116,143,104,197,101,220,110,226,119,164,121],dim);L(142,104,197,101,vio,2);P([150,106,167,116,201,112,187,103],rock);
 for(let i of [151,162,183,193]){L(i,86,i+(i%2?3:-1),103,wood,4);R(i,100,6,5,ink)}
 O(173,82,28,12,'#9b4a39');O(176,78,26,9,'#b85c41');L(146,78,137,97,rust,2);R(134,94,5,6,wood);
 let a=opt.side?1:-1;let u=199+a*5,v=76;
 O(u,v,11,11,rust);O(u,v+8,8,5,gold);R(u-5,v-2,2,2,ink);R(u+4,v-2,2,2,ink);
 for(let d of [-1,1]){L(u+6*d,v-6,u+16*d,v-10,light,3);L(u+16*d,v-10,u+15*d,d===a?base:base+8,light,2)}
 x=u+15*a
 }
 c.save();c.translate(x+(h>0?Math.round(Math.sin(h*21)*4):0),base-(h>0?Math.round(Math.sin(h*3.14)*6):0));
 P([-97,-25,-57,-1,0,3,69,-4,97,-25],log);
 for(let i=0;i<81;i++){let x=r(158)-79;L(x,-24,x+4,-8-r(10),r(3)?wood:dim,2)}
 R(-98,-26,197,5,'#615456');R(-98,-27,197,2,ice);
 for(let x of [-60,-53,-44,31,50,59])tree(x,-27,11+r(13),deep,lake);
 R(-22,-43,35,16,log);P([-28,-43,-5,-56,19,-43],deep);L(-28,-43,-6,-56,ice);R(-15,-39,5,6,light);R(3,-39,5,6,light);
 c.restore()
 }
 function cosmos(){
 night(307,49,147);
 let pts=opt.pts||[];
 for(let i=1;i<pts.length;i++)L(...pts[i-1],...pts[i],blue);
 pts.forEach(([x,y],j)=>{glow(x,y,j===opt.sel?21:10,'#ffc47160');star(x,y,j===opt.sel?light:ice,j===opt.sel?5:3)});
 for(let x=0;x<360;x+=6)tree(x,192,Math.floor(Math.abs(182-x)*.35)+r(27),ink,deep);
 if(!pts.length)constellation(95,42,1.3,7);
 if(kind==='weave'){bird(182,177,3);for(let j=0;j<12;j++){let a=t*.017+j*Math.PI/6;star(180+Math.cos(a)*62,92+Math.sin(a)*31,j%2?ice:light,2)}}
 }
 if(kind==='house')cabin();else if(kind==='relay'||kind==='tell')camp();else if(kind==='straw')hay();else if(kind==='quake')quake();else cosmos()
}
