'use strict';
const $=s=>document.querySelector(s);
function el(tag,cls='',text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
}
function btn(text,click,cls=''){
  const b=el('button',cls,text);b.type='button';b.onclick=click;return b;
}
const digits=n=>String(n).padStart(2,'0');
const storage='aux-q-quadmode-v1',format='aux-q/1';
let bank=structuredClone(Quad.bank),index=0,active=3,quad=false;
const current=()=>bank[index];
const saved=$('#saved');
try{
  const data=JSON.parse(localStorage.getItem(storage));
  if(data && Array.isArray(data.bank)&&data.bank.length>=bank.length&&data.bank.every(Quad.valid)){
    bank=data.bank;
    if(Number.isInteger(data.index)&&bank[data.index])index=data.index;
  }
  const adjusted=bank.filter(p=>Quad.orderBands(p.v));
  saved.textContent=adjusted.length?'EQ order adjusted · '+adjusted.length:'Local drafts';
}catch{saved.textContent='Session only'}
let timer;
function flush(){
  if(!timer)return;
  clearTimeout(timer);
  timer=null;
  try{
    localStorage.setItem(storage,JSON.stringify({bank,index}));
    saved.textContent='Saved locally';
  }catch{saved.textContent='Session only · export to keep'}
}
function save(){
  clearTimeout(timer);
  timer=setTimeout(flush,120);
}
try{
  const view=JSON.parse(sessionStorage.getItem('aux-q-view'));
  if(Number.isInteger(view?.active)&&Quad.modules[view.active]){
    active=view.active;quad=view.quad===true;
  }
}catch{}
window.addEventListener('pagehide',()=>{
  flush();
  try{sessionStorage.setItem('aux-q-view',JSON.stringify({active,quad}))}catch{}
});
const dialog=$('dialog'),content=$('#content');
function modal(title,...nodes){
  $('#modalName').textContent=title;
  content.replaceChildren(...nodes);
  dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
const icons=[
 ['M3 31H45M3 17H45M10 31V39M25 17V8M39 31V22M11 13V21M25 27V35M39 13V21'],
 ['M3 24Q14 2 24 24T45 24M3 32Q14 10 24 32T45 32',
  'M3 19Q14 -4 24 19T45 19M3 29Q14 52 24 29T45 29M3 24H45',
  'M6 38 22 6M6 38 32 10M6 38 39 18M6 38 43 29M6 38H43',
  'M3 34 17 10M3 34 25 14M3 34 30 23M45 14 31 38M45 14 23 34M45 14 18 25',
  'M6 32 42 13M6 16 42 35M6 24H42',
  'M5 24a14 14 0 1 1 28 0 14 14 0 1 1-28 0M15 24a14 14 0 1 0 28 0 14 14 0 1 0-28 0'],
 ['M6 6V42M14 11V37M22 15V33M30 18V30M38 21V27',
  'M5 20V4M13 20V7M21 20V10M29 20V13M37 20V16M43 28V44M35 28V41M27 28V38M19 28V35M11 28V32',
  'M5 6V42M43 6V42M10 36 38 24 10 12M10 33V39M38 21V27M10 9V15'],
 ['M5 30 28 14 43 18 20 34ZM5 36 20 40 43 24M5 24 28 8 43 12',
  'M6 40V8H42V40ZM14 32V16H34V32ZM6 8 14 16M42 8 34 16M6 40 14 32M42 40 34 32',
  'M4 35 14 8H34L44 35ZM12 30 19 14H29L36 30ZM20 25 23 20H25L28 25Z',
  'M5 41V24A19 19 0 0 1 43 24V41M12 41V24A12 12 0 0 1 36 24V41M19 41V24A5 5 0 0 1 29 24V41M24 37V41',
  'M6 23V25M13 20V28M20 17V31M27 13V35M34 9V39M41 5V43']
];
function icon(i,m){
  const n=el('span','icon');
  n.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+icons[i][m]+'"/></svg>';
  return n;
}
function tint(node,i){node.dataset.module=i;return node}
function select(key,title,after){
  const v=current().v;
  const label=el('label','setting',title),s=el('select');
  for(const name of Quad.switches[key])s.add(new Option(name));
  s.selectedIndex=v[key];
  s.onchange=()=>{v[key]=s.selectedIndex;save();after?.()};
  label.append(s);return label;
}
function range(k,title,after){
  const v=current().v, f=Quad.fields[k], label=el('label','fader',title||f.label);
  const bar=el('input'),out=el('output','',v[k]);
  bar.type='range';bar.min=f.min;bar.max=f.limit;bar.value=v[k];
  bar.oninput=()=>{out.value=v[k]=bar.valueAsNumber;save();after?.()};
  label.append(bar,out);return label;
}
function flavors(i){
  const p=current(), options=el('div','options');
  Quad.types[i].forEach((title,m)=>{
    const choose=tint(btn('',()=>{
      p.modes[i]=m;active=i;dialog.close();save();draw();
    }),i);
    const copy=el('span');copy.append(el('strong','',title),el('small','',Quad.tips[i][m]));
    choose.setAttribute('aria-pressed',m===p.modes[i]);
    choose.append(icon(i,m),copy);options.append(choose);
  });
  modal(Quad.modules[i]+' type',options);
}
function details(copy=false,fresh=false){
  const p=structuredClone(fresh?Quad.make():current());
  if(copy)p.name=p.name.slice(0,9).trim()+' copy';
  const name=el('input'),note=el('textarea'),form=el('form','edit');
  name.required=true;name.maxLength=14;name.value=p.name;name.pattern='[ -~]{1,14}';
  name.title='Up to 14 printable ASCII characters';note.maxLength=240;note.value=p.note;
  const title=el('label','','Name · 14 characters'),desc=el('label','','Description');
  title.append(name);desc.append(note);
  form.append(title,desc,el('button','primary',fresh||copy?'Create local patch':'Save details'));
  form.onsubmit=e=>{
    e.preventDefault();if(!name.value.trim())return name.focus();
    p.name=name.value.trim();p.note=note.value.trim();
    if(copy||fresh)index=bank.length;
    bank[index]=p;dialog.close();save();draw();
  };
  modal(fresh?'New patch':copy?'Save a copy':'Patch details',form);
  name.select();
}
function renderBank(){
  const nodes=bank.map((p,n)=>{
    const b=btn('',()=>{index=n;save();draw()},'patch');
    const words=el('span');
    words.append(el('strong','',p.name),el('small','',Quad.types[1][p.modes[1]]+' · '+Quad.types[3][p.modes[3]]));
    b.append(el('span','num',digits(n+1)),words);
    b.setAttribute('aria-current',n===index);
    return b;
  });
  const list=$('#bank');
  list.replaceChildren(...nodes);
  const chosen=nodes[index];
  if(chosen.offsetTop<list.scrollTop || chosen.offsetTop+chosen.offsetHeight>list.scrollTop+list.clientHeight)
    list.scrollTop=chosen.offsetTop;
  $('#remove').hidden=index<Quad.bank.length;
}
function renderChain(){
  const chain=$('#chain');chain.replaceChildren();
  current().modes.forEach((m,i)=>{
    const b=tint(btn('',()=>focusOn(i)),i);
    b.setAttribute('aria-pressed',i===active);
    const words=el('span');words.append(el('small','',digits(i+1)+' '+Quad.modules[i]),el('strong','',Quad.types[i][m]));
    b.append(icon(i,m),words);chain.append(b);
  });
}
function mix(){
  const box=el('div','mixer'), p=current();
  box.append(el('p','mono','01 / Source routing'),select('pitchIn','Pitch input'),select('delayIn','Delay source A'),
    range('blend','A ↔ Pitch'),select('revA','Reverb A'),select('revB','Reverb B'),range('input','A ↔ B'),
    el('p','sub','−99 selects the left source alone. Zero blends both equally. +99 selects the right source alone.'),
    el('p','mono','02 / Stereo return'));
  for(const k of ['pitch','delay','reverb','master'])box.append(range(k));
  const status=el('p','sub');
  function report(){
    status.textContent=p.v.master && (p.v.pitch||p.v.delay||p.v.reverb)?
      'Direct level locked at 0 (pre-EQ). Turning down a module here leaves its internal feed to later modules intact.':
      'Return is silent. Raise Master FX and at least one module level.';
  }
  box.addEventListener('input',()=>queueMicrotask(report));report();box.append(status);
  modal('Routing & mix',box);
  dialog.addEventListener('close',draw,{once:true});
}
function timing(){
  const p=current(),v=p.v, mode=p.modes[2],box=el('div','edit');
  const bpm=el('input'),unit=el('select'),side=el('select'),out=el('div','sub');
  bpm.type='number';bpm.min=30;bpm.max=300;bpm.value=lastTempo;
  const times={'1/4':1,'1/8 dotted':.75,'1/8':.5,'1/8 triplet':1/3,'1/16':.25,'1/32':.125};
  for(const k of Object.keys(times))unit.add(new Option(k));
  unit.value='1/8';
  const targets=[['mono'],['left','right'],['ping']][mode];
  for(const key of targets)side.add(new Option(Quad.fields[key].label,key));
  const apply=btn('Set delay',()=>{lastTempo=bpm.valueAsNumber;v[side.value]=ms;dialog.close();save();draw()},'primary');
  let ms;
  function refresh(){
    ms=Math.round(60000*times[unit.value]/bpm.valueAsNumber);
    const max=Quad.fields[side.value].limit;
    apply.disabled=!bpm.value||!bpm.validity.valid||ms>max;
    out.textContent=!bpm.value||!bpm.validity.valid?'Choose 30–300 BPM':ms+' ms'+(ms>max?' exceeds the '+max+' ms limit. Choose a shorter division.':'');
  }
  for(const [text,input] of [['Tempo (BPM)',bpm],['Division',unit],['Channel',side]]){
    const l=el('label','',text);l.append(input);box.append(l);input.oninput=refresh;
  }
  box.append(out,apply);refresh();modal('Tempo to delay',box);
}
let lastTempo=120;
