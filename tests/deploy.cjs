const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const createDeployment=require('../deploy.js');
const Quad=require('../quad/model.js');
const QMidi=require('../quad/midi.js');
const Aux=global.Aux=require('../patches.js');
const Zoom=require('../midi.js');
const pages=['index.html','quadraverb.html'].map(name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
const toolbar=pages.map(s=>s.match(/<div class="deploy">[\s\S]*?<\/div>\s*<\/div>/)[0]);
assert.equal(toolbar[0],toolbar[1]);
for(const page of pages){
  assert.equal(page.match(/id="send"/g).length,1);
  assert(page.includes('src="deploy.js"'));
  assert(page.includes('<small>Config</small>'));
}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
async function exercise(source,send){
  const events={},writes=[];
  global.document=global.window={addEventListener:(type,fn)=>events[type]=fn};
  let patch=structuredClone(source),connects=0,resolve,config=0;
  const button={dataset:{},contains:node=>node===button},settings={},notice={dataset:{}};
  const deploy=createDeployment({
    button,settings,notice,current:()=>patch,configure(){config++},
    prepare:target=>{
      connects++;
      return new Promise(r=>resolve=()=>r({destination:'Test OUT',async write(){
        await send(target,writes);return 'Transfer complete';
      }}));
    }
  });
  const click=()=>{
    events.pointerdown({target:button});
    events.focusin({target:button});
    return button.onclick();
  };
  settings.onclick();
  assert.equal(config,1);
  await click();resolve();await wait();
  assert.equal(writes.length,0);
  assert.equal(button.textContent,'Confirm');
  events.keydown({key:'Escape'});
  assert.equal(button.textContent,'Send patch');
  await click();resolve();await wait();
  events.pointerdown({target:settings});
  assert.equal(button.textContent,'Send patch');
  await click();resolve();patch.name='Changed';
  await click();assert.equal(writes.length,0);
  assert.equal(notice.dataset.kind,'error');
  patch=structuredClone(source);
  const a=click(),b=click(),c=click();
  assert(button.disabled);
  assert.equal(writes.length,0);
  resolve();await Promise.all([a,b,c]);
  assert.equal(writes.length,1);
  assert.equal(button.textContent,'Send patch');
  assert.equal(notice.textContent,'Transfer complete');
  assert.equal(connects,4);
  deploy.cancel();
  deploy.arm(()=>{throw Error('Missing port')});
  assert.equal(button.textContent,'Send patch');
  assert.equal(notice.textContent,'Missing port');
  deploy.cancel();
  await click();events.pagehide();resolve();await wait();
  assert.equal(writes.length,1);
  assert.equal(button.textContent,'Send patch');
}
(async()=>{
  await exercise(Quad.bank[0],(patch,writes)=>QMidi.audition({
    type:'output',state:'connected',connection:'open',open(){},send:bytes=>writes.push(bytes)
  },patch));
  await exercise(Aux.bank[0],(patch,writes)=>writes.push(Zoom.uploadMessage(patch,848)));
  console.log('Both headers, cancellation, stale patches, connection failures and two-click transfers checked.');
})().catch(err=>{console.error(err);process.exitCode=1});

