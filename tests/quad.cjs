const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const Q=require('../quad/model.js');
const Radar=require('../radar.js');
assert.equal(Q.bank.length,8);
for(const p of Q.bank){
  assert(Q.valid(p),p.name);
  assert(Q.valid(JSON.parse(JSON.stringify(p))));
  assert(p.v.master && (p.v.pitch||p.v.delay||p.v.reverb));
}
const keyList=(p,i)=>Q.axes(p,i).map(a=>a.key);
let count=0;
for(let a=0;a<Q.types[1].length;a++)
for(let b=0;b<Q.types[2].length;b++)
for(let c=0;c<Q.types[3].length;c++){
  const p=Q.make('Test','',[0,a,b,c]);
  assert(Q.valid(p));
  assert.equal(keyList(p,1).length,a===4?1:a===5?2:3);
  assert.equal(keyList(p,2).includes('right'),b===1);
  assert.equal(keyList(p,3).includes('density'),c!==3);
  assert.equal(keyList(p,3).includes('reverse'),c===4);
  for(let i=0;i<4;i++){
    const axes=Radar.axesFor(Q.axes(p,i));
    for(const f of axes){
      for(const value of [f.min,p.v[f.key],f.limit]){
        const raw=Math.round(value*f.scale)-f.offset;
        assert.equal((Radar.raw(f,raw/f.max*Radar.radius)+f.offset)/f.scale,value);
      }
    }
  }
  count++;
}
assert.equal(count,90);
assert.equal(Q.snap('HighGain',-9.041),-9.05);
assert.equal(Q.snap('Mid',12000),9999);
assert.equal(Q.snap('width',1.2155),1.22);
assert.equal(Q.snap('left',800),400);
const eq=Q.make('Adjacent','',undefined,{Low:600,Mid:800,High:3600});
const eqAxes=Q.axes(eq,0);
const bounds=key=>eqAxes.find(f=>f.key===key).bounds();
assert.deepEqual(bounds('Low'),[20,799]);
assert.deepEqual(bounds('Mid'),[601,3599]);
assert.equal(Q.snap('Low',970,eq.v),799);
eq.v.Mid=Q.snap('Mid',9000,eq.v);
assert.equal(eq.v.Mid,3599);
assert.deepEqual(bounds('High'),[3600,18000]);
assert.equal(Q.snap('High',2000,eq.v),3600);
assert.deepEqual(bounds('Low'),[20,999]);
for(const mid of [200,500,2000,7600,9999]){
  const v={Low:999,Mid:mid,High:2000};
  assert(Q.orderBands(v));
  assert(v.Low<mid&&v.High>mid);
  assert(!Q.orderBands(v));
}
for(const patch of [null,{},Q.make('a'.repeat(15)),Q.make('name','',[0,0,4,0]),
    ...[{left:401},{width:1.101},{HighGain:.01},{pitchIn:2},{input:-100},{gate:'0'},{extra:1}]
    .map(values=>Q.make('Test','',undefined,values))])assert(!Q.valid(patch));
const page=fs.readFileSync(path.join(__dirname,'../quadraverb.html'),'utf8');
for(const [,file] of page.matchAll(/<script src="([^"]+)"/g)){
  const script=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  assert(!/requestMIDIAccess|\.send\(|fetch\(/.test(script));
}
console.log(count,'QuadMode combinations, local bank, ranges and import guards checked.');
