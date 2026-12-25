import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export async function openPage(file, port, w=1500, h=1000) {
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'vsb'));
  const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+prof,'--no-first-run','--window-size=920,780','about:blank'],{stdio:'ignore'});
  process.on('exit',()=>ch.kill()); const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let tab;
  for(let i=0;i<80&&!tab;i++){await sleep(200);try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}}
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},errs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)wait[d.id](d.result||d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)};
  const cmd=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
  const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw new Error(e.slice(0,200)+' => '+r.exceptionDetails.exception.description);return r.result.value};
  await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Emulation.setFocusEmulationEnabled',{enabled:true});await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await cmd('Page.navigate',{url:new URL('file://'+path.resolve(file)).href});
  for(let i=0;i<80;i++){await sleep(100);try{if(await ev("document.readyState==='complete'&&typeof go==='function'&&typeof INDEX==='object'"))break}catch{}}
  const shot=async n=>{await sleep(120);const r=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(n,Buffer.from(r.data,'base64'))};
  const size=(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  return {ev,cmd,errs,sleep,shot,size,close:()=>ch.kill()};
}
