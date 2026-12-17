'use strict';
// «Извод» R28. Сравнение репертуаров и отрисовка двух колец.
// Внешний адаптер принимает два открытых массива вместо внутреннего каталога.
function compare(sites,roots,options={}){
 const site=i=>sites[i];
 const marked=k=>Object.hasOwn(roots,k);
const cmp=new Intl.Collator('ru',{numeric:true}).compare,sorted=a=>[...a].sort(cmp);
const codes=i=>site(i).all.filter(marked),common=(a,b)=>a.filter(k=>b.has(k));
const group=(ks,r)=>new Set(r?ks.map(k=>roots[k]):ks);
function calculate(i,j,o){
 const left=codes(i),right=codes(j),r=o.roots;
 const clean=a=>a.filter(k=>!o.omit||(r?roots[k]!==roots[o.base]:k!==o.base));
 const A=clean(left),B=clean(right),R=new Set(B),inBoth=common(A,R);
 const EA=A.filter(k=>site(i).has.includes(k)),EB=B.filter(k=>site(j).has.includes(k));
 const commonTexts=common(EA,new Set(EB));
 const a=group(A,r),b=group(B,r),same=group(inBoth,r),paired=group(commonTexts,r);
 const inA=group(EA,r),inB=group(EB,r);
 const keys=sorted(new Set([...a,...b]));
 const rows=keys.map(k=>{
  const offers=(list)=>r?list.filter(c=>roots[c]===k):list.includes(k)?[k]:[];
  const mask=Number(a.has(k))+2*Number(b.has(k));
  return {k,mask,both:mask===3,paired:paired.has(k),double:inA.has(k)&&inB.has(k),same:same.has(k),L:offers(A),R:offers(B)};
 });
 const both=rows.filter(x=>x.both),union=rows.length;
 return {rows,both,union,n:both.length,a:a.size,b:b.size,paired:paired.size,double:both.filter(x=>x.double).length,commonTexts:commonTexts.length,left,right};
}

 if(!Array.isArray(sites)||sites.length!==2)throw new TypeError('Expected two repertoires');
 for(const {all,has} of sites){
  if(!Array.isArray(all)||!Array.isArray(has)||!all.every(k=>typeof k==='string'&&marked(k)&&typeof roots[k]==='string')||
     new Set(all).size!==all.length||!has.every(k=>all.includes(k)))throw new TypeError('Check codes and references');
 }
 if(options.omit&&!marked(options.base))throw new TypeError('Unknown base');
 return calculate(0,1,options);
}
function ring(canvas,t,idx){
 const g=canvas.getContext('2d'),n=t.rows.length,pi=Math.PI,mid=460;
 g.clearRect(0,0,920,920);if(!n)return;
 g.save();g.translate(mid,mid);
 for(let h=0;h<2;h++){
  g.lineWidth=1.5;g.strokeStyle='#4b4c62';g.beginPath();g.arc(0,0,h?303:391,0,pi*2);g.stroke();
 }
 for(let i=0;i<n;i++){
  const row=t.rows[i],a=2*pi*i/n,active=i===idx;
  g.save();g.rotate(a);
  if(active){g.fillStyle='#ff805c';g.fillRect(-6,-432,12,212);g.fillRect(-12,-446,24,16)}
  for(let h=0;h<2;h++){
   if(!(row.mask&(1<<h)))continue;
   const width=Math.min(14,(h?300:375)*2*pi/n*.68),len=row.both?68:41;
   g.fillStyle=active?'#fff7dd':row.both?'#ffc478':h?'#99b1ff':'#83d9c1';
   g.fillRect(-width/2,h?-302:-390,width,len);
   if(row.paired){g.fillStyle='#fff0d6';g.fillRect(-width/2,-396,width,7)}
  }
  g.restore();
 }
 for(let i=0;i<12;i++){
  g.rotate(pi/6);g.fillStyle='#cdc0aa';g.fillRect(-2,-418,4,10);
 }
 g.restore();
}

module.exports={compare,ring};
