// The guide curve is illustrative. Its three handles use the same draft as the radar.
function eqCurve(host,refreshRadar){
  const v=current().v;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 270 124');svg.setAttribute('class','eqCurve');
  svg.setAttribute('aria-label','EQ sketch. Drag a band for frequency and gain.');
  const bands=['Low','Mid','High'];
  const x=hz=>14+242*Math.log(hz/20)/Math.log(1000), y=g=>62-g*3.5;
  svg.innerHTML='<path class="lines" d="M14 13H256M14 62H256M14 111H256M14 13V111M95 13V111M175 13V111M256 13V111"/><path class="response"/>'+
    bands.map(k=>'<circle r="6" data-band="'+k+'"/>').join('');
  const dots=svg.querySelectorAll('circle');
  const width=el('small','sub');
  width.title='Mid bandwidth in octaves and approximate equivalent Q. Drag a band for frequency and gain.';
  function plot(){
    const a=x(v.Low),b=x(v.Mid),c=x(v.High);
    // Half-gain points on the log-frequency sketch span the selected octave width.
    const w=(x(40)-x(20))*v.width/Math.sqrt(8*Math.log(2));
    const q=1/(2*Math.sinh(Math.LN2*v.width/2));
    width.textContent='Mid · '+v.width.toFixed(2)+' oct · Q ≈ '+q.toFixed(2);
    const points=[];
    for(let i=14;i<=256;i+=2){
      const db=v.LowGain/(1+Math.exp((i-a)/6))+v.MidGain*Math.exp(-.5*((i-b)/w)**2)+v.HighGain/(1+Math.exp((c-i)/6));
      points.push(i+','+Math.max(3,Math.min(121,y(db))));
    }
    svg.querySelector('.response').setAttribute('d','M'+points.join('L'));
    dots.forEach((dot,i)=>{
      dot.setAttribute('cx',x(v[bands[i]]));dot.setAttribute('cy',y(v[bands[i]+'Gain']));
    });
  }
  let drag;
  svg.onpointerdown=e=>{
    if(!e.target.dataset.band || e.button!==0)return;
    drag=e.target.dataset.band;svg.setPointerCapture(e.pointerId);
  };
  svg.onlostpointercapture=()=>drag=null;
  svg.onpointermove=e=>{
    if(!drag)return;
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    v[drag]=Quad.snap(drag,20*1000**((pos.x-14)/242),v);
    v[drag+'Gain']=Quad.snap(drag+'Gain',(62-pos.y)/3.5);
    plot();refreshRadar();save();
  };
  host.append(svg,width);plot();return plot;
}
function modulePanel(i){
  const p=current(),v=p.v,m=p.modes[i],type=Quad.types[i][m];
  const screen=tint(el('section','module'),i);
  screen.setAttribute('aria-label',Quad.modules[i]+' module');
  const info=el('div','info'),plot=el('div','radar'),controls=el('div','controls');
  const title=btn('',()=>i?flavors(i):focusOn(i),'flavor');
  const label=el('span','',type);
  title.append(icon(i,m),label);
  if(i)title.append(el('span','caret','⌄'));
  title.title=i?'Choose '+Quad.modules[i]+' type':'Three-band parametric EQ';
  if(!quad){
    const stamp=el('div','mono','Local patch / '+digits(index+1));
    const name=btn(p.name,()=>details(),'name');
    name.title='Edit patch name and description';
    const note=btn(p.note||'＋ Add description',()=>details(),'note');
    info.append(stamp,name,note,el('div','wet mono','◉  Aux · Dry off'));
  }else{
    const head=btn(digits(i+1)+' / '+Quad.modules[i]+'  ↗',()=>focusOn(i),'mono expand');
    head.title='Focus '+Quad.modules[i];info.append(head,title);
  }
  const graph=el('div','graph');
  if(!quad)graph.append(title);
  graph.append(plot);
  plot.setAttribute('role','group');plot.setAttribute('aria-label',type+' parameters');
  let updateCurve;
  const params=Quad.axes(p,i);
  function mount(){
    const raw=params.map(f=>Math.round(v[f.key]*f.scale)-f.offset);
    Radar.mount(plot,params,raw,(n,value)=>{
      const f=params[n];v[f.key]=(value+f.offset)/f.scale;
      updateCurve?.();save();
    });
  }
  if(i===0)updateCurve=eqCurve(controls,mount);
  if(i===1){
    controls.append(select('pitchIn','Source'));
    if(m<2)controls.append(select('wave','Wave'));
    if(m===2||m===3)controls.append(select('trigger','Trigger'));
  }
  if(i===2){
    controls.append(select('delayIn','Source A'),el('small','sub','Input mix · A ↔ Pitch'),btn('Tempo → ms',timing,'utility'));
  }
  if(i===3){
    controls.append(select('revA','Input A'),select('revB','Input B'));
    if(m!==4){
      const gate=btn('',()=>{
        const box=el('div','mixer');
        box.append(select('gate','Gate'),range('hold'),range('release'),range('floor'));
        modal('Reverb gate',box);
        dialog.addEventListener('close',draw,{once:true});
      },'utility');
      gate.textContent='Gate · '+Quad.switches.gate[v.gate]+'  ↗';controls.append(gate);
    }
    controls.append(el('small','sub','Input mix · A ↔ B  /  Pre mix · Pre ↔ Post'));
  }
  info.append(controls);screen.append(info,graph);mount();
  if(quad)screen.onpointerdown=()=>active=i;
  return screen;
}
function draw(){
  document.body.classList.toggle('quad',quad);
  $('#focusMode').setAttribute('aria-pressed',!quad);$('#quadMode').setAttribute('aria-pressed',quad);
  $('#now').textContent=current().name;
  if(!quad){renderBank();renderChain()}
  $('#screens').replaceChildren(...(quad?[0,1,2,3]:[active]).map(modulePanel));
}
function focusOn(i){quad=false;active=i;draw()}
function toggle(value){quad=value;draw()}
$('#now').onclick=$('#focusMode').onclick=()=>toggle(false);
$('#quadMode').onclick=()=>toggle(true);
$('#mix').onclick=mix;
$('#add').onclick=()=>details(false,true);
$('#copy').onclick=()=>details(true);
$('#reset').onclick=()=>{
  const p=current();
  modal('Reset '+p.name+'?',el('p','',index<Quad.bank.length?'Restore the starter sound and description.':'Keep the name and description and restore default settings.'),
    btn('Reset local patch',()=>{bank[index]=structuredClone(Quad.bank[index]||Quad.make(p.name,p.note));dialog.close();save();draw()},'primary'));
};
$('#remove').onclick=()=>{
  if(index<Quad.bank.length)return;
  modal('Delete '+current().name+'?',el('p','','Remove this local draft from the bank.'),
    btn('Delete local patch',()=>{bank.splice(index,1);index--;dialog.close();save();draw()},'primary'));
};
$('#export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({format,patch:current()},null,2)],{type:'application/json'}));
  const link=el('a');link.download=current().name+'.aux-q.json';link.href=url;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};
