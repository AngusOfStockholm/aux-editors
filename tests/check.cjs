const assert = require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const Aux=global.Aux=require('../patches.js');
const Pedal=require('../midi.js');
const Radar=require('../radar.js');
for(const fx of Object.values(Aux.effects)){
  const axes=Radar.axesFor(fx.params);
  assert(axes.length>=1 && axes.length<=10);
  assert.equal(axes.length,fx.params.filter(p=>!p.options).length);
  for(const a of axes){
    assert.notEqual(a.index,fx.dry);
    assert(!fx.params[a.index].options);
    const pos=d=>({x:a.x*d,y:a.y*d});
    for(let v=0;v<=a.max;v++){
      const point=pos(Radar.radius*v/a.max);
      if(v>0) assert.equal(Radar.pick(axes,point),a);
      assert.equal(Radar.raw(a,Radar.projection(a,point)),v);
      // Orthogonal motion must not change the parameter while dragging.
      point.x+=a.y*75;point.y-=a.x*75;
      assert.equal(Radar.raw(a,Radar.projection(a,point)),v);
    }
    assert.equal(Radar.raw(a,-1),0);
    assert.equal(Radar.raw(a,Radar.radius+50),a.max);
  }
}
console.log('Radar mapping checked for', Object.keys(Aux.effects).length, 'effects');
function pack(raw){
  const out=[0xf0,0x52,0,0x6e,0x64,0x12,1,raw.length&127,raw.length>>7];
  for(let i=0;i<raw.length;i+=7) {
    const group=raw.slice(i,i+7);
    out.push(group.reduce((f,v,k)=>f|((v>>7)<<(6-k)),0),...group.map(v=>v&127));
  }
  return Uint8Array.from([...out,0,0,0,0,0,0xf7]);
}
function roundtrip(p){
  const bytes=Aux.encode(p);
  assert.deepEqual(Aux.fromFile(Aux.parse(bytes)),{name:p.name,note:p.note??'',slots:p.slots});
  const data=new Uint8Array(848);data.set(bytes);
  const read=Pedal.unpack(pack(data));
  assert.deepEqual(read.bytes,bytes);
  assert(Pedal.matches(read,p.slots));
  assert.throws(()=>Aux.parse(bytes.slice(0,-1)));
}
const glyphs=global.Glyphs=require('../glyphs.js'), models=require('../models.js');
assert.deepEqual(Object.keys(glyphs).sort(),models.map(row=>row[0]).sort());
assert.equal(new Set(Object.values(glyphs).map(g=>g.svg)).size,models.length);
assert.equal(new Set(Object.values(glyphs).map(g=>g.name)).size,models.length);
assert.equal(new Set(Object.values(Aux.effects).map(f=>f.id)).size,149);
assert.equal(Object.values(Aux.effects).filter(f=>f.dry>=0).length,18);
const byCode=Object.fromEntries(Object.values(Aux.effects).map(f=>[f.code,f]));
assert.equal(Object.values(byCode).filter(f=>f.gear).length,36);
assert(byCode.STONEPHA.description.endsWith('Think: EH Small Stone'));
assert(byCode.Shimmer.description.endsWith('Think: Strymon blueSky · Shimmer'));
assert.equal(byCode.SHMR_PLT.gear,'');
assert.equal(Aux.effects.DRV_ECO.dry,-1);
for(const [key,f] of Object.entries(Aux.effects)){
  const [code,,alias,table]=models.find(row=>row[1]===f.id);
  assert.equal(f.code,code);
  const glyph=glyphs[code];
  assert(glyph.name && glyph.svg.includes('stroke="currentColor"'),code);
  assert(!/<(?!\/?(?:g|path|circle|ellipse|rect)\b)|NaN|undefined|Infinity|href=/.test(glyph.svg),code);
  assert(f.description.length>40 && f.title && f.page>=3 && f.page<=32);
  assert.deepEqual(f.description.split('\n').slice(1),f.gear?['Think: '+f.gear]:[],code);
  assert.equal(f.params.length,table.length);
  for(const [i,p] of f.params.entries()){
    if(p.options && i!==f.dry)assert.equal(p.options.length,p.max+1);
    assert.equal(p.max,table[i][1]-(key==='slap'&&i===0?1:0),key+' '+p.label);
  }
  if(f.reference)continue;
  const slot={key,values:f.defaults};
  roundtrip({name:'Test',slots:f.dry>=0?[slot]:[Aux.bank[0].slots[0],slot]});
}
for(const p of Aux.starters){
  roundtrip(p);
  assert.deepEqual(Buffer.from(Aux.encode(p)),fs.readFileSync(path.join(__dirname,'../presets',p.name+'.70cdrp.zptc')));
  assert(Aux.effects[p.slots.at(-1).key].tags.includes('W'));
}
const saved={};
global.localStorage={getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v};
const lib=require('../library.js');
const ping='PP_DLY_M';
for(const query of ['ping','pong','pingpong','Ping Pong Delay','PING-PONG','P‑P Delay','pp delay']){
  for(const first of [true,false]){
    const all=lib.results(query,'',new Set(),{first});
    assert.equal(all.matches[0],ping,query);
    assert(all.matches.includes('FLTERPPD')||query.toLowerCase().includes('p delay'));
    assert.equal(all.hidden.length,0);
    for(const [family,tags] of [['Reverb',[]],['',['D']],['',['L','W']],['',['R']]]){
      const {matches,hidden}=lib.results(query,family,new Set(tags),{first});
      assert.equal(hidden[0],ping);
      assert(!matches.includes(ping));
      assert.equal(matches.length+hidden.length,all.matches.length);
    }
  }
}
assert.equal(lib.results('','',new Set(),{first:true}).matches.length,149);
const pair=lib.starterFor(ping);
assert.equal(pair.slots[pair.focus].key,ping);
assert.equal(pair.slots[0].key,'slap');
assert.equal(pair.slots[0].values[Aux.effects.slap.dry],0);
assert.throws(()=>Aux.check([pair.slots[1]]));
console.log('Ping-pong search, filter visibility and wet starter checked.');
for(const fx of Object.values(byCode)){
  if(fx.gear)assert(lib.searchText(fx).includes(fx.gear.toLowerCase()),fx.code);
}
assert(lib.searchText(byCode.STONEPHA).includes('ehx'));
assert(lib.searchText(byCode.STONEPHA).includes('electro-harmonix'));
assert(lib.searchText(byCode.SMS_DLY).includes('dd20'));
assert(!lib.searchText(byCode.SHMR_PLT).includes('bluesky'));
lib.record(['tri','tri','room']);
assert(lib.compare('uses','tri','room')<0);
assert(lib.compare('stars','room','church')<0);
lib.rate('room',5);
lib.rate('tri',4);
assert(lib.compare('stars','room','tri')<0);
assert(lib.compare('uses','room','tri')>0);
lib.rate('tri',5);
assert(lib.compare('stars','room','tri')>0);
lib.rate('tri',5);
assert.deepEqual(JSON.parse(saved['aux70-choices-v1']).tri,{stars:0,uses:2});
delete require.cache[require.resolve('../library.js')];
assert(require('../library.js').compare('stars','room','tri')<0);
console.log('Unique SVG glyphs, guide, starter chains, ratings, usage and persistence checked.');
for(const p of Aux.bank) {
  roundtrip(p);
  const bytes=new Uint8Array(848);
  bytes.set(Aux.encode(p));
  const packet=Pedal.uploadMessage(p,848);
  assert.deepEqual(packet.slice(0,5),[240,82,0,110,40]);
  assert.deepEqual(packet.slice(5,-1),Array.from(pack(bytes).slice(9,-6)));
  assert.equal(packet.at(-1),247);
  assert.throws(()=>Pedal.uploadMessage(p,bytes.length-1));
}
for(const n of [0,1,2,3,4,5,123,124]){
  const p={...Aux.bank[3],note:'X'.repeat(n)};
  roundtrip(p);
  const bytes=Buffer.from(Aux.encode(p)), offset=bytes.indexOf('TXE1');
  const padded=Math.ceil(n/4)*4;
  assert.equal(bytes.readUInt32LE(offset+4),padded);
  assert.equal(bytes.toString('ascii',offset+8,offset+8+padded),p.note.padEnd(padded,'\0'));
  assert.equal(bytes.toString('ascii',offset+8+padded,offset+12+padded),'EDTB');
}
for(const note of ['X'.repeat(125),'a\0b','a\nb','å'])
  assert.throws(()=>Aux.encode({...Aux.bank[0],note}));
