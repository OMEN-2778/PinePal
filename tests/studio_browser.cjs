// Run with: node tests/studio_browser.cjs (requires Playwright and Chromium)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const {spawn}=require('node:child_process');const {mkdtempSync,rmSync}=require('node:fs');const {tmpdir}=require('node:os');const {join}=require('node:path');const assert=require('node:assert/strict');
(async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'pinepal-studio-'));let browser;const url='http://127.0.0.1:8767';
 const server=spawn('/workspace/.pinepal-venv/bin/python',['-m','uvicorn','backend.app:app','--host','127.0.0.1','--port','8767'],{env:{...process.env,PINEPAL_DB:join(tmp,'notes.sqlite3')},stdio:'ignore'});
 try{
  let ready=false;for(let i=0;i<50;i++){try{ready=(await fetch(url+'/health')).ok;if(ready)break;}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready,'test server must start');
  browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1100}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/studio/');await page.getByText('Companion 已连接').waitFor();await page.screenshot({path:'build/studio-desktop.png',fullPage:true});
  await page.evaluate(async()=>{const {Spring}=await import('/studio/motion.js');for(const d of [10,2*Math.sqrt(260),60]){const a=new Spring(0),b=new Spring(0);a.damping=b.damping=d;a.target=b.target=100;a.step(.1);for(let i=0;i<10;i++)b.step(.01);if(Math.abs(a.value-b.value)>1e-7||Math.abs(a.velocity-b.velocity)>1e-7)throw Error('spring timestep mismatch');}});
  await page.locator('#native').click();assert.equal(Math.round((await page.locator('#device').boundingBox()).width),466);await page.locator('#native').click();
  await page.locator('[data-mood=happy]').click();assert(await page.locator('[data-mood=happy]').evaluate(e=>e.getAttribute('aria-pressed'))==='true');
  await page.locator('#stiffness').fill('420');assert.equal(await page.locator('#stiffness-out').textContent(),'420');
  await page.locator('#panel').click();await page.waitForTimeout(400);assert(await page.locator('#panel').evaluate(e=>e.classList.contains('selected')));await page.locator('#reverse').click();assert(await page.locator('#home').evaluate(e=>e.classList.contains('selected')));
  // Exercise pointer drag through the canvas, with native-coordinate conversion.
  await page.locator('#panel').click();await page.waitForTimeout(500);const bounds=await page.locator('#device').boundingBox();const at=(x,y)=>[bounds.x+x/466*bounds.width,bounds.y+y/466*bounds.height];await page.mouse.move(...at(233,164));await page.mouse.down();await page.mouse.move(...at(233,430),{steps:12});await page.mouse.up();assert(await page.locator('#home').evaluate(e=>e.classList.contains('selected')));
  const download=page.waitForEvent('download');await page.locator('#export').click();assert.equal((await download).suggestedFilename(),'pinepal-experiment.json');
  await page.locator('[data-view=notes]').click();await page.locator('#note').fill('<script>safe text</script> 菠萝头灵感');await page.getByRole('button',{name:'保存笔记'}).click();await page.getByText('已保存到 SQLite').waitFor();await page.locator('.note-item').waitFor();assert((await page.locator('.note-item p').textContent()).includes('<script>safe text</script>'));await page.reload();await page.locator('[data-view=notes]').click();await page.locator('.note-item').waitFor();
  await page.setViewportSize({width:390,height:844});await page.locator('[data-view=device]').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'build/studio-mobile.png',fullPage:true});
  await page.context().setOffline(true);await page.reload().catch(()=>{});await page.context().setOffline(false);await page.goto(url+'/studio/');await page.getByText('Companion 已连接').waitFor();
  // Stop the actual server and verify visible disconnected state.
  server.kill('SIGTERM');await page.getByText('Companion 已断开').waitFor({timeout:10000});assert.deepEqual(errors,[]);
  console.log('Studio passed: parameters, mood, panel, pointer drag, export, SQLite, safe text, mobile, disconnect');
 }finally{await browser?.close();server.kill('SIGTERM');rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
