// Run from the repository root after python3 scripts/build.py.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const engine=process.argv[2]||'chromium';
const driver=require('playwright-core')[engine];
async function run(browser,width){
 const local=process.env.DEMO_URL;
 const url=local||pathToFileURL(path.resolve('dist/Start.html')).href;
 const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',acceptDownloads:true});
 const errors=[],network=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))});
 await p.route(/^https?:/,route=>{
  const u=route.request().url();
  if(local&&(u===local||u===local+'ask'))return route.continue();
  network.push(u);return route.abort()
 });
 p.setDefaultTimeout(4800);
 const click=async (k,root='')=>p.locator(root+' [data-go="'+k+'"]:visible').first().click();
 const fits=async name=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&(!document.querySelector('dialog[open]')||document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1)),name+' overflow at '+width);
 const until=async h=>p.waitForFunction(hash=>location.hash==='#'+hash&&document.body.classList.contains(hash.split('-')[0]),h);
 try{
  await p.goto(url);await p.waitForSelector('#earth');await p.evaluate(()=>document.fonts.ready);
  await fits('home');
   assert.equal(await p.locator('#file').isVisible(),false);
  await click('plus');await p.locator('#earth').press('ArrowRight');await click('reset');
  await p.locator('#earth').click();await until('read-0-1');
  await click('world','nav');
  for(const i of [1,2,0]){
   await click('story:'+i);await until('world-'+i+'-1');await fits('world');
   await click('play');await fits('camp');await click('read','dialog');await until('read-'+i+'-1');
   await p.waitForSelector('article mark');assert.equal(await p.locator('article mark').count(),2);
   await click('variant:2');await until('read-'+i+'-2');await fits('pair');
   await click('source:2');assert.match(await p.locator('#inside').innerText(),/вымышлены/);await fits('source');await click('close');
   await click('analysis');await fits('analysis');await click('close');
   if(i!==0)await click('world','nav')
  }
  await click('ask');await click('submit');
  await p.waitForFunction(()=>/Поиск по словам|Qwen/.test(document.querySelector('#answer').textContent),null,{timeout:70000});
  assert.match(await p.locator('#answer').innerText(),local?/Qwen · фразы/:/Поиск по словам/);
  await click('new');await p.fill('#thought','Тихая вода <img src=x onerror=alert()>');await fits('edit');
  await click('save:-1');await until('book-0-2');await fits('book');
  assert.equal(await p.locator('.entry img').count(),0);
  await p.reload();await p.waitForSelector('.entry');
  const [file]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const buffer=await fs.readFile(await file.path());
  const notes=JSON.parse(buffer).notes;assert.equal(notes[0].e,2);
  await click('remove:0');await click('delete:0');assert.equal(await p.locator('.entry').count(),0);
  const load=()=>p.setInputFiles('#file',{name:'copy.json',mimeType:'application/json',buffer});
  await load();await p.click('#apply');await load();await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#inside').innerText(),/· 0/);assert.equal(await p.locator('#apply').count(),0);
  await click('close');await click('search');await p.fill('#query','H36A');await fits('search');
  assert.equal(await p.locator('.hit').count(),3);await click('hit:2:1');await until('read-2-1');
  await click('book','nav');await until('book-2-1');await click('return:0');await until('read-0-2');
  await p.waitForSelector('[data-go="variant:2"][aria-pressed=true]');
  assert.match(await p.locator('article').last().innerText(),/Тихая вода/i);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log('PASS',engine,browser.version(),width,local?'Qwen':'offline')
 }catch(e){console.error(width,p.url().slice(-60),errors.slice(0,4),network.slice(0,2));throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await driver.launch();try{
  for(const w of process.env.DEMO_URL?[390]:[1366,390,320])await run(b,w)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