const ports=['ZOOM MS Plus Series','MS-70CDR+','MS-70CDR Plus'].map(name=>({name,state:'connected'}));
for(const p of ports) assert.equal(Pedal.findPort([p,{name:'Keyboard',state:'connected'}],'input'),p);
assert.throws(()=>Pedal.findPort(ports,'output'));
assert.throws(()=>Pedal.findPort([{name:'MS-70CDR',state:'connected'}],'output'));

for(const [key,f] of Object.entries(Aux.effects)) {
  if(f.reference){
    assert.throws(()=>Aux.check([Aux.bank[0].slots[0],{key,values:f.defaults}]));
    continue;
  }
  const end={key,values:f.params.map((p,i)=>i===f.dry?0:p.max)};
  for(let n=2;n<=6;n++)roundtrip({name:'Test',slots:[Aux.bank[0].slots[0],...Array(n-1).fill(end)]});
  if(f.dry<0) assert.throws(()=>Aux.check([end]));
  else {end.values[f.dry]=1;assert.throws(()=>Aux.check([end]))}
}
// The settings dialog must allow exactly the removals that preserve wet routing.
for(const patch of [...Aux.bank,...Aux.starters,{slots:[Aux.bank[0].slots[0],Aux.bank[2].slots[0]]}]){
  patch.slots.forEach((_,i)=>{
    const remaining=patch.slots.filter((_,n)=>n!==i);
    if(Aux.removalReason(patch.slots,i))assert.throws(()=>Aux.check(remaining));
    else Aux.check(remaining);
  });
}
assert.match(Aux.removalReason(Aux.bank[0].slots,0),/at least one module/);
assert.match(Aux.removalReason(Aux.bank[3].slots,0),/Shimmer Reverb/);
assert.equal(Aux.removalReason(Aux.bank[3].slots,1),'');
assert.throws(()=>Aux.check([]));
assert.throws(()=>Aux.check(Array(7).fill(Aux.bank[0].slots[0])));
assert.throws(()=>Aux.parse(new Uint8Array(256)));
assert.throws(()=>Pedal.unpack(pack(new Uint8Array(256)).slice(1)));
if(process.argv[2]) {
  const dir=process.argv[2],files=fs.readdirSync(dir).filter(f=>f.endsWith('.zptc'));
  for(const file of files) {
    const p=Aux.parse(fs.readFileSync(path.join(dir,file)));
    for(const {fx,values} of p.slots){
      if(!fx)continue;
      fx.params.forEach((par,i)=>assert(values[i]<=par.max,file+' '+par.label));
      assert(values.slice(fx.params.length).every(n=>n===0),file+' extra values');
    }
    if(file.startsWith('044 ') && p.slots[0].fx===Aux.effects.slap) {
      assert.deepEqual(p.slots[0].values.slice(0,7),[99,20,46,0,0,1,1]);
      const rebuilt=Aux.encode(Aux.fromFile(p));
      const original=p.bytes.indexOf('EDTB')+8;
      const expected=Buffer.from(p.bytes.subarray(original,original+24));
      expected[11]&=~4;
      const start=Buffer.from(rebuilt).indexOf('EDTB')+8;
      assert.deepEqual(Buffer.from(rebuilt.slice(start,start+24)),expected);
      const noteStart=p.bytes.indexOf('TXE1')+8;
      assert.equal(p.note,p.bytes.toString('ascii',noteStart,original-8).replaceAll('\0',''));
      assert.equal(Aux.parse(rebuilt).note,p.note);
    }
  }
  console.log('Read',files.length,'native files');
}
// Slot 1 is the first effect processed even though the pedal draws it on the right.
const backwash=Aux.bank.find(p=>p.name==='Backwash');
const backwashBytes=Aux.encode(backwash);
const view=new DataView(backwashBytes.buffer);
assert.equal(view.getUint32(36,true),0x09000150);
assert.equal(view.getUint32(40,true),0x090001a8);
assert.deepEqual(Buffer.from(backwashBytes),fs.readFileSync(path.join(__dirname,'../presets/Backwash.70cdrp.zptc')));
const order=Aux.parse(backwashBytes);
assert(Pedal.matches(order,backwash.slots));
assert(!Pedal.matches({...order,slots:[...order.slots].reverse()},backwash.slots));

