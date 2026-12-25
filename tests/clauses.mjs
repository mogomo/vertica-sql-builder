// The parts of SELECT for WITH, UNION, TIMESERIES, MATCH, ROLLUP, CROSS JOIN and others: node clauses.mjs OUT_FOLDER [PAGE]
import {openPage} from './lib.mjs'; import {SAME} from './same.mjs';
const p=await openPage(new URL('../'+(process.argv[3]||'vertica_sql_builder_26_3.html'),import.meta.url).pathname,9417,1200,860),{ev}=p,out=process.argv[2]||'.';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,c?'':x)};
const on=(...l)=>ev(`(()=>{go('SELECT');activate('');set(fresh());past=[];for(const i of ${JSON.stringify(l)})if(!on(i))toggle(i);draw();return sqlText()})()`);
const flat=s=>s.replace(/\s+/g,' '),has=(n,s,...w)=>{const t=flat(s);ok(n,w.every(x=>t.includes(x)),t)},not=(n,s,...w)=>{const t=flat(s);ok(n,!w.some(x=>t.includes(x)),t)};
const act=(b,l)=>ev(`(()=>{activate('${b}');for(const i of ${JSON.stringify(l)})toggle(i);draw();return sqlText()})()`),parts=()=>ev("S.on.join(' ')");
const pick=(k,v)=>ev(`(()=>{const e=$('#sql [data-k="${k}"]');e.value=${JSON.stringify(v)};for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}));return sqlText()})()`),plus=x=>ev(`(()=>{$('[data-more="${x}"]').click();return sqlText()})()`);
let s=await on('with');has('WITH: a name, and the main SELECT reads it',s,'WITH my_customers AS ( SELECT','FROM customer_dimension) SELECT','FROM my_customers;');
s=await pick('qn1','big_customers');has('a new name is also used after FROM',s,'WITH big_customers AS','FROM big_customers;');
s=await on('with','where');has('WITH gives every column that the main SELECT uses',s,'customer_region FROM customer_dimension)','WHERE customer_region =');
s=await on('with','wcols');has('names for the columns',s,'my_customers (customer_name, customer_state) AS (');
s=await on('with','mat');has('materialization hint',s,'WITH /*+ENABLE_WITH_CLAUSE_MATERIALIZATION*/');
s=await on('rec');has('WITH RECURSIVE',s,'WITH RECURSIVE numbers (n) AS (','UNION ALL','FROM numbers;');
s=await on('set');has('UNION: the second SELECT has the same columns',s,'SELECT customer_name, customer_state FROM customer_dimension UNION ALL ( SELECT employee_last_name, employee_state FROM employee_dimension);');
const cols=()=>ev("(()=>{const n=nums('c').length;return nums('u').every(i=>inn('u'+i,()=>nums('c').length===n&&on('group')===enter('',()=>on('group'))))})()");
await plus('c:1');ok('+ on a column: both SELECTs get one',await cols());for(const v of['UNION','INTERSECT','EXCEPT'])has(v,await pick('ut1',v),v+' (');
await on('set');s=await act('u1',['group']);ok('GROUP BY in the second SELECT: also in the first',await cols()&&(s.match(/GROUP BY/g)||[]).length===2,s);s=await act('u1',['group']);ok('and it is removed in both',await cols()&&!s.includes('GROUP BY'),s);
s=await on('set','group');ok('GROUP BY in the first SELECT: also in the second',(s.match(/GROUP BY/g)||[]).length===2,s);s=await on('set','order');has('ORDER BY is after the last SELECT',s,') ORDER BY');
s=await on('ts');has('TIMESERIES with PARTITION BY',s,'TS_FIRST_VALUE(temperature)',"TIMESERIES slice_time AS '1 minute' OVER (PARTITION BY sensor_id ORDER BY read_time);");
s=await on('match');has('MATCH',s,'MATCH (PARTITION BY customer_key ORDER BY click_time DEFINE visit AS',"PATTERN my_steps AS (visit look* buy) ROWS MATCH FIRST EVENT);");
s=await on('match','ts');has('MATCH, then TIMESERIES: PARTITION BY stays',s,'OVER (PARTITION BY');not('only one of the two',s,'MATCH (');
s=await ev("(()=>{go('SELECT');set(fresh());S.on.push('join');S.v.jk1=QUERY;begin('j1');inn('j1',()=>toggle('ts'));return sqlText()})()");has('TIMESERIES inside a JOIN has the join column',s,'PARTITION BY customer_key','= s1.customer_key');
s=await on('roll');has('ROLLUP',s,'GROUP BY ROLLUP (');has('CUBE',await pick('gk','CUBE'),'GROUP BY CUBE (');has('GROUPING SETS',await pick('gk','GROUPING SETS'),'GROUP BY GROUPING SETS (');
await on('join');s=await pick('jt1','CROSS');has('CROSS JOIN',s,'CROSS JOIN');not('CROSS JOIN has no ON',s,' ON ');s=await pick('jt1','NATURAL');has('NATURAL JOIN',s,'NATURAL JOIN');not('NATURAL JOIN has no ON',s,' ON ');
await on('into');s=await pick('it','TEMP TABLE');has('INTO TEMP TABLE',s,'INTO TEMP TABLE');has('ON COMMIT',await pick('ic','ON COMMIT DELETE ROWS'),'ON COMMIT DELETE ROWS');
has('LIMIT OVER',await on('over'),'LIMIT 3 OVER (PARTITION BY');await on('at');has('AT EPOCH LATEST',await pick('ak','EPOCH LATEST'),'AT EPOCH LATEST SELECT');has('FOR UPDATE OF',await on('upd','of'),'FOR UPDATE OF customer_dimension;');has('MATCH_COLUMNS',await on('mc'),"MATCH_COLUMNS('");
s=await ev("(()=>{go('SELECT');set(fresh());S.on.push('with','where');S.v.wo1=EXISTS;begin('w1');return sqlText()})()");has('WITH gives the column that EXISTS uses',s,'customer_key FROM customer_dimension)','= my_customers.customer_key');
// what the server refuses
for(const l of['with into','with upd','rec with','set into','set upd','match distinct','match group','match ts','match mc','match over','ts group','ts mc','ts over','over order','over offset','over distinct','mc group','mc set'])for(const [a,b] of [l.split(' '),l.split(' ').reverse()]){await on(a,b);const n=(await parts()).split(' ');ok(`not together: ${a}, ${b}`,n.includes(b)&&!n.includes(a),n.join(' '))}
// search
for(const[w,t]of[['ROLLUP','ROLLUP ('],['CUBE','CUBE ('],['GROUPING SETS','GROUPING SETS ('],['INTERSECT','INTERSECT'],['EXCEPT','EXCEPT'],['MINUS','EXCEPT'],['CROSS JOIN','CROSS JOIN'],['NATURAL JOIN','NATURAL JOIN'],['INTO TEMP','INTO TEMP TABLE'],['AT EPOCH','AT EPOCH'],['CTE','WITH my_'],['RECURSIVE','WITH RECURSIVE'],['TIMESERIES','TIMESERIES'],['MATCH_COLUMNS','MATCH_COLUMNS(']]){
  await ev("(()=>{go('SELECT');set(fresh());now=null;page('');q.focus();q.select()})()");await p.cmd('Input.insertText',{text:w});await p.sleep(60);for(const type of['keyDown','keyUp'])await p.cmd('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await p.sleep(80);s=await ev("now==='SELECT'?sqlText():'page '+now");has('search '+w,s,t)}
// screen = copied SQL, messages, looks
for(const l of[['with','set','order'],['rec','where'],['ts','join'],['match','where'],['roll','having'],['with','mat','wcols','join','over'],['into'],['upd','of']]){await on(...l);ok('screen = copied SQL: '+l.join(' '),!await ev(SAME));ok('no scroll to the side: '+l.join(' '),await ev('document.documentElement.scrollWidth<=innerWidth'))}
for(const[m,l]of[['dark',['with','set','order']],['light',['match','order']],['light',['ts','where']]]){await ev(`setTheme('${m}')`);await on(...l);await p.sleep(900);await p.shot(`${out}/clauses_${l[0]}.png`)}
ok('no script errors',!p.errs.length,p.errs.join());console.log(bad?bad+' FAILED':'ALL PASSED');p.close();process.exit(bad?1:0);
