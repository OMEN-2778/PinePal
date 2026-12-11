import {Spring} from './motion.js';
const $=id=>document.getElementById(id), device=$('device'),ctx=device.getContext('2d'), curve=$('curve').getContext('2d');
const spring=new Spring(), presets={calm:[1,260,30],snappy:[1,420,40],soft:[1.3,170,19]};
let mood='idle', events=0,history=[],drag=null,focusEnd=0,focusCompleted=false,last=null,lastCharacter=0,poseTime=0,ws,retry,disposed=false;
function log(message,source='studio'){const row=document.createElement('div');const time=document.createElement('span');time.className='time';time.textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false});const tag=document.createElement('span');tag.className='source';tag.textContent=source;row.append(time,tag,document.createTextNode(message));$('log').prepend(row);while($('log').children.length>60)$('log').lastChild.remove();$('event-count').textContent=`${++events} EVENTS`;}
function target(y){spring.target=y;syncButtons();}
function syncButtons(){$('home').classList.toggle('selected',spring.target===466);$('panel').classList.toggle('selected',spring.target===144);}
function readParams(){for(const key of ['mass','stiffness','damping']){spring[key]=Number($(key).value);$(key+'-out').textContent=key==='mass'?spring[key].toFixed(1):spring[key];}try{localStorage.setItem('pinepal-motion-v1',JSON.stringify({mass:spring.mass,stiffness:spring.stiffness,damping:spring.damping}));}catch{}}
try{const saved=JSON.parse(localStorage.getItem('pinepal-motion-v1'));for(const key of ['mass','stiffness','damping'])if(saved&&Number.isFinite(saved[key])&&saved[key]>=Number($(key).min)&&saved[key]<=Number($(key).max))$(key).value=saved[key];}catch{}
readParams();$('preset').value=Object.keys(presets).find(k=>presets[k].every((v,i)=>v===spring[['mass','stiffness','damping'][i]]))||'';for(const key of ['mass','stiffness','damping'])$(key).addEventListener('input',()=>{readParams();$('preset').value='';});
$('preset').onchange=()=>{const p=presets[$('preset').value];if(!p)return;['mass','stiffness','damping'].forEach((k,i)=>$(k).value=p[i]);readParams();target(spring.target===144?466:144);log('切换弹簧预设，保留当前速度');};
$('replay').onclick=()=>{target(spring.target===144?466:144);log('重新定向面板');};$('reverse').onclick=()=>{target(spring.target===144?466:144);log(`中断反向 · 继承速度 ${spring.velocity.toFixed(1)} px/s`);};
$('native').onclick=()=>{const on=document.querySelector('.device-stage').classList.toggle('native');$('native').setAttribute('aria-pressed',String(on));$('native').textContent=on?'适应窗口':'原生 1:1';};
$('home').onclick=()=>target(466);$('panel').onclick=()=>target(144);
function setMood(value){mood=value;document.querySelectorAll('[data-mood]').forEach(b=>{b.classList.toggle('chosen',b.dataset.mood===mood);b.setAttribute('aria-pressed',String(b.dataset.mood===mood));});}
document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{setMood(b.dataset.mood);log(`注入角色表现：${b.textContent.trim()}（实验状态）`);});
$('reset').onclick=()=>{target(466);focusEnd=0;focusCompleted=false;setMood('idle');log('重置场景与本地计时');};
$('clear-log').onclick=()=>{$('log').replaceChildren();events=0;$('event-count').textContent='0 EVENTS';};
$('export').onclick=()=>{const data={schema:1,source:'pinepal-web-experiment',hardware_synced:false,motion:{mass:spring.mass,stiffness:spring.stiffness,damping:spring.damping},character:mood,visual:'provisional'};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='pinepal-experiment.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);log('实验参数已导出，未同步设备');};
const viewNames={device:['设备实验室','小小屏幕，大有性格。','让每一次触碰，都有恰到好处的回应。'],motion:['动效实验室','把手感，调到刚刚好。','实时调节弹簧，随时反向，保留每一刻的运动速度。'],notes:['灵感笔记','好想法，值得被记住。','从一条小小的记录，开始下一次创造。']};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(n=>n.classList.toggle('active',n===b));$('crumb').textContent=viewNames[view][0];$('title').textContent=viewNames[view][1];$('subtitle').textContent=viewNames[view][2];$('notes-section').classList.toggle('hidden',view!=='notes');$('device-section').classList.toggle('hidden',view==='notes');if(view==='motion'){target(144);log('进入动效实验室');}if(view==='notes')loadNotes();});
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function round(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function text(value,x,y,size=14,color='#e8e7cc'){ctx.fillStyle=color;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign='center';ctx.fillText(value,x,y);}
function render(now){ctx.clearRect(0,0,466,466);ctx.save();ctx.beginPath();ctx.arc(233,233,233,0,Math.PI*2);ctx.clip();rect(0,0,466,466,'#14231e');
ctx.strokeStyle='#3e5640';ctx.lineWidth=2;ctx.beginPath();ctx.arc(233,233,217,.8,Math.PI*2+.3);ctx.stroke();
text('P I N E P A L',233,63,13,'#dce3be');text('A LITTLE ROOM TO BE YOURSELF',233,86,9,'#829577');
// Original low-density pixel interior; all scene blocks use a 4px grid.
rect(92,120,80,88,'#32473b');rect(96,124,72,80,'#24382e');rect(132,124,4,80,'#657653');rect(96,160,72,4,'#657653');rect(104,136,4,4,'#a6b67a');rect(148,184,8,4,'#7c9364');rect(308,132,48,4,'#7c8860');rect(312,120,8,12,'#b4a876');rect(328,112,8,20,'#6f8957');rect(340,116,8,16,'#d6b56b');
rect(84,280,296,8,'#7e855e');rect(100,288,12,40,'#40523b');rect(356,288,12,40,'#40523b');rect(92,276,280,4,'#b1a97c');
rect(104,248,32,28,'#a16d49');rect(108,236,24,16,'#698659');rect(100,228,12,24,'#82976a');rect(124,220,8,32,'#82976a');
rect(312,256,28,20,'#ccb389');rect(340,260,8,12,'#a18c62');rect(316,252,20,4,'#ead7aa');
let bob=mood==='sleeping'?0:Math.floor(poseTime*2)%2*4;
ctx.save();ctx.translate(0,bob);rect(192,184,84,84,'#e1b45f');rect(200,176,68,8,'#e1b45f');rect(200,268,68,8,'#bb8846');
rect(208,152,12,28,'#769956');rect(228,140,12,36,'#9bae69');rect(248,152,12,28,'#769956');rect(196,148,12,12,'#769956');
for(let y=192;y<260;y+=16)for(let x=200;x<268;x+=16)rect(x,y,4,4,'#bc8b48');
const blink=Math.floor(poseTime*8)%37===0;let ey=mood==='sleeping'||blink?4:12;const eyY=mood==='curious'?210:216;
rect(208,eyY,8,ey,'#26372a');rect(252,216,8,ey,'#26372a');
if(mood==='happy'){rect(228,236,16,4,'#26372a');rect(232,240,8,4,'#26372a');rect(200,228,8,4,'#d88e63');rect(260,228,8,4,'#d88e63');}else rect(228,240,12,4,'#26372a');
if(mood==='working'){rect(180,260,112,8,'#657260');rect(204,244,64,16,'#424f40');rect(208,248,56,4,'#aeb485');}ctx.restore();
if(mood==='sleeping')text('z Z',292,183,18,'#acbc94');if(mood==='curious')text('?',291,179,23,'#dfbc70');if(mood==='offline')text('⌁',290,183,24,'#c2a479');
const remaining=focusEnd?Math.max(0,Math.ceil((focusEnd-now)/1000)):(focusCompleted?0:1500);if(focusEnd&&remaining===0){focusEnd=0;focusCompleted=true;log('本地专注计时完成','timer');setMood('happy');}
text(`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`,233,349,32);
text(focusEnd?'专注中 · 本地计时':`角色实验 · ${{idle:'待机',curious:'好奇',working:'工作中',sleeping:'睡眠',offline:'离线',happy:'开心'}[mood]}`,233,375,12,'#a6b494');
round(145,394,176,42,21,'#344a35');text('打开专注面板  +',233,420,13);
if(spring.value<465){ctx.save();ctx.translate(0,spring.value);round(65,0,336,292,24,'#2b3e2f');round(205,12,56,4,2,'#829373');text('给自己，一点专注时间',233,62,20);text('仅本地计时，不执行外部任务',233,99,12,'#a6b494');round(113,134,240,52,14,'#bdc78d');text(focusEnd?'结束本次专注':'开始 25 分钟',233,167,16,'#2c3e26');round(163,207,140,40,20,'#1c2f23');text('回到小屋',233,232,13);ctx.restore();}
if($('safe').checked){ctx.strokeStyle='#d5b96c99';ctx.setLineDash([4,5]);ctx.lineWidth=1;ctx.beginPath();ctx.arc(233,233,200,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);rect(231,229,4,8,'#dfbb67');}
ctx.restore();}
function point(e){const r=device.getBoundingClientRect();return{x:(e.clientX-r.left)*466/r.width,y:(e.clientY-r.top)*466/r.height};}
device.onpointerdown=e=>{const p=point(e);if(spring.value<440&&p.y>=spring.value&&p.x>65&&p.x<401){device.setPointerCapture(e.pointerId);drag={start:p,last:p,lastTime:performance.now(),moved:false,id:e.pointerId};spring.velocity=0;}};
device.onpointermove=e=>{if(!drag)return;const p=point(e),now=performance.now(),dt=(now-drag.lastTime)/1000;if(dt<=0)return;if(Math.abs(p.y-drag.start.y)>5)drag.moved=true;if(drag.moved){spring.value=Math.max(130,Math.min(466,spring.value+p.y-drag.last.y));spring.velocity=(p.y-drag.last.y)/dt;}drag.last=p;drag.lastTime=now;};
device.onpointerup=e=>{const p=point(e);if(drag?.moved){if(performance.now()-drag.lastTime>100)spring.velocity=0;target(spring.velocity>300?466:spring.velocity< -300?144:spring.value<290?144:466);log('拖拽释放 · 速度继承');drag=null;return;}drag=null;if(spring.value<200){const y=p.y-spring.value;if(p.x>113&&p.x<353&&y>134&&y<186){focusEnd=focusEnd?0:performance.now()+1500000;focusCompleted=false;target(466);log(focusEnd?'启动 25 分钟本地计时':'结束本地计时','timer');}else if(y>207&&y<247)target(466);}else if(p.x>145&&p.x<321&&p.y>394&&p.y<436)target(144);};
device.onpointercancel=()=>{drag=null;target(spring.value<290?144:466);};
function chart(now){history.push([now,spring.value]);while(history.length&&history[0][0]<now-3000)history.shift();curve.clearRect(0,0,500,130);curve.strokeStyle='#dce4ce';curve.lineWidth=1;for(let y=25;y<=105;y+=40){curve.beginPath();curve.moveTo(0,y);curve.lineTo(500,y);curve.stroke();}curve.strokeStyle='#779448';curve.lineWidth=2;curve.beginPath();history.forEach(([t,v],i)=>{const x=500-(now-t)/6,y=110-(466-v)/336*85;i?curve.lineTo(x,y):curve.moveTo(x,y);});curve.stroke();$('spring-state').textContent=Math.abs(spring.velocity)<.01?'RESTING':'MOVING';}
let chartTime=0;function frame(now){const dt=last===null?0:(now-last)/1000;last=now;if(!drag?.moved)spring.step(dt);if(now-lastCharacter>125){poseTime=now/1000;lastCharacter=now;}render(now);if(now-chartTime>40){chart(now);chartTime=now;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
function connection(ok,message){$('connection').textContent=`● ${message}`;$('connection').classList.toggle('offline',!ok);}
async function loadNotes(){try{const res=await fetch('/notes');if(!res.ok)throw Error();const notes=await res.json();$('notes-list').replaceChildren();if(!notes.length)$('notes-list').textContent='还没有笔记。给第一个想法留个位置。';for(const note of notes){const item=document.createElement('article');item.className='note-item';const content=document.createElement('p');content.textContent=note.text;const date=document.createElement('small');date.textContent=new Date(note.created*1000).toLocaleString('zh-CN');item.append(date,content);$('notes-list').append(item);}}catch{$('notes-list').textContent='无法读取笔记，请检查 Companion 连接。';}}
$('note-form').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{const res=await fetch('/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:$('note').value})});if(!res.ok)throw Error();$('note').value='';$('note-feedback').textContent='已保存到 SQLite';log('保存灵感笔记','companion');await loadNotes();}catch{$('note-feedback').textContent='保存失败，内容已保留，请重试。';}finally{button.disabled=false;}};
let lastProviderState='';
function connect(){if(disposed)return;ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/events`);ws.onopen=()=>{connection(true,'Companion 已连接');log('WebSocket 已连接','companion');};ws.onmessage=e=>{try{const data=JSON.parse(e.data);if(data.type!=='state')return;const providers=['codex','voice','ble'].map(key=>`${key}: ${data[key]?.status??'unknown'}`).join(' / ');if(providers!==lastProviderState){lastProviderState=providers;log(providers,'companion');}}catch{log('收到无法解析的状态消息','companion');}};ws.onerror=()=>ws.close();ws.onclose=()=>{connection(false,'Companion 已断开');if(!disposed){log('连接中断，3 秒后重试','companion');retry=setTimeout(connect,3000);}};}
window.addEventListener('pagehide',()=>{disposed=true;clearTimeout(retry);ws?.close();});window.addEventListener('pageshow',e=>{if(e.persisted){disposed=false;connect();}});
log('工作台就绪 · Web 研究稿与 LVGL 独立运行');connect();