async function testMidi(){
  const device=new Pedal.Device();
  device.ready=true;
  device.request=async(message,accept)=>{
    assert.deepEqual(message,[0xf0,0x52,0,0x6e,0x33,0xf7]);
    assert(!accept([0xb0,0,0]));
    assert(!accept([0xb0,32,9]));
    assert(accept([0xc0,7]));
    return [0xc0,7];
  };
  assert.equal(await device.position(),98);
  await assert.rejects(device.upload(backwash,{memory:99}),/memory changed/);

  const p=Aux.bank[2], d=new Pedal.Device(), sent=[];
  const data=new Uint8Array(848);data.set(Aux.encode(Aux.bank[0]));
  const before=Pedal.unpack(pack(data));
  d.read=async()=>before;
  d.output={send:m=>{
    const incoming=Array.from(pack(data));
    incoming.splice(9,m.length-6,...m.slice(5,-1));
    d.read=async()=>Pedal.unpack(incoming);
  }};
  await assert.rejects(d.upload(p,Aux.parse(Aux.encode(p))),/changed/);
  const uploaded=await d.upload(p,before);
  assert.equal(uploaded.name,p.name);
  assert.equal(uploaded.note,p.note);
  assert.deepEqual(Aux.fromFile(uploaded).slots,p.slots);

  const raw=Aux.encode(p);
  // Start with DRY on and time at 1 ms.
  const edit=Buffer.from(raw).indexOf('EDTB')+8;
  raw[edit+11]|=4; raw[edit+3]&=63;raw[edit+4]=0;
  let previous=Aux.parse(raw);
  d.read=async()=>previous;
  d.output={state:'connected',send:m=>{
    sent.push(m);
    if(sent.length===3) previous=Aux.parse(Aux.encode(p));
  }};
  await assert.rejects(d.apply(Aux.bank[0].slots,previous));
  await assert.rejects(d.apply(p.slots,Aux.parse(Aux.encode(p))));
  assert.equal(sent.length,0);
  await d.apply(p.slots,previous);
  assert.deepEqual(sent.map(m=>m.slice(4,-1)),[[80],[100,32,0,0,7,0,0,0,0,0],[100,32,0,0,2,121,1,0,0,0],[81]]);
  previous=Aux.parse(raw);
  await assert.rejects(d.apply(p.slots,previous),/Readback/);
  assert.equal(sent.at(-1)[4],81);
  console.log('Patch round trips, dry locks, MIDI packing, change guards and simulated edits passed.');
}
testMidi().catch(e=>{console.error(e);process.exitCode=1});
