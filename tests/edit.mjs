import { spawn } from 'node:child_process'; import fs from 'node:fs';
const url=new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).href, out=process.argv[2]||'.';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=9391','--user-data-dir='+out+'/profile_edit','--no-first-run','--window-size=920,780','about:blank'],{stdio:'ignore'});
process.on('exit',()=>ch.kill());const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tab;
for(let i=0;i<60&&!tab;i++){await sleep(250);try{tab=(await(await fetch('http://127.0.0.1:9391/json')).json()).find(t=>t.type==='page')}catch{}}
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
await ev("go('SELECT')");ok('start',await sql()==='SELECT customer_name, customer_state\nFROM customer_dimension;');await shot('b_start');
await card('having');ok('HAVING brings GROUP BY',(await sql()).includes('GROUP BY customer_state\nHAVING SUM(annual_income) > 100000')&&(await ev("$('#msg').textContent")).includes('added too'));
await card('group');ok('removing GROUP BY removes HAVING',!(await sql()).includes('HAVING'));
await click('#undo');ok('Undo',(await sql()).includes('HAVING'));await click('#reset');
for(const p of['where','join','order','limit'])await card(p);await sleep(1300);await shot('b_some');
await ev("document.querySelector('[data-k=wc1]').focus()");await cmd('Input.insertText',{text:"name"});await key('Enter');console.log(await sql());ok('typing changes SQL',(await sql()).includes("WHERE name = 'value 1'\n"));
await click('#undo');ok('Undo typing',(await sql()).includes("customer_region = 'East'"));
await ev("document.querySelector('[data-k=table]').focus()");await cmd('Input.insertText',{text:'sales.clients'});await key('Enter');ok('join follows the table name',(await sql()).includes('FROM sales.clients')&&(await sql()).includes('ON clients.customer_key'));
await ev("(()=>{const x=document.querySelector('[data-k=od1]');x.focus();x.value='DESC';for(const t of['input','change'])x.dispatchEvent(new Event(t,{bubbles:true}))})()");ok('list',(await sql()).includes('ORDER BY customer_state DESC'));
ok('no script errors',!errs.length,errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');ws.close();ch.kill();process.exit(bad?1:0);
