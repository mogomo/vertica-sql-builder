/* Checks every statement: all definitions are complete, and combinations of parts give clean SQL. Also writes the examples to examples.json. */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import {SAME} from './same.mjs';
const url=new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).href, out=process.argv[2]||'.';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=9398','--user-data-dir='+out+'/profile_all','--no-first-run','--window-size=1200,860','about:blank'],{stdio:'ignore'});
process.on('exit',()=>ch.kill());const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tab;
for(let i=0;i<60&&!tab;i++){await sleep(250);try{tab=(await(await fetch('http://127.0.0.1:9398/json')).json()).find(t=>t.type==='page')}catch{}}
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)wait[d.id](d.result||d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)};
const cmd=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw new Error(e.slice(0,200)+' => '+r.exceptionDetails.exception.description);return r.result.value};
const ready=async()=>{for(let i=0;i<80;i++){await sleep(100);try{if(await ev("document.readyState==='complete'&&typeof go==='function'&&typeof INDEX==='object'"))break}catch{}}await sleep(150)};
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x)};
await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Page.navigate',{url});await ready();
if(errs.length){console.log('FAIL page does not start',errs.join('\n'));ch.kill();process.exit(1)}
const r=await ev(`(()=>{const res=[],ex={},d=draw;const add=(p,m)=>res.push(p+': '+m);
for(const page of Object.keys(PAGES)){
  if(page!==now)go(page,false);
  if(document.querySelector('#menu'))0;
  const ids=Object.keys(PARTS),D=DEF,known=new Set(ids);draw=()=>{};
  for(const [i,p] of Object.entries(PARTS))for(const x of [...(p.needs||'').split(' '),...(p.not||'').split(' ')].filter(Boolean))if(!known.has(x))add(page,i+' names unknown part '+x);
  for(const k of Object.keys(PERF))if(k&&!known.has(k))add(page,'tip for unknown part '+k);
  for(const n of D.notes||[])if(n[0]&&!known.has(n[0].replace('^','')))add(page,'message for unknown part '+n[0]);
  if(D.rows){const txt=D.rows.map(r=>r[1]).join(' ');
    for(const r of D.rows){if(r[0]&&!known.has(r[0]))add(page,'line for unknown part '+r[0]);for(const m of r[1].matchAll(/\\[(\\^?)(\\w+)\\|/g))if(!known.has(m[2]))add(page,'piece for unknown part '+m[2]);}
    const used=new Set([...txt.matchAll(/[‹«⟪]['~]?(\\w+)[›»⟫]/g)].map(m=>m[1])),def=new Set([...Object.keys(D.example),...Object.keys(D.pick)]);
    for(const k of used)if(!def.has(k)||!D.label[k])add(page,'box without value '+k);for(const k of def)if(!used.has(k)&&!(k.replace(/_k$/,'') in (D.slots||{}))&&!Object.values(D.rep||{}).some(r=>(r.keys||[]).includes(k)||r.inner===k)&&!Object.values(D.example).some(f=>f.toString().includes('{'+k)))add(page,'value not used '+k);
    for(const k of D.digits)if(!/^\\d+$/.test((D.example[k]?.()??D.ex?.[k]?.(1))??''))add(page,'not a number '+k);
    for(const p of Object.values(D.perf))for(const t of p)if(!t||t[0]==='~')add(page,'empty tip');
    for(const p of Object.values(D.perf)){const l=p[p.length-1];if(/^[a-z ]+$/.test(l)&&l.split(' ').some(x=>!PICS[x]))add(page,'unknown picture '+l);if(p.slice(0,-1).some(x=>/^[a-z ]+$/.test(x)))add(page,'picture is not last')}}
  const check=()=>{const t=sqlText();
    const plain=t.replace(/\\$\\$[^]*?\\$\\$/g,"''").replace(/E'(\\\\\\\\.|[^'])*'/g,"''").replace(/'[^']*'/g,"''");
    if(/[‹›«»\\[\\]{}|]|undefined/.test(plain)&&!/:=|ARRAY|\\[/.test(plain))add(page,'leftover sign: '+t);
    if((plain.match(/\\(/g)||[]).length!==(plain.match(/\\)/g)||[]).length)add(page,'brackets: '+t);
    if(plain.replace(/''/g,'').includes("'"))add(page,'quotes: '+t);
    if(/[^ \\n] {2,}/.test(plain)||/ (\\n|;|$)/.test(plain)||/\\n\\n/.test(t)||/^\\s/.test(t))add(page,'spaces: '+t);
    if(/;;|,\\s*[;)]|\\(\\s*,/.test(plain))add(page,'comma or semicolon: '+t);
    for(const g of [...(D.one||[])])if(g.filter(on).length!==1)add(page,'not exactly one of '+g);for(const g of D.some||[])if(!g.some(on))add(page,'none of '+g);
    return t};
  set(fresh());past=[];ex[page]=[[S.on.join(' '),check()]];const seen=new Set([ex[page][0][1]]);
  for(const i of ids){set(fresh());const was=sqlText();const chosen=on(i);toggle(i);const t=check();if(t===was&&!chosen)add(page,'part changes nothing: '+i);if(!seen.has(t)){seen.add(t);ex[page].push([S.on.join(' '),t])}}
  const uses=k=>shown().some(l=>l[1].includes('\u00ab'+k+'\u00bb'));
  for(const k of Object.keys(D.pick)){set(fresh());for(const i of [null,...ids]){if(i){set(fresh());if(!on(i))toggle(i)}if(uses(k))break}
    if(!uses(k)){for(const i of ids)if(!uses(k)&&!on(i))toggle(i)}
    if(!uses(k))find:for(const i of ids)for(const a of Object.keys(D.pick))for(const v of D.pick[a]){if(a===k)continue;set(fresh());if(!on(i))toggle(i);if(!uses(a))break;S.v[a]=v;if(uses(k))break find}      // a list that comes with a choice in another list
    if(!uses(k)){add(page,'list never shown: '+k);continue}
    const base=JSON.stringify(S);for(const v of D.pick[k].slice(1)){set(JSON.parse(base));S.v[k]=v;const t=check();if(!seen.has(t)){seen.add(t);ex[page].push([k+'='+v,t])}}}
  const n=ids.length,many=Math.min(1<<Math.min(n,20),600);for(let c=0;c<many;c++){set(fresh());for(let i=0;i<n;i++)if((1<<n)<=600?(c>>i&1):Math.random()<.5)toggle(ids[i]);seen.add(check())}
  set(fresh());past=[];draw=d;for(const i of ids)if(!on(i)&&!ids.some(x=>on(x)&&clash(x,i))&&!(D.one||[]).some(g=>g.includes(i)))toggle(i);draw();const t=sqlText();if(!seen.has(t)||ex[page].every(e=>e[1]!==t))ex[page].push(['all: '+S.on.join(' '),check()]);
  if(${SAME})add(page,'screen is not the copied SQL');
  if(document.documentElement.scrollWidth>innerWidth)add(page,'too wide');
  const last=[...document.querySelectorAll('#tree .card')].pop();if(ids.length&&!last)add(page,'no parts in the tree');
  set(fresh());past=[];draw();
}
return [res,ex,Object.keys(PAGES).length,ALL.length,ALL.filter(n=>!PAGES[n])]})()`);
fs.writeFileSync(out+'/examples.json',JSON.stringify(r[1],null,1));
ok('every name in the tree has a page',!r[4].length,r[4].join(', '));ok(r[2]+' pages are clean',!r[0].length,r[0].length+' problems');for(const x of [...new Set(r[0].map(x=>x.slice(0,260)))].slice(0,+process.env.MAX||60))console.log('   ',x);
console.log('    examples:',Object.values(r[1]).flat().length);
ok('no script errors',!errs.length,errs.slice(0,3).join());console.log(bad?bad+' FAILED':'ALL PASSED');ws.close();ch.kill();process.exit(bad?1:0);
