'use strict';
const $=s=>document.querySelector(s);
const el=(tag,cls='',text='')=>{
  const e=document.createElement(tag); e.className=cls; e.textContent=text; return e;
};
function button(text,action,cls='') {
  const b=el('button',cls,text); b.type='button'; b.onclick=action; return b;
}
const num=n=>String(n).padStart(2,'0');
const direct=Aux.direct;
const profile=direct?'lead70':'aux70';
const activeLink=$(direct?'.machines a[href*="mode=lead"]':'.machines [aria-current]');
$('.machines [aria-current]').removeAttribute('aria-current');
activeLink.setAttribute('aria-current','page');
activeLink.removeAttribute('href');
const clone=p=>({name:p.name,note:p.note??'',slots:structuredClone(p.slots),...(direct?{tempo:p.tempo??120}:{})});
const title=s=>Aux.effects[s.key].title;
const defaultSlot=key=>({key, values:[...Aux.effects[key].defaults]});
const factory=Aux.bank.map(clone), bank=factory.map(clone);
let selected=0, focus=0, timer;
const patch=()=>bank[selected], slot=()=>patch().slots[focus], fx=()=>Aux.effects[slot().key];
function toast(text){
  clearTimeout(timer);
  $('#toast').textContent=text; $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,3600);
}
const storage=profile+'-bank-v1';
try {
  const items=JSON.parse(localStorage.getItem(storage));
  if(Array.isArray(items) && items.length>=factory.length) {
    // Older banks had no description field. Preserve intentional empty strings.
    items.forEach((item,i)=>{
      item.note??=factory[i]?.note??'';
      Aux.encode(item);
    });
    bank.splice(0,bank.length,...items.map(clone));
  }
} catch {}
// The open patch belongs to this tab. The saved bank remains shared across tabs.
try {
  const state=JSON.parse(sessionStorage.getItem(profile+'-view'));
  if(Number.isInteger(state?.selected)&&bank[state.selected]){
    selected=state.selected;
    if(Number.isInteger(state.focus)&&patch().slots[state.focus])focus=state.focus;
  }
} catch {}
window.addEventListener('pagehide',()=>{
  try {sessionStorage.setItem(profile+'-view',JSON.stringify({selected,focus}))} catch {}
});
function persist(){
  try {localStorage.setItem(storage,JSON.stringify(bank));$('#saved').textContent='Saved locally'}
  catch {$('#saved').textContent='Session only';toast('Browser storage unavailable. Export your patch before leaving.')}
}
const icons=[
 'M1 25V6m4 19V2m4 23V5m4 20V9m4 16V13m4 12v-9m4 9v-6m4 6v-4m4 4v-2',
 'M0 12Q8 -4 17 12T34 12M0 17Q8 1 17 17T34 17M0 22Q8 6 17 22T34 22',
 'M1 25V4h4v21h5V9h4v16h5V13h4v12h5v-8h4v8',
 'M1 25v-2m4 2v-4m4 4v-7m4 7V14m4 11V9m4 16V4m4 21V1m4 24v-8m4 8v-4',
 'M1 15h4l3-9 4 20 4-24 4 21 4-14 3 10 2-4h5',
 'M0 15C7 -17 15 47 23 15Q29 -3 34 15M0 15C7 47 15 -17 23 15Q29 33 34 15',
 'M1 16h4V7h5v15h5V3h5v15h4V9h5v15h4',
 'M1 25V5h2v20M6 25V5h2v20m8 0V12h2v13m3 0V12h2v13m8 0v-6h2v6'
];
function renderBank(){
  const list=$('#bank');
  list.replaceChildren(...bank.map((p,i)=>{
    const b=button('',()=>{selected=i;focus=0;render()},'bank'+(i===selected?' selected':''));
    b.setAttribute('aria-pressed',i===selected);
    b.innerHTML='<span class="num">'+num(i+1)+'</span><svg viewBox="0 0 34 28" aria-hidden="true"><path d="'+icons[i%8]+'"/></svg>';
    const label=el('div','label');
    label.append(el('strong','',p.name),el('small','',Aux.bank[i]?.voice || 'Custom'));
    b.append(label); return b;
  }));
  const active=list.children[selected];
  if(active.offsetTop+active.offsetHeight-list.offsetTop>list.scrollTop+list.clientHeight)
    list.scrollTop=active.offsetTop-list.offsetTop+active.offsetHeight-list.clientHeight;
  else if(active.offsetTop-list.offsetTop<list.scrollTop) list.scrollTop=active.offsetTop-list.offsetTop;
}
// Hardware reads the chain right to left. Keep all data in signal order.
let pedalView=true;
try {pedalView=localStorage.getItem('aux70-direction')!=='forward'} catch {}
function direction(rightInput){
  pedalView=rightInput;
  try {localStorage.setItem('aux70-direction',pedalView?'pedal':'forward')} catch {}
  renderChain();
}
$('#pedalView').onclick=()=>direction(true);
$('#forwardView').onclick=()=>direction(false);
function chainText(slots){
  const labels=slots.map((s,i)=>num(i+1)+' '+(s.key?title(s):s.fx?.title || (s.id?'Other module':'Empty'))+
    (s.enabled===false?' (off)':''));
  return pedalView ? labels.reverse().join(' ← ')+' ← IN' : 'IN → '+labels.join(' → ');
}
function renderChain(){
  const p=patch();
  $('#pedalView').setAttribute('aria-pressed',pedalView);
  $('#forwardView').setAttribute('aria-pressed',!pedalView);
  $('#count').textContent=p.slots.length+' / 6';
  const chain=$('#chain');chain.replaceChildren();
  chain.classList.toggle('pedal',pedalView);
  const arrow=()=>chain.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#arrow"/></svg>');
  chain.append(el('span','mono end','IN'));
  p.slots.forEach((s,i)=>{
    const b=button('',()=>{focus=i;render()},'slot'+(i===focus?' selected':''));
    b.setAttribute('aria-pressed',i===focus);
    b.append(el('span','mono',num(i+1)),title(s));
    if(s.enabled===false){b.classList.add('off');b.append(el('span','mono','Off'))}
    arrow();chain.append(b);
  });
  arrow();chain.append(el('span','mono end','OUT'));
  if(p.slots.length<6) chain.append(button('＋ Add module',addEffect,'slot add'));
}
function render(){
  deploy.cancel();
  $('#now').textContent=patch().name;
  renderBank();
  const p=patch(), original=Aux.bank[selected];
  $('#category').textContent='P. '+num(selected+1)+'   /   '+(direct?'Direct · ':'')+(original?.voice || 'Custom');
  $('#rename span').textContent=p.name;
  $('#note span').textContent=p.note || 'Add description';
  $('#note').classList.toggle('empty',!p.note);
  renderChain();
  renderControls();
  $('#reset span').textContent=original?'Reset':'Delete';
  $('#reset').title=original?'Restore factory patch':'Delete custom patch';
}
function save(){persist();render()}
function addPatch(p,initialFocus=0){
  Aux.encode(p);
  bank.push(clone(p)); selected=bank.length-1; focus=initialFocus; save();
}
function field(param,v,update){
  const e=el(param.options?'select':'input');
  e.setAttribute('aria-label',param.label);
  if(param.options) param.options.forEach((name,i)=>e.add(new Option(name,i)));
  else {
    e.type='number'; e.min=param.offset; e.max=param.max+param.offset;
    e.onfocus=()=>e.select();
    e.onkeydown=ev=>{if(ev.key==='Enter') e.blur()};
  }
  e.value=v+param.offset;
  e.onchange=()=>{v=e.value===''?v:Math.max(0,Math.min(param.max,Math.round(Number(e.value))-param.offset));e.value=v+param.offset;update(v)};
  return e;
}
const manualSlap=new WeakMap();
function parametersFor(s){
  const params=Aux.effects[s.key].params;
  if(!direct||s.key!=='slap')return params;
  // Time index 300 is Sync. Its subdivision is stored separately.
  return params.map((p,i)=>i===0?(s.values[0]===300?{...p,options:[]}: {...p,max:299}):p);
}
function slapMode(s,refresh){
  const label=el('label','switch','Timing');
  label.append(field({label:'Timing',offset:0,max:1,options:['Milliseconds','Sync']},+(s.values[0]===300),sync=>{
    if(sync)manualSlap.set(s,s.values[0]);
    s.values[0]=sync?300:manualSlap.get(s)??Aux.effects.slap.defaults[0];
    refresh();
  }));
  return label;
}
function renderControls(){
  const s=slot(), effect=fx();
  const params=parametersFor(s);
  $('#slotNumber').textContent='FX '+num(focus+1);
  $('#moduleIcon').replaceChildren(Library.picture(effect));
  $('#effectName').textContent=effect.title;
  const switches=$('#switches');
  switches.replaceChildren();
  const root=$('#radar'), axes=Radar.axesFor(params);
  const pages=$('#radarPages');pages.replaceChildren();
  root.classList.toggle('paged',axes.length>7);
  $('#hint').hidden=axes.length<3;
  $('#rawHint').hidden=!params.some(p=>p.raw);
  function update(i,value){
    s.values[i]=value;
    persist();
  }
  if(direct){
    const tempo=$('#tempo');
    tempo.value=patch().tempo;
    tempo.onchange=()=>{
      if(tempo.value)patch().tempo=Math.max(40,Math.min(250,Math.round(Number(tempo.value))));
      tempo.value=patch().tempo;
      persist();
      if(s.key==='BPM')renderControls();
    };
    $('#bypass').hidden=s.key==='BPM';
    root.classList.toggle('tap',s.key==='BPM');
    if(s.key==='BPM'){
      root.classList.remove('linear');
      let taps=[];
      const bpm=el('strong','',patch().tempo);
      const tap=button('',()=>{
        const now=performance.now(),delta=now-taps.at(-1);
        if(delta>1600)taps=[];
        if(delta<200)return;
        taps.push(now);
        if(taps.length>5)taps.shift();
        if(taps.length<2){bpm.textContent='···';return}
        const value=Math.round(60000*(taps.length-1)/(now-taps[0]));
        patch().tempo=Math.max(40,Math.min(250,value));
        bpm.textContent=tempo.value=patch().tempo;
        persist();
      });
      tap.append(bpm,el('span','mono','Tap tempo · BPM'));
      root.replaceChildren(tap);
      switches.append(el('p','','Tap twice or more. Synced modules follow this patch tempo.'));
      return;
    }
    const on=s.enabled!==false;
    $('#bypass').textContent=on?'Module on':'Module off';
    $('#bypass').setAttribute('aria-pressed',on);
    $('#bypass').setAttribute('aria-label',effect.title+' enabled');
    $('#bypass').onclick=()=>{
      if(on)s.enabled=false;else delete s.enabled;
      save();
    };
    if(s.key==='slap')switches.append(slapMode(s,()=>{persist();renderControls()}));
  }
  params.forEach((p,i)=>{
    if(!p.options?.length || i===effect.dry || (s.key==='slap' && i===3 && s.values[0]!==300))return;
    const label=el('label','switch',p.label);
    label.append(field(p,s.values[i],v=>update(i,v)));
    switches.append(label);
  });
  if(axes.length<=7)Radar.mount(root,params,s.values,update);
  else{
    // Keep the actual parameter indices when paging through a large model.
    const split=Math.ceil(axes.length/2);
    function page(n){
      const ids=axes.slice(n*split,(n+1)*split).map(a=>a.index);
      Radar.mount(root,ids.map(i=>params[i]),ids.map(i=>s.values[i]),(i,v)=>update(ids[i],v));
      [...pages.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
    }
    pages.append(button('1–'+split,()=>page(0)),button((split+1)+'–'+axes.length,()=>page(1)));
    page(0);
  }
}
const modal=$('#modal'), body=$('#body');
const close=()=>modal.close();
let busy=false;
modal.oncancel=e=>{if(busy)e.preventDefault()};
$('.close').onclick=close;
function show(heading,html='',working=false){
  busy=working;$('.close').hidden=working;$('.close').disabled=working;
  $('#modalTitle').textContent=heading;
  body.innerHTML=html;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function row(...children){const r=el('div','row');r.append(...children);body.append(r)}
function label(name,e){const l=el('label','',name);l.append(e);body.append(l);return e}
function fail(err){
  show('Unable to continue');body.append(el('p','',err.message||String(err)));
  row(button('Close',close,'dark'));
}
function detailsDialog(mode,editNote=false){
  const item=patch(), create=mode==='New patch', edit=mode==='Edit patch';
  show(mode);
  const input=label('Patch name',el('input'));
  input.maxLength=28;
  input.value=create?'New patch':(item.name+(mode==='Save copy'?' II':'')).slice(0,28);
  let list,starter;
  if(create){
    const starts=el('div','starts');
    const custom=()=>{
      if(starter && input.value===starter.name)input.value='New patch';
      if(starter && note.value===starter.note){note.value='';checkNote()}
      starter=null;mark();
    };
    const mark=()=>{
      list.setAttribute('aria-pressed',!starter);
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',starter===Aux.starters[i]));
    };
    const pickStarter=p=>{
      starter=p;mark();
      if(input.value==='New patch'||Aux.starters.some(x=>x.name===input.value))input.value=p.name;
      if(!note.value||Aux.starters.some(x=>x.note===note.value)){note.value=p.note;checkNote()}
    };
    list=Library.choose(true,'church',custom,pickStarter);
    starts.append(el('div','mono','Start with one module'),list,el('div','mono','Or try a mono → stereo chain'));
    const choices=Aux.starters.map(p=>{
      const b=button('',()=>pickStarter(p));
      b.append(el('strong','',p.name),el('small','',chainText(p.slots)));
      return b;
    });
    starts.append(...choices);body.append(starts);mark();
  }
  const note=label('Description',el('textarea'));
  note.parentElement.className='description';
  note.rows=create?2:4;
  note.value=create?'':item.note;
  note.placeholder='Describe the sound or add a playing tip';
  const hint=el('div','descriptionHint'), help=el('span'),count=el('output');
  hint.id='noteGuide';note.setAttribute('aria-describedby',hint.id);
  hint.append(help,count);body.append(hint);
  const checkNote=()=>{
    const error=Aux.descriptionError(note.value);
    note.setCustomValidity(error);
    hint.classList.toggle('invalid',!!error);
    help.textContent=error || 'Optional · One line of plain ASCII text';
    count.textContent=note.value.length+' / '+Aux.descriptionLimit;
  };
  note.oninput=checkNote;checkNote();
  if(create) body.append(el('p','','The first module removes the dry signal. A patch can hold up to six modules.'));
  const apply=()=>{
    const name=input.value.trim();
    if(!/^[ -~]{1,28}$/.test(name)){input.setCustomValidity('Use 1–28 plain characters.');input.reportValidity();return}
    checkNote();
    if(!note.reportValidity())return;
    const details={name,note:note.value.trim()};
    if(edit){Object.assign(item,details);save()}
    else {
      const slots=create?(starter?.slots || [defaultSlot(list.value)]):item.slots;
      addPatch({...details,slots,...(direct?{tempo:item.tempo}:{})},starter?.focus);
      if(create)Library.record(slots.map(s=>s.key));
    }
    close();
  };
  input.oninput=()=>input.setCustomValidity('');
  input.onkeydown=e=>{if(e.key==='Enter')apply()};
  note.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply()}};
  row(button('Cancel',close),button(create?'Create patch':edit?'Save details':mode,apply,'orange'));
  if(editNote)note.focus();
  else {input.focus();input.select()}
}
$('#new').onclick=()=>{
  if(!direct)return detailsDialog('New patch');
  Library.open({newPatch:true,select:key=>{
    const title=Aux.effects[key].title;
    let name=title.slice(0,28);
    for(let i=2;bank.some(p=>p.name===name);i++){
      const suffix=' '+i;
      name=title.slice(0,28-suffix.length)+suffix;
    }
    addPatch({name,note:'',slots:[defaultSlot(key)]});
    Library.record([key]);
  }});
};
$('#rename').onclick=()=>detailsDialog('Edit patch');
$('#note').onclick=()=>detailsDialog('Edit patch',true);
$('#save').onclick=()=>detailsDialog('Save copy');
$('#reset').onclick=()=>{
  const preset=factory[selected];
  show(preset?'Restore original patch?':'Delete local patch?');
  body.append(el('p','','This discards your edits to “'+patch().name+'” in this browser. The processor stays unchanged.'));
  row(button('Cancel',close),button(preset?'Reset':'Delete',()=>{
    if(preset) bank[selected]=clone(preset);
    else bank.splice(selected--,1);
    focus=0;save();close();
  },'orange'));
};
function addEffect(){
  const number=patch().slots.length+1;
  Library.open({number,hasTempo:patch().slots.some(s=>s.key==='BPM'),select:number>6?null:key=>{
    focus=patch().slots.push(defaultSlot(key))-1;
    save();Library.record([key]);
  }});
}
$('#browse').onclick=addEffect;
$('#settings').onclick=()=>{
  const draft=clone(patch()), slots=draft.slots;
  show('Module settings · '+num(focus+1));
  const original=slot().key;
  const select=Library.choose(!direct&&!focus,original,key=>{
    if(slots[focus].key===key)return;
    slots[focus]=key===original?clone(patch()).slots[focus]:defaultSlot(key);fields();
  },null,slots.some((s,i)=>i!==focus&&s.key==='BPM'));
  body.append(select);
  const controls=el('div');body.append(controls);
  const position=el('select');
  const ok=button('Apply',()=>{
    const index=Number(position.value);
    slots.splice(index,0,slots.splice(focus,1)[0]);
    Aux.check(slots);bank[selected]=draft;focus=index;close();save();
    if(select.value!==original)Library.record([select.value]);
  },'orange');
  function fields(){
    const s=slots[focus], f=Aux.effects[s.key];
    controls.replaceChildren();
    if(direct && s.key==='slap')controls.append(slapMode(s,fields));
    parametersFor(s).forEach((p,i)=>{
      const l=el('label','',p.label+(p.unit?' ('+p.unit+')':''));
      if(i===f.dry) l.append(el('strong','mono','Off · locked'));
      else if(s.key==='slap' && (i===3 && s.values[0]!==300 || i===0 && s.values[0]===300))return;
      else l.append(field(p,s.values[i],v=>s.values[i]=v));
      controls.append(l);
    });
    position.replaceChildren();
    slots.forEach((_,i)=>{
      if(!direct && ((!i && f.dry<0) || (i && !focus && Aux.effects[slots[1].key].dry<0)))return;
      position.add(new Option(num(i+1),i));
    });
    position.value=focus;
    if(slots.length>1){
      const l=el('label','','Move to slot');l.append(position);controls.append(l);
    }
  }
  fields();
  const reason=Aux.removalReason(slots,focus);
  const remove=button('Remove module',()=>{
    slots.splice(focus,1);Aux.check(slots);bank[selected]=draft;focus=Math.min(focus,slots.length-1);close();save();
  },'plain');
  const footer=el('div','moduleFooter'), actions=el('div','row');
  if(reason){
    const why=el('p','',reason);
    why.id='removeReason';
    remove.disabled=true;
    remove.setAttribute('aria-describedby',why.id);
    footer.append(why);
  }
  actions.append(remove,el('div','grow'),button('Cancel',close),ok);
  footer.append(actions);body.append(footer);
};
function download(name,data){
  const a=el('a'), url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
  a.href=url;a.download=name.replace(/[^a-zA-Z0-9 _+-]/g,'_')+'.70cdrp.zptc';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
$('#export').onclick=()=>{try{download(patch().name,Aux.encode(patch()))}catch(e){fail(e)}};
$('#import').onclick=()=>$('#files').click();
$('#files').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';
  if(!files.length)return;
  show('Check patch files',direct?
    '<p>Rebuild copies the modules, settings, bypass states and tempo into LEAD–70 with standard serial routing and level 100. Original files stay untouched.</p>':
    '<p>Rebuild makes a local copy with DRY off, standard serial routing, level 100 and 120 BPM. Only enabled modules in this library can be rebuilt. Original files stay untouched.</p>');
  const list=el('div');body.append(list);
  for(const file of files) {
    const line=el('div','file'), desc=el('div','grow',file.name);
    line.append(desc);list.append(line);
    try {
      if(file.size>4096)throw Error('Unexpected size');
      const p=Aux.parse(new Uint8Array(await file.arrayBuffer()));
      desc.append(el('small','',Aux.inspect(p)+' · '+chainText(p.slots)));
      if(p.note)desc.append(el('small','patchNote',p.note));
      let next;
      try{next=Aux.fromFile(p)}catch{continue}
      line.append(button('Rebuild',()=>{addPatch(next);close()},'small'));
    } catch {desc.append(el('small','','Unsupported file'))}
  }
};
$('#help').onclick=$('#routing').onclick=()=>{
  if(direct)return show('LEAD–70 · Direct input',`
    <ol>
      <li>Connect your instrument to L/MONO, or use L and R for stereo. Connect the outputs to your mixer or interface.</li>
      <li>Choose New patch and pick any module. Click its patch name to rename it. Click Add module to build a chain of up to six. Slot 01 receives the instrument first.</li>
      <li>Drag the radar points or type a value. Each module has its own mix controls. A # marks a raw parameter index. Module on/off toggles bypass in your draft.</li>
      <li>Set the patch tempo from 40 to 250 BPM. Add Tap Tempo if you want to tap it with the footswitch. This uses one slot.</li>
      <li>Module settings lets you change, move or remove the selected module. Check DSP availability on the processor.</li>
      <li>Edits save in this browser’s LEAD–70 bank. Save copy duplicates a patch. Export downloads a .zptc file. Config can rebuild the current Zoom sound locally.</li>
      <li>Choose a memory on the CDR+, then click Send patch and Confirm. The editor checks the current sound by reading it back. With AUTO SAVE off, use MENU → SAVE PATCH on the Zoom before changing memories.</li>
    </ol>
    <a href="https://zoomcorp.com/manuals/ms-70cdrplus-en/" target="_blank" rel="noopener">Zoom manual ↗</a>`);
  show('Using a mixer aux send',`
    <ol>
      <li>Keep the synth on its normal mixer channel. Start with the send and return down. Connect a post-fader aux send to the processor’s L/MONO input.</li>
      <li>Route both processor outputs to a stereo return or two line channels panned left and right. Keep their sends to this same aux fully down to avoid feedback.</li>
      <li>Start with Pulse Grid. Turn AUTO SAVE off in the processor menu and use a spare patch. Keep the return muted or disconnected.</li>
      <li>Connect USB and allow MIDI and SysEx. Click Send patch, then Confirm in the same place. Open Config for original patch export or parameter-only edits on a matching chain. Alternatively export the file and load it with <a href="https://sym.bios.is/" target="_blank" rel="noopener">sym.bios.is</a>.</li>
      <li>Bring levels up slowly. Solo the return while keeping the send active. With a short pluck you should hear only delayed notes. Blend at the mixer. Mute the return before bypassing or changing patches.</li>
    </ol>
    <p>In Module library, combine filters to narrow the list. Stereo includes modules with optional stereo settings or panning. Select a stereo mode where needed and check the final module in the chain. For a mono digital synth, try New patch and select one of the stereo chains.</p>
    <p>Use the stars to rate a sound. Counts start when you choose a module for a new patch, add a slot or apply a replacement. Copies and imports do not add uses. The # symbol identifies a raw parameter index.</p>
    <p>Click the patch name or description to edit both. Save details updates the local bank. Export or send the full patch to transfer the description.</p>
    <p>To remove a module, select it in the chain, open Module settings and click Remove module. This immediately updates the local patch. Keep at least one module and a dry control in slot 01.</p>
    <p>Zoom view follows the processor display. Input is on the right. Slot 01 always processes the signal first. Switching views changes only the layout.</p>
    <p>The center is the minimum and the outer ring is the maximum on each spoke. Click a spoke, drag its point, or edit the number. Hold Shift while dragging for fine changes. Mix controls the effect level. DRY stays off wherever supported. Changes are local until sent. Export files for a durable copy.</p>
    <p>Check for DSP overload or missing modules before raising the return. The display shows intended settings, not measured audio.</p>
    <a href="https://github.com/thammer/zoom-explorer" target="_blank" rel="noopener">Zoom Explorer</a> · <a href="https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf" target="_blank" rel="noopener">Zoom effects</a>`);
};
const pedal=new Pedal.Device(()=>{statusLight();toast('Processor disconnected')});
const deploy=createDeployment({
  button:$('#send'),settings:$('#connect'),notice:$('#sendStatus'),current:patch,
  prepare:async target=>{
    Aux.encode(target);
    const previous=await readDevice();
    return zoomPlan(target,previous);
  },
  configure:device
});
function statusLight(){
  deploy.port(pedal.ready?pedal.output.name:'MS-70CDR+',pedal.ready);
}
let reading;
function readDevice(){
  if(!reading)reading=(async()=>{
    if(!pedal.ready){
      try{await pedal.connect()}catch(e){pedal.disconnect();throw e}
      statusLight();
    }
    return pedal.preview();
  })().finally(()=>{reading=null});
  return reading;
}
function zoomPlan(target,previous,parameters=false){
  const destination='CDR+'+(previous.memory?' · '+previous.memory:'')+(parameters?' · Parameters only':'');
  return {destination,async write(){
    if(parameters){
      await pedal.apply(target.slots,previous);
      return target.name+' · Parameters verified';
    }
    const result=await pedal.upload(target,previous);
    if(direct && result.note===target.note)return target.name+' · Verified on CDR+. AUTO SAVE off? Use SAVE PATCH on the Zoom.';
    return target.name+' · '+(result.note===target.note?'Verified on CDR+':'Sound verified · description differs');
  }};
}
async function device(){
  try{
    show('Reading MS-70CDR+…','',true);
    const previous=await readDevice();
    show('Config · MS-70CDR+');
    body.append(el('p','mono',pedal.input.name+' · MS-70CDR+ verified'),el('strong','','Current patch '+(previous.memory || '')+' · '+previous.name),el('p','',chainText(previous.slots)),
      el('p','',Aux.inspect(previous)));
    if(previous.note)body.append(el('p','patchNote',previous.note));
    if(previous.name===patch().name && previous.slots.length>1){
      const ids=patch().slots.map(s=>Aux.effects[s.key].id);
      const same=previous.slots.length===ids.length;
      const order=same && previous.slots.every((s,i)=>s.id===ids[i]);
      const reversed=same && !order && previous.slots.every((s,i)=>s.id===ids[ids.length-1-i]);
      body.append(el('strong','',order?'Slot order matches the editor.':reversed?'The processor shows the modules in reverse order.':'The module chain differs from the editor.'));
      if(!order)body.append(el('p','','Editor · '+chainText(patch().slots)));
    }
    const backup=button('Export original',()=>download(previous.name,previous.bytes));
    let next;
    try{next=Aux.fromFile(previous)}catch{}
    if(next)row(button('Rebuild locally',()=>{addPatch(next);close()},'dark'));
    if(Pedal.matches(previous,patch().slots) && (!direct || previous.tempo===patch().tempo)){
      row(button('Parameters only',()=>{
        close();
        $('#send').focus();
        deploy.arm(target=>zoomPlan(target,previous,true));
      }));
    }
    row(backup,button('Disconnect',()=>{pedal.disconnect();statusLight();close()}));
  }catch(e){
    show('MIDI unavailable');
    body.append(el('p','',e.message));
    row(button('Close',close),button('Retry',device,'dark'));
    if(pedal.ready)row(button('Disconnect',()=>{pedal.disconnect();statusLight();close()}));
  }
}
statusLight();
render();
