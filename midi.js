// Web MIDI adapter for the MS+ messages documented by thammer/zoom-explorer.
// Only the current edit buffer. No program changes, bank writes or global settings.
const Pedal = (() => {
  const starts = (a,b) => b.every((v,i)=>a[i]===v);
  const zoom = [0xf0,0x52,0,0x6e];
  const msg = (...payload) => [...zoom,...payload,0xf7];
  // macOS advertises the same family port for several different MS+ models.
  // This only selects candidates. The identity reply below authorizes the model.
  function findPort(ports,direction) {
    const connected=[...ports.values()].filter(p=>p.state==='connected');
    const list=connected.filter(p=>{
      const name=(p.name||'').replace(/[\s_-]/g,'').toUpperCase();
      return /MS70CDR(\+|PLUS|P)/.test(name) || /MS(PLUS|\+)SERIES/.test(name);
    });
    if(list.length===1)return list[0];
    if(list.length>1)throw Error('Multiple Zoom '+direction+' ports found. Connect only one MS Plus processor and retry.');
    const names=connected.map(p=>p.name).join(', ') || 'none';
    throw Error('No Zoom MS Plus '+direction+' found. MIDI '+direction+' ports visible to Chrome — '+names+'. Check USB and retry.');
  }
  const hex=d=>Array.from(d,v=>v.toString(16).padStart(2,'0')).join(' ').toUpperCase();
  function unpack(d) {
    if (!starts(d,msg(0x64,0x12,1).slice(0,-1)) || d[d.length-1]!==0xf7)
      throw Error('Unexpected patch header '+hex(d.slice(0,9))+'.');
    const length=d[7]+128*d[8], end=9+length+Math.ceil(length/7);
    if (!length || length>4096 || (d.length!==end+6 && d.length!==end+1))
      throw Error('Unexpected patch size. Got '+d.length+' MIDI bytes for '+length+' patch bytes.');
    const result=new Uint8Array(length);
    for(let i=9,j=0; i<end;) {
      const flags=d[i++];
      for(let bit=6; bit>=0 && i<end; bit--) result[j++]=d[i++] | (((flags>>bit)&1)<<7);
    }
    return {...Aux.parse(result),bufferSize:length};
  }
  function matches(p,slots) {
    return !p.missing && p.slots.length===slots.length &&
      p.slots.every((s,i)=>s.enabled===(slots[i].enabled!==false) && s.fx===Aux.effects[slots[i].key]);
  }
  // Zoom Explorer sendCurrentPatchData uses command 28 with padded, packed
  // PTCF bytes. The 64 12 header and CRC belong to the incoming dump only.
  function uploadMessage(target,bufferSize) {
    const patch=Aux.encode(target);
    if(bufferSize!==848 || patch.length>bufferSize)
      throw Error('Unexpected MS-70CDR+ edit buffer size ('+bufferSize+'). No patch sent.');
    const bytes=new Uint8Array(bufferSize);
    bytes.set(patch);
    const packed=[];
    for(let i=0;i<bytes.length;i+=7) {
      const flags=packed.length;
      packed.push(0);
      for(let j=0;j<7 && i+j<bytes.length;j++) {
        const value=bytes[i+j];
        packed[flags]|=(value>>7)<<(6-j);
        packed.push(value&127);
      }
    }
    return msg(0x28,...packed);
  }
  function verify(result,slots) {
    if(result.missing)throw Error('The processor reports a missing or unavailable module. Check its DSP limit.');
    if(!matches(result,slots)) throw Error('Readback did not match the module chain or bypass states.');
    slots.forEach((s,i)=>s.values.forEach((value,j)=>{
      const got=result.slots[i].values[j];
      if(got!==value) throw Error('Readback mismatch in slot '+(i+1)+' for '+Aux.effects[s.key].params[j].label+
        ' (expected index '+value+', received '+got+').');
    }));
  }
  const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
  class Device {
    constructor(onDisconnect) { this.onDisconnect=onDisconnect; }
    disconnect() {
      this.ready=false;
      this.cancel?.();
      if(this.access) this.access.onstatechange=null;
      if(this.input) this.input.onmidimessage=null;
      this.input?.close().catch(()=>{});
      this.output?.close().catch(()=>{});
      this.input=this.output=null;
    }
    async connect() {
      if(!navigator.requestMIDIAccess) throw Error('Web MIDI is unavailable here. Open index.html in Chrome or Edge.');
      this.disconnect();
      this.access=await navigator.requestMIDIAccess({sysex:true});
      this.input=findPort(this.access.inputs,'input');
      this.output=findPort(this.access.outputs,'output');
      this.access.onstatechange=()=>{
        if(this.input?.state==='disconnected' || this.output?.state==='disconnected') {
          this.disconnect();
          this.onDisconnect?.();
        }
      };
      await this.input.open();
      await this.output.open();
      const id=await this.request([0xf0,0x7e,0x7f,6,1,0xf7],d=>d[1]===0x7e && d[3]===6 && d[4]===2);
      if(!starts(id.slice(5),[0x52,0x6e,0,0x26,0])) throw Error('Expected MS-70CDR+ identity 52 6E 00 26 00. Received '+hex(id.slice(5,10))+' on '+this.input.name+'.');
      this.ready=true;
    }
    request(bytes,accept) {
      return new Promise((resolve,reject)=>{
        if(!this.input || !this.output || this.cancel) return reject(Error('MIDI connection unavailable or busy.'));
        const finish=(error,d)=>{
          clearTimeout(timer);
          if(this.input) this.input.onmidimessage=null;
          this.cancel=null;
          if(error) reject(error); else resolve(d);
        };
        const timer=setTimeout(()=>finish(Error('No '+(bytes[1]===0x7e?'identity':'patch')+' reply from '+this.output.name+'. Check USB, close other MIDI editors and retry.')),2200);
        this.cancel=()=>finish(Error('MIDI disconnected.'));
        this.input.onmidimessage=({data})=>{
          if(accept(data)) finish(null,data);
          else if(starts(data,[...zoom,0]) && data[5]) finish(Error('The processor rejected the command.'));
        };
        try {this.output.send(bytes)} catch (e) {finish(e)}
      });
    }
    // Command 33 only requests position. Never send a Program Change.
    async position() {
      if(!this.ready) throw Error('Connect the processor first.');
      let bank=null;
      const reply=await this.request(msg(0x33),d=>{
        if((d[0]&0xf0)===0xb0 && d[1]===32)bank=d[2];
        return (d[0]&0xf0)===0xc0 || starts(d,[...zoom,0x64,0x26,0,0]);
      });
      const pc=reply[0]!==0xf0;
      const program=pc?reply[1]:reply[9]+128*reply[10];
      if(!pc)bank=reply[7]+128*reply[8];
      if(bank===null || bank>9 || program>9)return null;
      return bank*10+program+1;
    }
    async preview(){
      const memory=await this.position().catch(()=>null);
      return {...await this.read(),memory};
    }
    async read() {
      if(!this.ready) throw Error('Connect the processor first.');
      return unpack(await this.request(msg(0x64,0x13),d=>starts(d,[...zoom,0x64,0x12])));
    }
    async unchanged(previous) {
      if(previous.memory && previous.memory!==await this.position())
        throw Error('Selected memory changed. Read the processor again before sending.');
      const current=await this.read();
      if(current.bytes.length!==previous.bytes.length || current.bytes.some((b,i)=>b!==previous.bytes[i]))
        throw Error('Patch changed on the processor. Read it again before sending.');
      return current;
    }
    async upload(target,previous) {
      const current=await this.unchanged(previous);
      const message=uploadMessage(target,current.bufferSize);
      this.output.send(message);
      // Ask for fresh data after the DSP has had time to load the new chain.
      // Only retry the read, never automatically repeat the upload.
      for(const wait of [350,650]){
        await sleep(wait);
        const result=await this.read();
        if(result.name===target.name.trim()){
          verify(result,target.slots);
          if(Aux.direct && result.tempo!==(target.tempo??120))throw Error('Patch sent. Check the tempo on the Zoom.');
          return result;
        }
        if(wait===650) throw Error('Expected “'+target.name+'” but the processor returned “'+result.name+'”. Check the active patch and rear USB connection.');
      }
    }
    async apply(slots,previous) {
      Aux.check(slots);
      const current=await this.unchanged(previous);
      if(!matches(current,slots)) throw Error('The processor has a different module chain. Send the full patch instead.');
      const changes=[];
      slots.forEach(({key,values},i)=>{
        const fx=Aux.effects[key];
        values.forEach((v,j)=>{
          if(current.slots[i].values[j]!==v) {
            // SysEx parameters 0 and 1 address bypass and effect type.
            const edit=msg(0x64,0x20,0,i,j+2,v&127,v>>7,0,0,0);
            if(j===fx.dry) changes.unshift(edit); else changes.push(edit);
          }
        });
      });
      if(!changes.length) return current;
      try {
        this.output.send(msg(0x50));
        await sleep(60);
        for(const edit of changes) {
          this.output.send(edit);
          await sleep(45);
        }
        await sleep(150);
        const result=await this.read();
        verify(result,slots);
        return result;
      } catch(e) {
        throw Error(e.message+' Some edits may have applied. Check the processor.');
      } finally { if(this.output?.state==='connected') this.output.send(msg(0x51)); }
    }
  }
  return {Device,matches,unpack,findPort,uploadMessage};
})();
if (typeof module !== 'undefined') module.exports=Pedal;
