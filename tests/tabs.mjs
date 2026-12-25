// tabs.mjs OUT PAGE PORT WIDTH : opens all tabs of every name and checks the content and the look of Examples and Performance tips
import {openPage} from './lib.mjs';
const [,,out,P,port,w]=process.argv,p=await openPage('../'+P,+port,+w,900),{ev,shot,errs,sleep}=p;let bad=0,n=0;const ok=(t,c,x='')=>{n++;if(!c){bad++;console.log('FAIL',t,x)}};
const r=await ev(`(()=>{const bad=[],say=(s,...x)=>bad.push([s,...x].join(' | ')),ALL=Object.keys(PAGES),count={names:ALL.length,examples:0,tips:0};
 const plain=s=>s.replace(/ \\(.*\\)$/,'').toUpperCase(),vis=q=>!$(q).hidden&&$(q).getClientRects().length>0;
 // the words of the name in this order, other words may stand between them
 const inOrder=(t,m)=>new RegExp('(^|[^A-Z_])'+m.split(' ').map(x=>x.replace(/[^A-Z_0-9]/g,'')).join('[^A-Z_0-9][^;]{0,400}?'),'').test(t);
 // the first words that must be in one example
 const must=s=>{const c=now0,m=s.match(/^PL\\/vSQL (.*)/);if(m)return m[1].replace('cursor ','').replace('BEGIN ... END','BEGIN').split(' / ')[0];if(s==='Run DBD from the command line')return'DESIGNER_CREATE_DESIGN';if(s==='COPY LOCAL')return'FROM LOCAL';if(s==='COPY FROM VERTICA')return'FROM VERTICA';if(s==='EXPORT TO ICEBERG')return'ICEBERGCATALOG';if(s==='CREATE EXTERNAL TABLE ICEBERG')return'STORED BY ICEBERG';if(/^CREATE FLEXIBLE/.test(s))return'CREATE FLEX';if(s==='CREATE TEMPORARY TABLE')return'TEMP';if(s==='CREATE LOCAL TEMPORARY VIEW')return'CREATE';if(s==='CREATE DATA LOADER FOR KAFKA')return'KAFKASOURCE';if(s==='ALTER PROFILE RENAME')return'RENAME TO';return plain(s)};
 for(const s of ALL){now=null;page(s);const d=DOCS[s];if(!d){say(s,'no data');continue}
  if(!vis('#tabSql')||!vis('#sqlPane')||$('#tabSql').textContent!=='SQL')say(s,'SQL tab');if(sqlText().trim().length<3)say(s,'SQL empty');
  for(const [k,q] of [['ex','#ex'],['tips','#perf']]){tab(k);if(!vis(q)||vis('#sqlPane'))say(s,k,'not open');const P=$(q),R=P.getBoundingClientRect();if(P.scrollWidth>P.clientWidth+1)say(s,k,'too wide',P.scrollWidth-P.clientWidth);
   for(const e of P.querySelectorAll('.code div,h3,.btn,.tip>*')){const b=e.getBoundingClientRect();if(b.width&&(b.right>R.right+1||b.left<R.left-1)){say(s,k,'outside',e.textContent.slice(0,50));break}}}
  const ex=$('#ex'),M=must(s);count.examples+=d.length;if(!d.some(e=>inOrder(e.text.toUpperCase(),M)))say(s,'no example with',M);if((ex.textContent+$('#perf').textContent).includes('undefined'))say(s,'undefined');
  for(const [i,e] of d.entries()){if(!e.title||!e.text.trim())say(s,'empty example',i);if(!/;$|^\\\\\\.$/.test(e.text.trim().split('\\n').pop()))say(s,'example without ; at the end',i);if((e.text.match(/'/g)||[]).length%2)say(s,'open quote',i);if(e.need&&!NEED[e.need])say(s,'unknown need',e.need)}
  const shown=[...ex.querySelectorAll(':scope>section:not(#samp)>.code')].map(c=>[...c.children].map(x=>' '.repeat(Math.round(parseFloat(x.style.paddingLeft))-4)+x.textContent).join('\\n'));d.forEach((e,i)=>{if(shown[i]!==e.text)say(s,'example is shown differently',i)});
  const T=[...$('#perf').querySelectorAll('.tip')];count.tips+=T.length;if($('#tabTips').hidden||!T.length)say(s,'no tip at the start');for(const t of T)if(t.textContent.trim().length<30)say(s,'short tip',t.textContent)}
 return{bad,count}})()`);
ok('all tabs of every name',!r.bad.length,r.bad.length+' problems\n'+r.bad.join('\n'));ok('346 names',r.count.names===346,r.count.names);
console.log('names',r.count.names,'examples',r.count.examples,'names with tips at the start: all, tips',r.count.tips);
const c=q=>ev(`document.querySelector(${JSON.stringify(q)}).click()`);
await ev("window._c='';navigator.clipboard.writeText=async t=>{window._c=t};go('SELECT')");await c('#tabEx');await c('#ex [data-copy="0"]');await sleep(50);ok('Copy of an example',await ev('_c')==='SELECT * FROM my_orders;');await c('#ex [data-copy=s]');await sleep(50);ok('Copy of the sample tables',(await ev('_c')).startsWith('CREATE TABLE my_orders'));
ok('sample tables are closed',await ev("$('#samp').lastElementChild.hidden"));await c('#samp .why');ok('and open',await ev("!$('#samp').lastElementChild.hidden"));
const key=async k=>{await ev(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true}))`);return ev("document.activeElement.id+$('#sqlPane').hidden+$('#ex').hidden+$('#perf').hidden")};
await ev("tab('sql');$('#tabSql').focus()");ok('arrow keys',await key('ArrowRight')==='tabExtruefalsetrue'&&await key('ArrowRight')==='tabTipstruetruefalse'&&await key('ArrowRight')==='tabSqlfalsetruetrue'&&await key('ArrowLeft')==='tabTipstruetruefalse');
await ev("tab('ex')");await ev("toggle('where')");ok('a click on a part keeps the tab',await ev("!$('#ex').hidden"));await c('#tabSql');ok('the SQL is not changed by the tabs',(await ev('sqlText()')).includes('WHERE'));
await shot(out+'/tabs_'+w+'.png');ok('no script errors',!errs.length,errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');p.close();process.exit(bad?1:0);
