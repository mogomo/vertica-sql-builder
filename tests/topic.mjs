import { spawn } from 'node:child_process'; import fs from 'node:fs';
const url=new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).href, out=process.argv[2]||'.';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=9394','--user-data-dir='+out+'/profile_topic','--no-first-run','--window-size=920,780','about:blank'],{stdio:'ignore'});
process.on('exit',()=>ch.kill());const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tab;
for(let i=0;i<60&&!tab;i++){await sleep(250);try{tab=(await(await fetch('http://127.0.0.1:9394/json')).json()).find(t=>t.type==='page')}catch{}}
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)wait[d.id](d.result||d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)};
const cmd=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw new Error(e+' => '+r.exceptionDetails.exception.description);return r.result.value};
const key=async(k,code=k)=>{const v={ArrowDown:40,ArrowUp:38,Enter:13,Escape:27,ArrowRight:39}[k];for(const type of['keyDown','keyUp'])await cmd('Input.dispatchKeyEvent',{type,key:k,code,windowsVirtualKeyCode:v})};
const type=async t=>{await ev("q.focus();q.select()");await cmd('Input.insertText',{text:t})};
const shot=async(n)=>{await sleep(80);const r=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+n+'.png',Buffer.from(r.data,'base64'))};
const size=(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const dark=v=>ev("typeof setTheme==='function'&&setTheme('"+(v?'dark':'light')+"')");
const ready=async()=>{for(let i=0;i<80;i++){await sleep(100);try{if(await ev("document.readyState==='complete'&&typeof go==='function'&&typeof INDEX==='object'"))break}catch{}}await sleep(150)};
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x)};

const click=s=>ev(`document.querySelector(${JSON.stringify(s)}).click()`),sql=()=>ev('sqlText()'),card=p=>click(`.card[data-p=${p}]`);
await cmd('Runtime.enable');await cmd('Page.enable');await size(1200,860);await dark(false);await cmd('Page.navigate',{url});await ready();

const names=()=>ev("[...list.querySelectorAll('b')].map(b=>b.textContent)");const openB=()=>ev("branches.filter(b=>!b.lastElementChild.hidden).map(b=>b.firstElementChild.childNodes[1].textContent).join()");
await shot('t_home');
for(const w of['stored','dbd','resource pool','grant','projection','raise','single run','refresh','roles']){await type(w);const n=await names();console.log('   ',w,'->',n.length,n.slice(0,5).join(' | '));ok('finds '+w,n.length>0)}
for(const[w,min]of[['stored proc',40],['dbd',28],['resource pool',25]]){await type(w);ok('topic lists all: '+w,(await names()).length>=min)}
ok('stored: statement first',(await (async()=>{await type('stored');return names()})())[0]==='CREATE PROCEDURE (stored)');await type('dbd');await shot('t_dbd');await key('Enter');await sleep(80);await shot('t_dbdpage');ok('DBD opens its branch',(await openB()).startsWith('Database Designer'));
await type('SEL');ok('SEL first is SELECT',(await names())[0]==='SELECT');await type('proj');ok('proj first',(await names())[0]==='CREATE PROJECTION');
await ev("branches.find(b=>b.textContent.includes('Resource pools')).querySelector('[data-go=\"CREATE USER\"]').click()");ok('stays in clicked branch',await openB()==='Resource pools');
const r=await ev(`(()=>{const bad=[];for(const n of ALL){page(n);const h=document.querySelector('main > section:not([hidden]) h1').textContent;const f=find(n).some(x=>x.name===n);const c=tree.querySelectorAll('[aria-current]').length;if(h!==n||!f||c!==1||ALL.filter(m=>hash(m)===hash(n)).length!==1)bad.push(n)}return[ALL.length,bad]})()`);ok('every name: tree, search, page, link ('+r[0]+')',!r[1].length,r[1].join());
await ev("go('DESIGNER_SINGLE_RUN')");await cmd('Page.reload');await sleep(500);ok('reload keeps the page',await ev('now')==='DESIGNER_SINGLE_RUN');await ev("go('SELECT')");await shot('t_select');ok('starts on SQL tab',await ev("!$('#sqlPane').hidden&&$('#perf').hidden"));
await card('where');await card('order');await click('#tabTips');ok('tips for selected parts',await ev("[...document.querySelectorAll('#perf .w')].map(x=>x.textContent).join()")==='SELECT,WHERE,ORDER BY,EXPLAIN');
ok('count',await ev("$('#count').textContent")==='4');await card('group');ok('new tip appears',await ev("$('#perf .new .w').textContent")==='GROUP BY');await sleep(1200);await shot('t_tips');
ok('every part has a tip',await ev("Object.keys(PARTS).every(k=>PERF[k])"));await ev("['distinct','having','join','sample','into','cond2','at','limit','offset'].forEach(k=>on(k)||toggle(k))");await sleep(1200);await shot('t_tipsall');ok('13 tips + EXPLAIN',await ev("$('#count').textContent")==='14');
await click('#tabSql');await sleep(50);await shot('t_all');await dark(true);await click('#tabTips');await sleep(100);await shot('t_dark');await dark(false);
for(const w of[1000,560,380]){await size(w,780);await sleep(60);ok('tips fit width '+w,await ev('document.documentElement.scrollWidth-innerWidth')<=0)}await shot('t_380');await click('#menu');await ev("go('REFRESH')");await size(1200,860);await sleep(60);await shot('t_proj');
await click('#tabSql');await ev("go('SELECT');on('where')&&toggle('where');toggle('where')");await sleep(1400);await click('#tabTips');await click('#tabSql');await sleep(50);ok('flash once',await ev("document.querySelectorAll('#sqlPane .new').length===0"));ok('no script errors',!errs.length,errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');ws.close();ch.kill();process.exit(bad?1:0);
