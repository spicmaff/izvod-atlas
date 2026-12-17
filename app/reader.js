// Извод. Учебная редакция с тем же глобусом и рисунками, что в R28.
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const SITES=DEMO.map((s,i)=>({i:i+1,n:s.theme,x:s.x,y:s.y,has:[s.key]}));
const DATA={sites:Object.fromEntries(SITES.map(s=>[s.i,s]))},distribution=null,PLACES=new Set(),homeSites=new Set(SITES.map(s=>s.i)),saved={};
const scene=()=>'',paintAll=()=>{};
const preview=i=>i===idx+1?go('read'):go('world',i-1,1);
const key='izvod.sample.r28.1',dialog=$('dialog'),main=$('#main'),catalog='demo-28.1';
let section='world',idx=0,ep=1,notes=[],timer,busy,frame,selected=false;
try{let raw=localStorage.getItem(key);if(raw)notes=parse(raw)}catch{notify('Не удалось прочитать тетрадь. Проверьте настройки браузера.')}
const action=(a,t,ic='',style='')=>'<button data-go="'+a+'" class="'+style+'">'+(ic?I(ic):'')+t+'</button>';
const picture=(v,cover=false)=>'<canvas width="360" height="192" data-kind="'+v.art+'" data-bull="'+(+!!v.bull)+'" aria-label="'+esc(v.label)+(cover?' · иллюстрация':'')+'"></canvas>';
const label=(i,j)=>'D'+(i+1)+' · '+(j+1);
const where=(i,j)=>DEMO[i].key+' / '+label(i,j);
function notify(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3800)}
function persist(list){
 try{localStorage.setItem(key,JSON.stringify({edition:catalog,notes:list}));notes=list;return true}
 catch{modal('Тетрадь не сохранена','<p>Проверьте свободное место в браузере. Перенесите текст заметки перед закрытием окна.</p>');return false}
}
function parse(raw){
 const z=JSON.parse(raw);
 if(z.edition!==catalog||!Array.isArray(z.notes)||z.notes.length>5000)throw Error();
 return z.notes.map(n=>{
  if(!Number.isInteger(n.i)||!Number.isInteger(n.e)||n.e<1||!DEMO[n.i]?.variants[n.e]||typeof n.text!=='string'||!n.text.trim()||n.text.length>12000)throw Error();
  return {i:n.i,e:n.e,text:n.text}
 })
}
function modal(title,html){
 $('#modalName').textContent=title;$('#inside').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function bg(){
 const canvas=$('#sky'),c=canvas.getContext('2d');const w=canvas.width=500,h=canvas.height=320;
 let seed=5;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let y=0;y<h;y++){let col=['#101327','#14172e','#191d38','#202340','#2a2b49','#37324f','#523951','#845458','#b3715b'];c.fillStyle=col[Math.min(8,Math.floor(y/36))];c.fillRect(0,y,w,1)}
 for(let i=0;i<350;i++){let x=Math.floor(rand()*w),y=Math.floor(rand()*243);c.fillStyle=['#ffffff70','#e6cbac90','#d4e4ff40'][i%3];c.fillRect(x,y,1,1);if(i%26===0){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3)}}
 for(let k=0;k<4;k++){
 let r=0;
 for(let x=0;x<w;x++){
 r=.95*r+(rand()-.5)*5;let y=Math.round(236+k*19+15*Math.sin(.023*x+k)+8*Math.cos(.066*x+k)+r);
 c.fillStyle=['#3f3657','#2d2b48','#1d1d37','#101328'][k];c.fillRect(x,y,1,h);
 if(k===3&&rand()<.22){let n=6+Math.floor(rand()*24);for(let t=0;t<n;t++){let d=Math.floor(t/5);c.fillRect(x-d,y-n+t,2*d+1,1)}}
 }}
}
function go(s,i=idx,j=ep){
 if(dialog.open)dialog.close();const hash='#'+s+'-'+i+'-'+j;
 if(location.hash===hash)render();else location.hash=hash
}
function home(s){
 const cards=DEMO.map((d,i)=>'<button data-go="story:'+i+'" aria-pressed="'+(idx===i)+'">'+picture(d.variants[[0,2,1][i]],true)+'<span><small>0'+(i+1)+' / 03</small>'+d.theme+'</span></button>').join('');
 return '<div class="intro"><section><div class="caption">'+I('star')+' Учебный атлас · 0'+(idx+1)+' / 03</div><h1>'+s.title.replace(/(\S+)$/,'<em>$1</em>')+'</h1><p>'+s.question+'</p><div class="actions">'+action('read','Сравнить','book','cta')+action('play','У костра','camp','soft')+'</div></section><div class="orbit"><div class="planet"><canvas id="earth" aria-label="Глобус. Стрелки поворачивают карту" tabindex="0" width="246" height="246"></canvas><div id="marker">'+I('star')+'</div></div><div class="tip" hidden></div><div class="zoom">'+action('plus','<span aria-label="Приблизить">+</span>')+action('reset','<span aria-label="К сцене">◎</span>')+action('minus','<span aria-label="Отдалить">−</span>')+'</div></div></div><div class="steps">'+cards+'</div><div class="foot"><span>Условная география · авторские примеры</span>'+action('origin','Об источниках','source')+'</div>'
}
function compare(s){
 return '<div class="top"><div class="caption">'+I('book')+s.key+' · учебная пара '+(idx+1)+'</div>'+action('next','Следующая история','next')+'</div><h1>'+s.title+'</h1><p class="question">'+s.question+'</p><div class="tabs">С чем сравнить '+s.variants.slice(1).map((v,n)=>'<button data-go="variant:'+(n+1)+'" aria-pressed="'+(ep===n+1)+'">'+v.label+'</button>').join('')+'</div><div class="spread">'+[0,ep].map(j=>{
  let v=s.variants[j];return '<article>'+picture(v)+'<div class="paper"><div class="caption">'+label(idx,j)+' · '+v.label+'</div><p>'+esc(v.text).replace(esc(v.mark),'<mark>'+esc(v.mark)+'</mark>')+'</p>'+action('source:'+j,'Источник','source')+'</div></article>'
 }).join('')+'</div><div class="actions">'+action('new','В тетрадь','note','cta')+action('analysis','Сверить вывод','pair','soft')+action('ask','Спросить Ворона','star','soft')+action('world','На карту','map')+'</div><section id="answer" aria-live="polite"></section>'
}
function book(){
 return '<div class="caption">'+I('note')+' Личная тетрадь</div><h1>Мои наблюдения</h1><p class="question">Заметки остаются в этом браузере. Скачайте копию перед переездом на другое устройство.</p><div class="actions">'+action('read','К сравнению','book','cta')+(notes.length?action('export','Скачать JSON','save','soft'):'')+action('import','Импорт копии','source','soft')+'</div>'+(notes.length?notes.map((n,k)=>'<section class="entry"><h2>'+DEMO[n.i].title+'</h2><small>'+where(n.i,0)+' и '+label(n.i,n.e)+' · '+DEMO[n.i].variants[n.e].label+'</small><p>'+esc(n.text)+'</p><div class="actions">'+action('return:'+k,'К паре','book','soft')+action('edit:'+k,'Изменить','ink')+action('remove:'+k,'Удалить','close')+'</div></section>').join(''):'<p class="panel">Откройте два рассказа и запишите, кто совершает действие. Здесь появится заметка со ссылкой на выбранную пару.</p>')
}
function render(){
 busy?.abort();dialog.close();cancelAnimationFrame(frame);
 let bits=location.hash.match(/^#(world|read|book)-([0-2])-([12])$/);
 section=bits?.[1]||'world';idx=Number(bits?.[2]||0);ep=Number(bits?.[3]||1);
 $('nav').innerHTML=[['world','Мир','map'],['read','Читать','book'],['book','Тетрадь','note'],['search','Найти','search']].map(([k,t,i])=>action(k,t,i).replace('<button','<button '+(k===section?'aria-current="page"':''))).join('');
 document.body.className=section;let s=DEMO[idx];main.innerHTML=section==='world'?home(s):section==='read'?compare(s):book();
 if(section==='world')globe.init(idx+1);
 let canvases=main.querySelectorAll('[data-kind]'),last=-1000;
 function animate(t){
  if(t-last>120){for(let c of canvases)hearthArt(c,c.dataset.kind,Math.floor(t/120),{bull:c.dataset.bull==='1'});last=t}
  if(!reduced()&&canvases.length)frame=requestAnimationFrame(animate)
 }
 animate(0);main.focus({preventScroll:true});scrollTo(0,0)
}
function note(k){
 const n=notes[k]||{i:idx,e:ep,text:''};
 modal('В тетрадь','<p>'+where(n.i,0)+' и '+label(n.i,n.e)+' · '+DEMO[n.i].variants[n.e].label+'</p><label>Ваше наблюдение<textarea id="thought" rows="5" maxlength="12000" placeholder="Что меняется при смене эпизода?">'+esc(n.text)+'</textarea></label><div class="actions">'+action('save:'+k,'Сохранить','save','cta')+action('close','Отмена')+'</div>');$('#thought').focus()
}
function search(){
 modal('Найти в девяти сценах','<label>Слово или код<input type="search" id="query" placeholder="Рыба, семь, H36A" maxlength="150"></label><section id="hits"></section>');
 let q=$('#query');q.oninput=()=>{let v=q.value.trim().toLowerCase().replaceAll('ё','е'),out='';
 for(let [i,s] of DEMO.entries())for(let [j,t] of s.variants.entries()){
 if((s.key+' '+s.title+' '+t.text+' '+t.label).toLowerCase().replaceAll('ё','е').includes(v))out+=action('hit:'+i+':'+j,'<span>'+where(i,j)+' · '+esc(t.label)+'<small>'+esc(t.text.slice(0,76))+'…</small></span>','','hit')
 }
 $('#hits').innerHTML=out||'<p>Совпадений нет.</p>'};q.oninput();q.focus()
}
async function ask(s){
 const q=$('#question').value.trim();if(!q)return;
 dialog.close();let box=$('#answer');let line=(t,src='')=>{if(box.isConnected){box.innerHTML='<div class="panel">'+esc(t)+(src?'<br><small>'+esc(src)+'</small>':'')+'</div>';box.scrollIntoView({block:'nearest'})}};
 if(location.protocol!=='file:'&&window.IZ_LOCAL){
  busy?.abort();const request=busy=new AbortController();let timer=setTimeout(()=>request.abort(),65000);
  try{
   line('Ворон сверяет две сцены…');
   let r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idx,ep,q}),signal:request.signal});
   if(!r.ok)throw Error();let a=await r.json();
   if(a.mode==='reader'&&Array.isArray(a.quotes)&&a.quotes.length>0&&a.quotes.length<=3&&a.quotes.every(x=>[0,ep].includes(x.e)&&typeof x.text==='string'&&s.variants[x.e].text.split(/(?<=[.!?…])\s+/).includes(x.text))){
    return line(a.quotes.map(x=>label(idx,x.e)+'   «'+x.text+'»').join('\n\n'),'Qwen · фразы сверены с текстом. Интерпретация остаётся за читателем.')
   }
   if(a.mode==='abstain')return line('Недостаточно оснований для ответа по этой паре.','Qwen · отказ от выбора цитаты')
  }catch{}finally{clearTimeout(timer)}
  if(busy!==request||!box.isConnected)return;
 }
 let terms=(q.toLowerCase().match(/[а-яё]{4,}/g)||[]).map(t=>t.slice(0,4));
 let hits=[0,ep].flatMap(j=>s.variants[j].text.split(/(?<=\.)\s+/).filter(t=>terms.some(w=>t.toLowerCase().includes(w))).map(t=>label(idx,j)+'   «'+t+'»'));
 line(hits.join('\n\n')||'Совпадений в этой паре нет. Попробуйте слово из текста.','Поиск по словам · модель не использовалась')
}
function act(name){
 const [a,k,j]=name.split(':'),n=Number(k),s=DEMO[idx],v=s.variants[ep];
 if(['world','read','book'].includes(a))return go(a);
 if(a==='story')return go('world',n,1);
 if(a==='variant')return go('read',idx,n);
 if(a==='next')return go('read',(idx+1)%DEMO.length,1);
 if(a==='plus'||a==='minus')return globe.zoom(a==='plus'?.4:-.4);
 if(a==='reset')return globe.init(idx+1);
 if(a==='close')return dialog.close();
 if(a==='play'){
  modal(s.title,'<canvas id="fire" width="360" height="192" style="width:100%" aria-label="Сцена"></canvas><p style="margin-top:16px">' +esc(s.variants[0].text)+'</p><div class="actions">'+action('read','Сравнить версии','pair','cta')+'</div>');
  const c=$('#fire');let n=0;function draw(){if(!c.isConnected||!dialog.open)return;hearthArt(c,s.variants[0].art,n++);if(!reduced())setTimeout(draw,115)}draw();return
 }
 if(a==='analysis')return modal('Как меняется действие','<p>'+esc(s.insight[ep-1])+'</p><p class="muted">Комментарий к учебной паре. Сходство не доказывает общего происхождения.</p>'+action('new','Записать своё наблюдение','note','cta'));
 if(a==='about'||a==='origin'||a==='source'){
  const t=a==='source'?s.variants[n]:null;
  return modal(t?where(idx,n):'Извод · Три истории','<div class="caption">Учебный атлас · Три истории</div>'+(t?'<p>«'+esc(t.text)+'»</p>':'')+'<p>Девять учебных миниатюр созданы для демонстрации метода. Коды мотивов отсылают к аналитическому каталогу Ю. Е. Берёзкина и Е. Н. Дувакина. Тексты вымышлены, точки на карте условны. Эти примеры нельзя цитировать как полевые записи.</p><p>Откройте два рассказа, смените правый эпизод и запишите наблюдение. Закладка вернёт к той же паре.</p><small>Графика «Извода» · Natural Earth · Pixelify Sans (OFL)</small><div class="actions">'+action('read','К чтению','book','cta')+'</div>')
 }
 if(a==='ask')return modal('Ворон','<label>Вопрос к выбранной паре<input id="question" maxlength="400" value="'+[
    ['Что делает рыба, когда дрожит земля? Как бык перемещает землю?','Где покоится земля во второй сцене?'],
    ['Куда семеро увели дочь лодочника?','Куда пошли семеро и кого они искали?'],
    ['Кто перепутал слова?','Какие слова послышались у костра?']
   ][idx][ep-1]+'"></label><p class="muted">'+(window.IZ_LOCAL?'Локальный сервер получит вопрос и номера сцен. Тетрадь остаётся в браузере.':'Автономно доступны совпадения по словам. Для Qwen нужен локальный сервер.')+'</p>'+action('submit','Найти опору','search','cta'));
 if(a==='submit')return ask(s);
 if(a==='new'||a==='edit')return note(a==='new'?-1:n);
 if(a==='save'){
  let text=$('#thought').value.trim();if(!text){$('#thought').focus();return}
  let list=notes.slice();if(n===-1)list.unshift({i:idx,e:ep,text});else list[n]={...notes[n],text};
  if(list.length>5000)return modal('Тетрадь заполнена','<p>Сохраните копию и освободите место.</p>');
  if(persist(list)){go('book');notify('Наблюдение сохранено')}return
 }
 if(a==='return')return go('read',notes[n].i,notes[n].e);
 if(a==='remove')return modal('Удалить заметку?','<p>'+esc(notes[n].text.slice(0,170))+'</p>'+action('delete:'+n,'Удалить','close','soft')+action('close','Отмена'));
 if(a==='delete'){if(persist(notes.filter((x,i)=>i!==n)))render();return}
 if(a==='search')return search();
 if(a==='hit')return go('read',n,Number(j)||1);
 if(a==='export'){
  let blob=new Blob([JSON.stringify({edition:catalog,notes})],{type:'application/json'});
  if(blob.size>Notebook28.maxBytes)return notify('Размер копии превышает 32 МиБ.');
  let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Izvod-demo-notes.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);return
 }
 if(a==='import')$('#file').click()
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 if(file.size>Notebook28.maxBytes)return notify('Размер копии превышает 32 МиБ.');
 try{
  let add=parse(await file.text()),keys=new Set(notes.map(t=>JSON.stringify([t.i,t.e,t.text])));
  let fresh=add.filter(t=>{let k=JSON.stringify([t.i,t.e,t.text]);if(keys.has(k))return false;keys.add(k);return true});
  if(notes.length+fresh.length>5000)throw Error();
  modal('Объединить тетради?','<p>Новых заметок · '+fresh.length+'. Точные повторы пропускаются. Существующие заметки сохраняются.</p>'+(fresh.length?'<button class="cta" id="apply">Добавить</button>':'')+action('close','Закрыть'));
  if(fresh.length)$('#apply').onclick=()=>{if(persist([...fresh,...notes]))render()}
 }catch{notify('Нужна корректная копия учебной тетради R28. Записи сохранены.')}
};
$('#logo').innerHTML=I('star')+'Извод';$('#info').innerHTML=I('gear');$('#close').innerHTML=I('close');
document.addEventListener('click',e=>{let target=e.target.closest('[data-go]');if(target)act(target.dataset.go)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='question')act('submit')});
addEventListener('hashchange',render);bg();render();
