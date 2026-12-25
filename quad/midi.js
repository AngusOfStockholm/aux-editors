// QuadraVerb Plus, service manual §11. Only a QuadMode *edit buffer* dump.
// Local patch numbers are deliberately absent from the message.
const QMidi=(()=>{
  const model=typeof module==='undefined'?Quad:require('./model.js');
  function encode(p){
    if(!model.valid(p)||p.modes[0]!==0)throw Error('Invalid QuadMode patch.');
    const [,pitch,delay,reverb]=p.modes,v=p.v;
    const data=new Uint8Array(128),words=new DataView(data.buffer);
    for(const [key,offset] of [['Low',0],['Mid',4],['High',9]]){
      words.setUint16(offset,v[key]);
      words.setUint16(offset+(key==='Mid'?3:2),280+Math.round(v[key+'Gain']*20));
    }
    data[6]=Math.round(100*v.width);
    data.set([pitch,v.pitchIn,v.wave,v.speed,v.depth,0,v.feedback,99+v.detune],0x1a);
    data[0x25]=v.trigger;
    data.set([delay,v.delayIn,99+v.blend],0x27);
    words.setUint16(0x2a,[v.mono,v.left,v.ping][delay]);
    data[0x2c]=delay===1?v.fbL:v.fb;
    words.setUint16(0x2d,v.right);
    data[0x2f]=v.fbR;
    data.set([reverb,0,v.revA,v.revB,v.input+99,v.pre,v.preMix+99,
      reverb===4?v.reverse:v.decay,v.diff-1,-v.lowTail,-v.highTail,v.density-1,
      reverb===4?0:v.gate,v.hold,v.release,v.floor],0x32);
    // QuadMode, pre-EQ, direct muted, effect levels. MOD targets off, depth neutral.
    data.set([0,0,0,v.master,v.pitch,v.delay,v.reverb],0x44);
    for(let i=0;i<8;i++)data[0x52+3*i]=99;
    data.set(Array.from(p.name.padEnd(14),c=>c.charCodeAt(0)),0x6a);
    const frame=[0xf0,0,0,0x0e,2,2,0x64];
    let bits=0,carry=0;
    for(const byte of data){
      carry=(carry<<8)|byte;bits+=8;
      while(bits>=7){
        bits-=7;
        frame.push((carry>>bits)&127);
      }
      carry&=(1<<bits)-1;
    }
    if(bits)frame.push(carry<<(7-bits));
    frame.push(0xf7);
    if(frame.length!==155)throw Error('Unexpected MIDI message length.');
    return Uint8Array.from(frame);
  }
  async function audition(port,p){
    const frame=encode(p);
    if(!port||port.type!=='output'||port.state!=='connected')throw Error('Select a connected MIDI output.');
    await port.open();
    if(port.state!=='connected'||port.connection!=='open')throw Error('MIDI output disconnected.');
    port.send(frame);
    return frame.length;
  }
  return {encode,audition};
})();
if(typeof module!=='undefined')module.exports=QMidi;
