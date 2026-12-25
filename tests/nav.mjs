import { spawn } from 'node:child_process'; import fs from 'node:fs';
const url=new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).href, out=process.argv[2]||'.';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=9390','--user-data-dir='+out+'/profile_nav','--no-first-run','--window-size=920,780','about:blank'],{stdio:'ignore'});
process.on('exit',()=>ch.kill());const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tab;
for(let i=0;i<60&&!tab;i++){await sleep(250);try{tab=(await(await fetch('http://127.0.0.1:9390/json')).json()).find(t=>t.type==='page')}catch{}}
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
ok('first start is dark',await ev('document.documentElement.dataset.theme')==='dark');await ev("go('SELECT');['join','where','order','limit'].forEach(toggle)");await sleep(1200);for(const m of['dark','light']){await ev(`setTheme('${m}')`);await shot('v_'+m);await click('#tabTips');await shot('v_'+m+'_tips');await click('#tabSql');await type('proj');await shot('v_'+m+'_search');await key('Escape')}await ev("$('#reset').click();go('')");await cmd('Page.navigate',{url});await cmd('Page.reload');await ready();await ev('history.length');const pg=()=>ev("document.querySelector('main > section:not([hidden]) h1').textContent"),names=()=>ev("[...list.querySelectorAll('b')].map(b=>b.textContent).join('|')");
ok('home first, cursor in search',await ev("document.activeElement===q")&&(await pg()).startsWith('Which'));await shot('c_home');
for(const t of['LEC','proj','cre tab','lim','zzz']){await type(t);console.log('   ',t,'->',(await names()).slice(0,150)||await ev('list.textContent'))}
await type('proj');await shot('c_search');await type('create view');await key('Enter');await sleep(80);ok('CREATE VIEW opens with its SQL',(await pg())==='CREATE VIEW'&&(await sql()).startsWith('CREATE VIEW my_view\nAS\nSELECT'));await shot('c_view');
await type('SEL');await key('Enter');await sleep(80);ok('SEL opens SELECT',await pg()==='SELECT');
await type('limit');await key('Enter');ok('part from search is added',(await sql()).includes('LIMIT 10'));
await click('#back');await sleep(200);ok('Back',(await pg())==='CREATE VIEW');await click('#fwd');await sleep(200);ok('Forward keeps my SQL',await pg()==='SELECT'&&(await sql()).includes('LIMIT 10'));
await click('#home');await sleep(100);ok('Home',(await pg()).startsWith('Which'));await click('.tree [data-go="SELECT"]');ok('tree opens SELECT',await pg()==='SELECT');await click('#reset');
await type('grant table');await key('Enter');await sleep(80);ok('GRANT (table) from search',await pg()==='GRANT (table)'&&!(await sql()).includes('WITH GRANT OPTION'));await ev("toggle('wgo')");ok('with the option',(await sql()).includes('WITH GRANT OPTION'));
await type('grant table');await key('Enter');await sleep(80);ok('search it again: clean start',!(await sql()).includes('WITH GRANT OPTION'));await click('#undo');ok('Undo brings the last SQL back',(await sql()).includes('WITH GRANT OPTION'));await click('.tree [data-go="SELECT"]');await click('#back');await sleep(200);ok('Back keeps my SQL',(await sql()).includes('WITH GRANT OPTION'));await click('#reset');
await ev("go('CREATE RESOURCE POOL')");ok('number of tips is in parentheses, not a circle',await ev("/^[(][0-9]+[)]$/.test($('#count').textContent)&&getComputedStyle($('#count')).borderTopWidth==='0px'"),await ev("$('#tabTips').textContent"));await ev("go('SELECT')");
await type('proj');ok('CREATE PROJECTION first',(await names()).startsWith('CREATE PROJECTION|'));await type('cre tab');ok('CREATE TABLE first',(await names()).startsWith('CREATE TABLE|'));ok('official docs link',await ev("$('#docs').href==='https://docs.rocketsoftware.com/r/vertica_26.3/en-us/index.html'&&$('#docs').target==='_blank'"));ok('no logo',await ev("!document.querySelector('img')"));ok('draft in tab title',await ev("document.title.startsWith('DRAFT DEMO')"));await ev("go('')");await shot('d_home');await size(700,780);await shot('d_700');ok('no script errors',!errs.length,errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');ws.close();ch.kill();process.exit(bad?1:0);
