// + and - on every list of every statement. node lists.mjs OUT_FOLDER [NAME.html]
import fs from 'node:fs'; import {openPage} from './lib.mjs';
const p=await openPage(new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).pathname,9423),out=process.argv[2]||'.';
const r=await p.ev(`(()=>{const res=[],bad=[];
const text=()=>{const f=n=>n.nodeType===3?n.data:n.matches('.sg,.cap2,.pm,.add')?'':n.dataset.k?(HIDE.includes(n.value)?'\\u0001':n.value):[...n.childNodes].map(f).join('')+(n.matches('.ln,.inq')?' ':'');return [...document.querySelectorAll('#sql .main>.ln>.txt')].map(f).join(' ')};
const nz=s=>s.replace(/\\u0001 ?/g,'').replace(/ \\(SELECT …\\)/g,'').replace(/\\s+/g,'').replace(/'/g,'');
const odd=(n,what,s)=>{if(/\\)\\s*\\n\\s*\\((?!SELECT)/.test(s)&&!/WHERE|CHECK|HAVING/.test(s))bad.push([n,what,'no comma between rows',s]);if(/\\bundefined\\b|NaN|\\[object|[⟨⟩⟦⟧‹›«»⟪⟫]|\\{\\w+[.#]?\\}|\\\\n/.test(s))bad.push([n,what,'odd text',s]);const t=s.replace(/'(?:[^']|'')*'/g,'');if((t.match(/'/g)||[]).length)bad.push([n,what,'quotes',s]);if((t.match(/\\(/g)||[]).length!==(t.match(/\\)/g)||[]).length)bad.push([n,what,'brackets',s])};
for(const n of ALL){try{now=null;page(n);if(!DEF.rep)continue;const ids=['',...Object.keys(PARTS)],seen=new Set();
 for(const id of ids){set(fresh());if(id&&!on(id))toggle(id);draw();
  for(const b of document.querySelectorAll('#sql [data-more]')){const [g,i]=b.dataset.more.split(':'),q=scopeOf(b);const key=q+'/'+g;if(seen.has(key))continue;seen.add(key);
   set(fresh());if(id&&!on(id))toggle(id);const before=sqlText();
   let k=0;const push=()=>{const bs=[...document.querySelectorAll('#sql [data-more]')].filter(x=>x.dataset.more.split(':')[0]===g&&scopeOf(x)===q);if(!bs.length)return false;bs[bs.length-1].click();return true};
   while(k<2&&push())k++;const s=sqlText();odd(n,key,s);if(k&&s===before)bad.push([n,key,'+ changes nothing',s]);
   if(nz(text())!==nz(s))bad.push([n,key,'screen is not SQL',nz(text())+' ### '+nz(s)]);
   const v=enter(q,()=>rep(g).one?nums(g).map(i=>val(base(g)[2]?g+'_'+i:g+i)):[]);if(g!=='w'&&new Set(v).size!==v.length)bad.push([n,key,'the same value twice',s]);
   res.push([n,id,key,k,s]);
   for(let j=0;j<k;j++){const bs=[...document.querySelectorAll('#sql [data-less]')].filter(x=>x.dataset.less.split(':')[0]===g&&scopeOf(x)===q);bs[bs.length-1].click()}
   if(sqlText()!==before)bad.push([n,key,'- does not go back',sqlText()+' ### '+before]);
  }}}catch(e){bad.push([n,'','script error',e.stack.slice(0,500)])}}
return {res,bad}})()`);
fs.writeFileSync(out+'/lists.json',JSON.stringify(r.res));
console.log(r.res.length,'lists tested, problems:',r.bad.length,'script errors:',p.errs.length);for(const b of r.bad.slice(0,40))console.log(b.join(' | ').slice(0,420).replace(/\n/g,' / '));console.log(r.bad.length||p.errs.length?'FAILED':'ALL PASSED');p.close();process.exit(r.bad.length||p.errs.length?1:0);