$('#load').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    if(file.size>65536)throw Error();
    const data=JSON.parse(await file.text());
    if(data?.format!==format||!Quad.valid(data.patch))throw Error();
    const adjusted=Quad.orderBands(data.patch.v);
    index=bank.length;bank.push(data.patch);save();draw();
    if(adjusted)modal('EQ adjusted',el('p','','The imported copy keeps the mid frequency and moves crossed shelves to either side. The original file is unchanged.'));
  }catch{modal('Cannot open patch',el('p','','Choose a valid AUX–Q JSON export. QVERB files and hardware dumps use a different format.'))}
};
$('#midi').onclick=()=>{
  const guide=el('a','','Read the transfer notes ↗');guide.href='quad/transfer.html';guide.target='_blank';guide.rel='noopener';
  modal('MIDI offline',el('p','','This faceplate edits local drafts only. It sends no MIDI and generates no audio. Export saves an AUX–Q JSON file.'),
    el('p','','For a future audition, the intended target is the temporary edit buffer. Store a keeper on the rack after listening.'),guide);
};
document.addEventListener('keydown',e=>{
  if(dialog.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;
  if(e.key.toLowerCase()==='q')toggle(!quad);
  if(/^[1-4]$/.test(e.key))focusOn(Number(e.key)-1);
});
draw();
