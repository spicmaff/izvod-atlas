// Natural Earth 1:110m land · orthographic projection and pixel relief
const globe=(()=>{
 const pi=Math.PI,rad=pi/180,{sin,cos,sqrt,round,floor,abs,max,min}=Math;
 const W=1440,H=720,N=246,ctr=N/2;
 let base,nu=3456;
 function rnd(){nu=(nu*16807)%2147483647;return nu/2147483647}
 function build(){
 let tex=document.createElement('canvas');tex.width=W;tex.height=H;
 let g=tex.getContext('2d');g.fillStyle='white';
 for(const poly of LAND){g.beginPath();for(let [x,y] of poly)g.lineTo((x+1800)*.4,(900-y)*.4);g.fill()}
 let data=g.getImageData(0,0,W,H).data;
 let noise=new Float32Array(W*H),mask=new Uint8Array(W*H),a=new Uint8ClampedArray(W*H*3);
 for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3]>95;
 for(let step of [64,32,16,8,4,2,1]){
 let m=Math.ceil(W/step)+1,t=Float32Array.from({length:m*(2+Math.ceil(H/step))},()=>rnd()-.5)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let i=floor(y/step)*m+floor(x/step),u=x%step/step,v=y%step/step;
 noise[y*W+x]+=((t[i]*(1-u)+t[i+1]*u)*(1-v)+(t[i+m]*(1-u)+t[i+m+1]*u)*v)*(step==1?.34:1)
 }}
 for(let i=0;i<mask.length;i++){
 let x=i%W,y=floor(i/W),lat=abs(y-H/2),z=noise[i],h=mask[i],coast=0;
 for(let d of [1,-1,W,-W,2,-2,2*W,-2*W,5,-5,W*5,W*-5])if(mask[i+d]!=h)coast+=abs(d)==1||abs(d)==W?2:1;
 let grad=noise[i+W+1]-noise[i-W-1]||0, v=round((z+grad*.89+rnd()*.12)*3)/3;
 let rgb=h?[95+v*20,139+v*30,137+v*17]:[30+v*5,48+v*8,77+v*11];
 if(h&&lat+v*15>255)rgb=[126+v*26,167+v*30,185+v*26];


 for(let k=0;k<3;k++)a[3*i+k]=rgb[k]+(h?[14,9,5]:[1,6,6])[k]*coast
 }
 base=a
 }
 let lon=-112,lat=32,zoom=1,ctx,point,cvs,down,spin=0;
 function render(){
 if(!ctx)return;
 let R=ctr*zoom,az=lat*rad,l=lon*rad,A=sin(az),B=cos(az);
 let img=ctx.createImageData(N,N),d=img.data;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 let x=(i+.5-ctr)/R,y=(ctr-.5-j)/R,r=x*x+y*y;
 if(r>=1)continue;
 let z=sqrt(1-r),b=Math.asin(y*B+z*A),a=l+Math.atan2(x,z*B-y*A),u=(a/pi*.5+1.5)%1*W,v=(.5-b/pi)*H;
 let o=3*(floor(u)+W*floor(v)),p=(j*N+i)*4,grid=(abs(u-80*round(u/80))<.64||abs(v-80*round(v/80))<.64)?6:0;
 let light=.59+.51*z+.32*y-.35*x,air=(1-z)**3.6*(1.4+y*.45-x*.2),night=max(0,1-light),edge=z<.15?(.15-z)*680:0;
 d[p]=base[o]*light+38*night+air*53+grid+edge;
 d[p+1]=base[o+1]*light+10*night+air*72+grid+edge;
 d[p+2]=base[o+2]*light+42*night+air*91+grid+edge;
 const c=shade(d[p],d[p+1],d[p+2]);d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=255;
 }
 if(zoom>1){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)if((i-ctr+.5)**2+(j-ctr+.5)**2>=ctr*ctr)d[(j*N+i)*4+3]=0
 }
 ctx.putImageData(img,0,0);
 dots=[];
 for(const site of points){
  let a=site.x*rad-l,b=site.y*rad,xx=cos(b)*sin(a),yy=B*sin(b)-A*cos(b)*cos(a),zz=A*sin(b)+B*cos(b)*cos(a);
  if(zz<.03||(xx*xx+yy*yy)*zoom*zoom>.992)continue;
  const u=round(ctr+xx*R),v=round(ctr-yy*R);dots.push([u,v,site.i]);
  if(site.i===chosen)continue;
  let lit=distribution||homeSites.has(site.i),sz=saved.families?site.family?2:1:lit?3:zoom>1.8||PLACES.has(site.i)?2:1;
  ctx.fillStyle=lit?'#151521':'#15152172';ctx.fillRect(u-1,v-1,sz+2,sz+2);
  ctx.fillStyle=saved.families?familyTone(site.family):lit?'#ffcd81':PLACES.has(site.i)?'#ffcd81':site.has.length?'#dcdfdc':'#8c8ea0';ctx.fillRect(u,v,sz,sz)
 }
 let c=dots.find(d=>d[2]==chosen);
 point.hidden=!c;
 if(c){point.style.left=100*c[0]/N+'%';point.style.top=100*c[1]/N+'%'}
 }
 let chosen=110,dots=[],moved=false,points=[];
 function center(id=chosen,anim=true){
  chosen=id;let loc=DATA.sites[id];if(!loc)return;
  let tx=loc.x,ty=loc.y-3,dx=(((tx-lon)%360)+540)%360-180,s=lon,q=lat,k=++spin,n=0;
  if(reduced()||!anim){lon=tx;lat=ty;return render()}
  function mov(){if(k!=spin||!cvs.isConnected)return;let a=1-(1- ++n/21)**3;lon=s+dx*a;lat=q+(ty-q)*a;render();if(n<21)requestAnimationFrame(mov)}mov()
 }
 function near(e){
  let r=cvs.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*N,y=(e.clientY-r.top)/r.height*N,i,dist=13**2;
  for(let [a,b,k] of dots){let d=(a-x)**2+(b-y)**2;if(d<dist){dist=d;i=k}}
  return i
 }
 function init(id){
 points=distribution?distribution.rows.map(t=>DATA.sites[t.i]):[...SITES.filter(o=>!PLACES.has(o.i)),...SITES.filter(o=>PLACES.has(o.i))];zoom=1;
 if(!base)build();cvs=document.querySelector('#earth');ctx=cvs.getContext('2d');point=document.querySelector('#marker');
 cvs.onpointerdown=e=>{spin++;moved=false;down=[e.clientX,e.clientY,lon,lat];cvs.setPointerCapture(e.pointerId)};
 cvs.onpointermove=e=>{if(!down){
  const i=near(e),t=document.querySelector('.tip');if(!t)return;
  t.hidden=!i;cvs.style.cursor=i?'pointer':'grab';
  if(i){let r=cvs.getBoundingClientRect();if(t.dataset.for!=i){t.dataset.for=i;t.innerHTML=scene(i)+'<span>'+esc(DATA.sites[i].n)+'</span>'+(saved.families?'<small>'+esc(DATA.sites[i].family||'Без привязки')+'</small>':'');paintAll(t)}t.style.left=Math.max(0,Math.min(r.width-140,e.clientX-r.left-28))+'px';t.style.top=Math.max(-28,e.clientY-r.top-126)+'px'}
  return
 }
 if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<4&&!moved)return;
 moved=true;document.querySelector('.tip').hidden=true;
 let v=132/cvs.clientWidth/zoom;lon=down[2]-(e.clientX-down[0])*v;lat=min(89,max(-89,down[3]+(e.clientY-down[1])*v));render()};
 cvs.onpointerleave=()=>{let t=document.querySelector('.tip');if(t)t.hidden=true};
 cvs.onlostpointercapture=cvs.onpointercancel=()=>down=null;
 cvs.onpointerup=e=>{let i=near(e);if(!moved&&i){document.querySelector('.tip').hidden=true;preview(i)}down=null};
 cvs.onwheel=e=>{e.preventDefault();zoom=min(6,max(1,zoom-e.deltaY*.0025));render()};
 cvs.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();lon+=e.key=='ArrowLeft'?-6:e.key=='ArrowRight'?6:0;lat=min(89,max(-89,lat+(e.key=='ArrowUp'?6:e.key=='ArrowDown'?-6:0)));render()};
 center(id,false)
 }
 return {read:()=>({lon,lat,zoom}),restore:p=>{if(p&&[p.lon,p.lat,p.zoom].every(Number.isFinite)){spin++;lon=p.lon;lat=min(89,max(-89,p.lat));zoom=min(6,max(1,p.zoom));render()}},init,center,render,zoom:d=>{zoom=min(6,max(1,zoom+d));render()}}
})();
