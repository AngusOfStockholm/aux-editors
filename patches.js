// MS-70CDR+ only. See README for the Zoom Explorer protocol and PTCF references.
// Parameter order follows the pedal, including switches that are separate from the radar chart.
function createZoomPatches(direct=false) {
  const scale = (label, max = 100, offset = 0, unit = '') => ({label, max, offset, unit});
  const choice = (label, ...options) => ({...scale(label, options.length - 1), options});
  const dry = choice('Dry', 'Off', 'On'), tail = choice('Tail', 'Off', 'On');
  const tone = scale('Tone'), decay = scale('Decay'), mix = scale('Mix');
  const pre = scale('Pre-delay', 200, 0, 'ms');
  const chorus = [scale('Depth'), scale('Speed'), tone, mix, dry];
  const pre1 = scale('Pre-delay',199,1,'ms'), vol = scale('Volume');
  const lo = scale('Lo damp'), hi = scale('Hi damp');
  const effects = {
    church: {id: 0x09000091, title:'Church Reverb', params:[pre,decay,tone,mix,scale('Hi damp'),dry,tail]},
    tri: {id: 0x06000041, title:'Tri Chorus', params:chorus},
    slap: {id: 0x08000071, title:'Slap Back Delay', params:[
      scale('Time',299,1,'ms'),scale('Repeat'),mix,choice('Subdivision','Quarter','Dotted 8th','P-P'),
      choice('Output','Mono','Stereo'),dry,tail]},
    reverse: {id: 0x09000150, title:'Reverse Reverb', params:[decay,tone,dry,mix,tail]},
    room: {id: 0x090000a1, title:'Ambience Reverb', params:[pre,decay,tone,mix,dry,tail]},
    green: {id: 0x06000038, title:'Green Chorus', params:chorus},
    lofi: {id: 0x09000130, title:'Lo-Fi Reverb', params:[choice('Pre-delay','Short','Long'),decay,tone,mix,dry,tail]},
    shimmer: {id: 0x090001a8, title:'Shimmer Reverb+', params:[pre1,decay,mix,tail,lo,hi], defaults:[39,72,48,0,80,45]},
    hall: {id: 0x09000081, title:'HD Hall', params:[pre1,decay,mix,tail,lo,hi], defaults:[30,52,55,0,65,58]},
    cave: {id: 0x09000140, title:'Cave Reverb', params:[pre,decay,tone,mix,tail], defaults:[62,52,54,40,0]},
    plate: {id: 0x09000051, title:'Plate Reverb', params:[pre1,decay,scale('Color'),mix,lo,hi,vol,tail], defaults:[8,52,58,44,74,60,80,0]},
    detune: {id: 0x06000081, title:'Detune', params:[scale('Cents',50,-25),scale('Pre-delay',50,0,'ms'),scale('Tone',10),mix,vol], defaults:[32,12,8,52,80]},
    stereo: {id: 0x06000061, title:'Stereo Chorus', params:[scale('Depth'),scale('Rate',49,1),scale('Tone',10),mix,vol], defaults:[61,16,7,48,80]}
  };
  const catalog=typeof module==='undefined'?Catalog:require('./catalog.js');
  catalog.populate(effects,direct);
  // The built-in BPM utility has no ZD2 and no EDTB parameters. It uses
  // one slot and controls the patch's shared PRM2 tempo.
  if(direct)effects.BPM={
    id:0x07000ff0,code:'BPM',alias:'BPM',title:'Tap Tempo',group:'Special',order:10,
    params:[],defaults:[],dry:-1,tags:'',gear:'',
    description:'Tap the footswitch to set the patch tempo for synced effects. One BPM module per patch.',
    glyph:{name:'Pendulum',svg:'<g stroke="currentColor" stroke-width="2.4" fill="none"><path d="M7 39h34M10 39l7-31h14l7 31" fill="#b5d5e0"/><path d="M24 33 37 4M15 17h13M14 23h10"/><circle cx="24" cy="33" r="3" fill="#ff692b"/></g>'}
  };
  // Values are raw parameter indices. Slap Back time index 0 is 1 ms.
  const bank = direct ? directBank() : [
    ['Glass Hall','church','Pads','Long, dark reflections leave room for the attack of a bright pad.',[42,78,46,100,72,0,0]],
    ['Slow Drift','tri','Chords','Three slow-moving voices widen a sustained saw chord.',[68,17,64,100,0]],
    ['Pulse Grid','slap','Arps','A 250 ms echo sits on the eighth notes at 120 BPM.',[249,36,100,0,1,0,0]],
    ['Backwash','reverse','Plucks','A soft reverse swell fills the spaces between plucked notes.',[76,58,0,100,0]],
    ['Tin Room','room','Percussion','Short, bright reflections put a hard drum machine in a small room.',[12,24,76,100,0,0]],
    ['Soft Keys','green','Keys','Gentle pitch movement softens the edges of FM keys.',[41,29,59,100,0]],
    ['Dust Cloud','lofi','Leads','A grainy, rolled-off tail trails a narrow mono lead.',[1,64,38,100,0,0]],
    ['Twin Hit','slap','Bass','One close repeat gives a short bass stab a second attack.',[82,0,100,0,1,0,0]]
  ].map(([name,key,voice,note,values]) => ({name,key,voice,note,values,fx:effects[key]}));
  if(!direct){
    for (const p of bank) {
      p.fx.defaults ??= p.values;
      p.slots = [{key:p.key,values:p.values}];
    }
    bank[1].slots.push({key:'plate',values:[18,47,45,34,72,58,80,0]});
    bank[3].slots.push({key:'shimmer',values:[29,62,38,0,80,58]});
    bank[5].slots.push({key:'detune',values:[19,16,7,38,80]});
  }
  function directBank(){
    const slot=(key,...values)=>({key,values:values.length?values:[...effects[key].defaults]});
    const sound=(name,voice,note,...slots)=>({name,voice,note,slots});
    return [
      sound('Ping-Pong','Sequence','Play short notes and leave space for the echoes. Mix sets the echo level around the original attack.',
        slot('PP_DLY_M')),
      sound('Double Take','Mono lead','A quiet second voice sits seven cents up. A short plate softens the space between notes.',
        slot('detune',32,13,7,35,80),slot('plate',17,39,54,22,82,61,80,0)),
      sound('Blue Hour','Keys','Slow chorus keeps the original keys in focus. A dark hall catches the releases.',
        slot('tri',66,12,60,37,1),slot('hall',29,57,26,0,74,45)),
      sound('Pocket Bass','Bass','One octave tucked below a single-note bass line. Adjust Dry level to bring the attack forward.',
        slot('OCTAVE_C',36,0,7,91,82,80),slot('COMP',4,0,6,78)),
      sound('Relay','Plucks','Pick dynamics open a resonant filter. A soft analog echo answers from side to side.',
        slot('A_FILTER',0,5,5,54),slot('ANDLY_C',946,2,23,27,6,80,1,0)),
      sound('Step Garden','Digital','A random low-pass filter moves through a sustained digital tone. Stereo chorus widens the steps.',
        slot('RNDMFLTR',2,14,54,80),slot('stereo',48,10,7,35,80)),
      sound('Split Level','Lead','Switch Line Selector off to skip the phaser and plate together. Set each path level independently.',
        slot('LINESEL'),slot('PHASER_C',1,70,12,38,80),slot('plate',6,36,49,21,76,62,80,0)),
      sound('Paper Moon','Texture','A trace of reduced resolution under the original note. Let the reverse swell emerge on long releases.',
        slot('BITCRUSH',5,4,7,32,80),slot('reverse',48,61,1,25,0))
    ];
  }
  function validate(fx, values) {
    if (!Object.values(effects).includes(fx) || fx.reference || !Array.isArray(values) || values.length !== fx.params.length ||
        (fx.dry>=0 && values[fx.dry] !== 0) || !fx.params.every((p,i) =>
          Number.isInteger(values[i]) && values[i] >= 0 && values[i] <= p.max)) {
      throw Error(direct?'Invalid module settings.':'Invalid settings or DRY is on.');
    }
  }
  // TXE1 in the factory bank uses printable ASCII, padded to four bytes.
  // Keep the editor within the longest description observed in that bank.
  const descriptionLimit=124;
  function descriptionError(text) {
    if(typeof text!=='string' || /[^ -~]/.test(text))
      return 'Use one line of plain ASCII text for the Zoom description.';
    return text.length>descriptionLimit?'Use at most '+descriptionLimit+' characters.':'';
  }
  const widths = [12,12,12,12,12,8,8,8,12,12,12,12];
  const ascii = (d, start, n) => String.fromCharCode(...d.slice(start,start+n)).split('\0')[0].trim();
  // Zoom Explorer's MS+ PTCF layout. EDTB slots are little-endian bit streams.
  function parse(bytes) {
    const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const u32 = pos => view.getUint32(pos,true);
    const invalid = () => { throw Error('Unsupported or damaged MS-70CDR+ patch.'); };
    if (bytes.length < 40 || ascii(bytes,0,4)!=='PTCF' || u32(8)!==2 || u32(16)!==0x40000) invalid();
    const length = u32(4), count = u32(12), chunks = new Map();
    if (count < 1 || count > 6 || length > bytes.length || length > 4096) invalid();
    for (let pos = 36 + count*4; pos < length;) {
      if (pos+8 > length) invalid();
      const tag = ascii(bytes,pos,4), end = pos+8+u32(pos+4);
      if (end > length || chunks.has(tag)) invalid();
      chunks.set(tag,bytes.subarray(pos+8,end));
      pos = end;
    }
    const edit = chunks.get('EDTB'), name = chunks.get('NAME'), prm = chunks.get('PRM2');
    if (edit?.length !== 24*count || name?.length !== 32 || prm?.length !== 32) invalid();
    const slots = [];
    for (let i=0; i<count; i++) {
      let bits = 0n;
      for(let j=23; j>=0; j--) bits = (bits<<8n) | BigInt(edit[24*i+j]);
      const enabled = Boolean(bits & 1n), id = Number((bits>>1n)&0x1fffffffn);
      if (u32(36+i*4) !== id) invalid();
      bits >>= 30n;
      const values = widths.map(w => {
        const value = Number(bits & BigInt((1<<w)-1));
        bits >>= BigInt(w);
        return value;
      });
      const fx = Object.values(effects).find(f => f.id===id);
      slots.push({id,enabled,fx,values});
    }
    const missing = (prm[2]>>6) | ((prm[3]&15)<<2);
    const english=chunks.get('TXE1');
    const note=english?ascii(english,0,english.length):'';
    const tempo=(prm[30]>>4)|((prm[31]&15)<<4);
    return {name:ascii(name,0,28),note,slots,missing,bytes:bytes.slice(0,length),tempo};
  }
  function check(slots) {
    if (!Array.isArray(slots) || !slots.length || slots.length>6)throw Error('Use one to six modules.');
    if (!direct && !(effects[slots[0].key]?.dry>=0))throw Error('Start with a module that can turn dry off.');
    if(slots.filter(s=>s.key==='BPM').length>1)throw Error('Use one BPM module per patch.');
    for (const {key,values,enabled=true} of slots) {
      if(typeof enabled!=='boolean'||(!direct&&!enabled))throw Error('Invalid module state.');
      validate(effects[key],values);
    }
  }
  function removalReason(slots,index) {
    if(slots.length===1)return 'A patch needs at least one module. Use Change above to replace this one.';
    if(!direct && index===0 && effects[slots[1].key].dry<0)
      return effects[slots[1].key].title+' cannot mute the dry signal. To remove slot 01, first put a module marked Dry off in slot 02.';
    return '';
  }
  function encode({name,slots,note='',tempo=120}) {
    check(slots);
    if(direct && (!Number.isInteger(tempo)||tempo<40||tempo>250))throw Error('Set tempo from 40 to 250 BPM.');
    if (!/^[ -~]{1,28}$/.test(name) || !name.trim()) throw Error('Use 1–28 plain characters for the name.');
    const error=descriptionError(note);
    if(error)throw Error(error);
    const padded=Math.ceil(note.length/4)*4;
    const n=slots.length, d=new Uint8Array(140+28*n+padded), view=new DataView(d.buffer);
    const u32 = (pos,v) => view.setUint32(pos,v,true);
    const write = (pos,str) => d.set(new TextEncoder().encode(str),pos);
    const chunk = (pos,tag,size) => {write(pos,tag); u32(pos+4,size)};
    chunk(0,'PTCF',d.length);
    u32(8,2); u32(12,n); u32(16,0x40000);
    write(26,name.padEnd(10).slice(0,10));
    const text=36+4*n, edit=text+24+padded, prm=edit+24*n+8;
    chunk(text,'TXJ1',0); chunk(text+8,'TXE1',padded);
    write(text+16,note);
    chunk(edit-8,'EDTB',24*n);
    slots.forEach(({key,values,enabled=true},i)=>{
      const id=effects[key].id;
      u32(36+i*4,id);
      let bits=(BigInt(id)<<1n)|BigInt(enabled), shift=30n;
      values.forEach((v,j)=>{bits |= BigInt(v)<<shift; shift += BigInt(widths[j])});
      for(let j=0;j<24;j++) { d[edit+i*24+j]=Number(bits&255n); bits >>= 8n; }
    });
    chunk(prm-8,'PRM2',32);
    d.set([0x80,0x0c],prm+9); // patch level 100, select first slot
    view.setUint16(prm+11,[0,0,2,0x42,0x642,0x8642,0x8642][n],true);
    view.setUint16(prm+30,(direct?tempo:120)<<4,true);
    chunk(prm+32,'NAME',32); write(prm+40,name.padEnd(28));
    return d;
  }
  function inspect(p) {
    if (p.missing) return 'Missing module';
    if (direct){
      if(p.slots.some(s=>!s.fx))return 'Empty or unknown module';
      return p.slots.filter(s=>s.enabled).length+' of '+p.slots.length+' modules on';
    }
    const first=p.slots[0];
    if (!first.enabled || !first.id) return 'Check bypass';
    if (!first.fx || first.fx.dry<0) return 'Check dry path';
    if (first.values[first.fx.dry]!==0) return 'Dry on in slot 1';
    if (p.slots.some(s=>!s.fx || !s.enabled)) return 'Check chain';
    return 'Slot 1 dry off';
  }
  function fromFile(p) {
    const slots=p.slots.map(({enabled,fx,values})=>{
      if (!fx || p.missing || (!direct&&!enabled)) throw Error('This chain cannot be rebuilt in this editor.');
      const raw=values.slice(0,fx.params.length);
      if (fx.dry>=0) raw[fx.dry]=0;
      return {key:Object.keys(effects).find(k=>effects[k]===fx),values:raw,...(!enabled?{enabled:false}:{})};
    });
    check(slots);
    const error=descriptionError(p.note);
    if(error)throw Error(error);
    const tempo=direct && p.tempo>=40 && p.tempo<=250 && p.tempo!==120?{tempo:p.tempo}:{};
    return {name:p.name.replace(/[^ -~]/g,'').trim() || 'New patch',note:p.note,slots,...tempo};
  }
  return {direct,effects,bank,starters:direct?[]:catalog.starters,parse,encode,validate,check,removalReason,inspect,fromFile,descriptionLimit,descriptionError};
}
const Aux=createZoomPatches(typeof document!=='undefined' && document.documentElement.dataset.editor==='lead');
if (typeof module !== 'undefined') module.exports=Object.assign(Aux,{createZoomPatches});
