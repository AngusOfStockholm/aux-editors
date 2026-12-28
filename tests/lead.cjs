const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const aux=require('../patches.js');
const models=require('../models.js');
const Radar=require('../radar.js');
const lead=global.Aux=aux.createZoomPatches(true);
const midi=require('../midi.js');
global.Glyphs=require('../glyphs.js');
const lib=require('../library.js');
const root=path.join(__dirname,'..');
const pages=['index.html','quadraverb.html'].map(p=>fs.readFileSync(path.join(root,p),'utf8'));
for(const page of pages)assert(page.includes('href="index.html?mode=lead"'));
for(const [query,direct] of [['',false],['?mode=lead',true],['?mode=unknown',false]]){
  const env=vm.createContext({document:{documentElement:{dataset:{}}},location:{search:query},URLSearchParams});
  vm.runInContext(pages[0].match(/<script>([\s\S]*?)<\/script>/)[1],env);
  for(const file of ['models.js','guide.js','catalog.js','patches.js'])
    vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),env);
  assert.equal(vm.runInContext('Aux.direct',env),direct);
}
assert.equal(lead.bank.length,8);
assert.equal(lib.results('','',new Set()).matches.length,150);
assert.equal(lib.results('pingpong','',new Set()).matches[0],'PP_DLY_M');
function roundTrip(p){
  const raw=lead.encode(p);
  const parsed=lead.parse(raw);
  assert.deepEqual(lead.fromFile(parsed),{name:p.name,note:p.note,slots:p.slots,...(p.tempo&&p.tempo!==120?{tempo:p.tempo}:{})});
  assert(midi.matches(parsed,p.slots));
  const frame=midi.uploadMessage(p,848);
  assert.deepEqual(frame.slice(0,5),[240,82,0,110,40]);
  const reply=Uint8Array.from([240,82,0,110,100,18,1,80,6,...frame.slice(5)]);
  const read=midi.unpack(reply);
  assert.deepEqual(lead.fromFile(read),lead.fromFile(parsed));
}
for(const [key,f] of Object.entries(lead.effects)){
  const table=key==='BPM'?[]:models.find(row=>row[1]===f.id)[3];
  assert.deepEqual(f.defaults,table.map(r=>r[2]),key);
  assert(!f.reference);
  assert.equal(f.params.length,table.length);
  for(const [i,p] of f.params.entries()){
    assert.equal(p.max,table[i][1]);
    if(p.options)assert.equal(p.options.length,p.max+1);
    if(table[i][0].toLowerCase()==='dry'&&p.max===100)
      assert(Radar.axesFor(f.params).some(axis=>axis.index===i));
  }
  for(const values of [f.defaults,f.params.map(p=>p.max),f.params.map(()=>0)]){
    for(const enabled of [true,false]){
      const slot={key,values,...(!enabled?{enabled}:{})};
      roundTrip({name:'Test',note:'',slots:[slot]});
    }
  }
}
for(const p of lead.bank)roundTrip(p);
for(const p of aux.bank)roundTrip(p);
const bpm={key:'BPM',values:[]};
for(const tempo of [40,90,120,151,250])roundTrip({name:'Tempo',note:'',tempo,slots:[...lead.bank[0].slots,bpm]});
assert.throws(()=>lead.check([bpm,bpm]));
assert.throws(()=>lead.encode({...lead.bank[0],tempo:251}));
assert.throws(()=>lead.encode({...lead.bank[0],tempo:39}));
const single=lead.bank[0].slots[0];
assert.equal(single.key,'PP_DLY_M');
assert.equal(lead.removalReason([single,single],0),'');
assert(lead.removalReason([single],0));
roundTrip({name:'Six',note:'Six modules',slots:Array(6).fill(single)});
assert.throws(()=>lead.check(Array(7).fill(single)));
assert.throws(()=>lead.check([]));
assert.throws(()=>lead.check([{...single,enabled:'false'}]));
assert.throws(()=>lead.check([{...single,values:[0,0,0,101]}]));
assert.throws(()=>aux.check([single]));
assert.throws(()=>aux.check([{key:'tri',values:lead.effects.tri.defaults}]));
assert.throws(()=>aux.check([{...aux.bank[0].slots[0],enabled:false}]));
assert(aux.effects.LINESEL.reference);
assert(!lead.effects.LINESEL.reference);
const changed=lead.parse(lead.encode(lead.bank[0]));
changed.slots[0].enabled=false;
assert(!midi.matches(changed,lead.bank[0].slots));
console.log('LEAD–70 passed. All 149 effects plus tap tempo, native defaults, ranges, bypass, file and MIDI round trips, AUX isolation.');
