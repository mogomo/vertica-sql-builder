import { spawn } from 'node:child_process'; import fs from 'node:fs'; import {SAME} from './same.mjs';
const url=new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).href, out=process.argv[2]||'.';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+(9392+(+process.argv[4]?37+ +process.argv[4]:0))+'','--user-data-dir='+out+'/profile_combo'+(process.argv[4]||''),'--no-first-run','--window-size=920,780','about:blank'],{stdio:'ignore'});
process.on('exit',()=>ch.kill());const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tab;
for(let i=0;i<60&&!tab;i++){await sleep(250);try{tab=(await(await fetch('http://127.0.0.1:'+(9392+(+process.argv[4]?37+ +process.argv[4]:0))+'/json')).json()).find(t=>t.type==='page')}catch{}}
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
await ev("go('SELECT')");await click('#reset');await ev("['distinct','group','having','join','sample','into','where','at','order','limit','offset','upd'].forEach(p=>{if(!on(p))toggle(p)})");console.log(await sql());await sleep(1300);await shot('b_all');
ok('screen = copied SQL',!await ev(SAME));
const N=+process.argv[4]||0,OF=+process.argv[5]||1;ok('all 4096 combinations keep the rules, the order and the screen (part '+(N+1)+' of '+OF+')',await ev(`(()=>{const ids=['distinct','group','having','join','sample','into','where','at','order','limit','offset','upd'],d=draw;let bad=0,n=0;for(let m=${N};m<4096;m+=${OF}){n++;draw=()=>{};set(fresh());past=[];ids.forEach((id,i)=>{if((m>>i&1)&&!on(id))toggle(id)});draw=d;draw();const t=sqlText();if(S.on.some(i=>PARTS[i].needs&&!on(PARTS[i].needs))||/[‹›«»\\[\\]|]|undefined/.test(t)||(t.match(/\\(/g)||[]).length!==(t.match(/\\)/g)||[]).length||(t.match(/'/g)||[]).length%2)bad++;const pos=['AT TIME','SELECT','INTO TABLE','FROM','JOIN','WHERE','GROUP BY','HAVING','ORDER BY','OFFSET','LIMIT'].map(w=>t.indexOf(w)).filter(x=>x>=0);if(pos.some((p,i)=>i&&p<pos[i-1]))bad++;if(${SAME}!=='')bad++}set(fresh());past=[];draw();return n===4096/${OF}?bad:'count '+n})()`)===0);
ok('no script errors',!errs.length,errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');ws.close();ch.kill();process.exit(bad?1:0);
