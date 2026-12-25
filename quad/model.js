// Local QuadMode drafts. These are display values, never hardware dump offsets.
// Ranges and type-dependent controls follow Alesis service manual §11.
const Quad=(()=>{
  const modules=['EQ','Pitch','Delay','Reverb'];
  const types=[
    ['3-band EQ'],
    ['Mono Chorus','Stereo Chorus','Mono Flange','Stereo Flange','Detune','Phase Shifter'],
    ['Mono','Stereo','Ping-Pong'],
    ['Plate 1','Room 1','Chamber 1','Hall 1','Reverse 1']
  ];
  const tips=[
    ['Shape the low and high shelves and the width of the mid band.'],
    ['A single moving voice thickens a thin lead.','Spread a sustained saw across both speakers.','Sweep a metallic notch across a bright sequence.','Let the sweep travel across a wide pad.','Offset one voice slightly for a second, drifting pitch.','Slowly rotate the colour of held chords.'],
    ['Long single echoes for sparse notes.','Give each side its own rhythm and feedback.','Bounce a pluck between the speakers.'],
    ['Bright reflections give percussion a metallic tail.','Tight reflections put keys in a small space.','Wrap a lead in a dense, enclosed space.','Let a long tail fill the gaps between chords.','Build a swelling tail behind short notes.']
  ];
  const fields={};
  function field(key,label,min,max,unit='',scale=1){
    fields[key]={key,label,min,limit:max,unit,scale,offset:min*scale,max:Math.round((max-min)*scale)};
  }
  for(const [band,hz,limit] of [['Low',20,999],['Mid',200,9999],['High',2000,18000]]){
    field(band,band+' freq',hz,limit,'Hz');
    field(band+'Gain',band+' gain',-14,14,'dB',20);
  }
  field('width','Width',.20,2.55,'oct',100);
  for(const [key,label] of Object.entries({speed:'Speed',depth:'Depth',decay:'Decay',reverse:'Rise time',
    hold:'Hold',release:'Release',pitch:'Pitch',delay:'Delay',reverb:'Reverb',master:'Master FX'}))
    field(key,label,0,99);
  for(const [key,label] of Object.entries({feedback:'Feedback',fb:'Feedback',fbL:'L feedback',fbR:'R feedback',floor:'Gate level'}))
    field(key,label,0,99,'%');
  for(const [key,label] of Object.entries({detune:'Detune',blend:'Input mix',input:'Input mix',preMix:'Pre mix'}))
    field(key,label,-99,99);
  field('mono','Time',1,800,'ms');
  field('left','Left',1,400,'ms');
  field('right','Right',1,400,'ms');
  field('ping','Time',1,400,'ms');
  field('pre','Pre-delay',1,140,'ms');
  field('diff','Diffusion',1,9);
  field('density','Density',1,9);
  field('lowTail','Low decay',-60,0);
  field('highTail','High decay',-60,0);
  const routes=['Pre-EQ','Post-EQ'];
  const switches={pitchIn:routes,delayIn:routes,revA:[...routes,'Pitch out','Delay input mix'],
    revB:['Pitch out','Delay out'],wave:['Triangle','Square'],trigger:['Off','On'],gate:['Off','On']};
  // Keep the hardware scales stable while limiting edits to the space between neighbours.
  function frequencyBounds(key,v){
    const {min,limit}=fields[key];
    if(key==='Low')return [min,Math.min(limit,v.Mid-1)];
    if(key==='High')return [Math.max(min,v.Mid+1),limit];
    return [Math.max(min,v.Low+1),Math.min(limit,v.High-1)];
  }
  function orderBands(v){
    const {Low,High}=v;
    v.Low=snap('Low',Low,v);
    v.High=snap('High',High,v);
    return Low!==v.Low||High!==v.High;
  }
  function axes(p,i){
    const [,pt,dl,rv]=p.modes;
    const keys=[
      ['Mid','MidGain','High','HighGain','width','LowGain','Low'],
      pt===4?['detune']:pt===5?['speed','depth']:['speed','depth','feedback'],
      dl===1?['blend','right','fbR','fbL','left']:[dl===0?'mono':'ping','fb','blend'],
      [rv===4?'reverse':'decay','diff',...(rv===3?[]:['density']),'highTail','lowTail','preMix','pre','input']
    ];
    return keys[i].map(k=>fields[k].unit==='Hz'?
      {...fields[k],bounds:()=>frequencyBounds(k,p.v)}:fields[k]);
  }
  function snap(key,value,v){
    const f=fields[key];
    const [min,max]=v&&f.unit==='Hz'?frequencyBounds(key,v):[f.min,f.limit];
    return Math.max(min,Math.min(max,Math.round(value*f.scale)/f.scale));
  }
  function make(name='New patch',note='',modes=[0,1,1,3],values={}){
    return {name,note,modes,v:{
      Low:190,LowGain:-4,Mid:2400,MidGain:1.5,width:1.25,High:7600,HighGain:-2,
      speed:24,depth:68,feedback:35,detune:7,pitchIn:1,wave:0,trigger:0,
      delayIn:1,blend:48,left:250,right:375,mono:500,ping:315,fbL:34,fbR:41,fb:38,
      revA:2,revB:1,input:22,pre:42,preMix:70,decay:74,reverse:60,diff:8,density:7,
      lowTail:-27,highTail:-17,gate:0,hold:45,release:30,floor:10,
      pitch:34,delay:35,reverb:69,master:50,...values}};
  }
  const bank=[
    make('Orbital Garden','Slow chorus opens a mono saw. Staggered echoes drift into a dark hall.'),
    make('Glasshouse','Bright FM bells with short, alternating reflections.',[0,4,2,0],{detune:-9,ping:167,fb:31,pre:22,decay:42,highTail:-6,HighGain:3}),
    make('Night Ferry','A slow phaser and a long mono echo for phrases with room to breathe.',[0,5,0,2],{speed:12,depth:81,mono:640,fb:48,delay:49,decay:56}),
    make('Soft Focus','Spread a dry monosynth into a small room with close stereo repeats.',[0,1,1,1],{speed:17,depth:43,left:82,right:119,fbL:13,fbR:18,pre:13,decay:26,pitch:61}),
    make('Backscatter','Let short digital plucks swell backwards between beats.',[0,3,2,4],{speed:40,depth:75,feedback:58,ping:279,reverse:81,input:51,delay:25}),
    make('Tin Roof','Triggered flange and a gated plate for percussive sequences.',[0,2,0,0],{trigger:1,gate:1,hold:23,release:16,mono:186,fb:19,speed:57,feedback:69,decay:43}),
    make('Afterglow','Quiet repeats feed the hall. Only the reverb reaches the return.',[0,0,1,3],{pitch:0,delay:0,input:99,blend:99,pre:76,decay:88,diff:9,highTail:-29}),
    make('Odd Current','Uneven stereo taps and a square chorus turn a steady pulse into a pattern.',[0,1,1,2],{wave:1,depth:46,speed:47,left:145,right:319,fbL:52,fbR:30,delay:61,reverb:28})
  ];
  function valid(p){
    return typeof p?.name==='string' && /^[ -~]{1,14}$/.test(p.name) && !!p.name.trim() &&
      typeof p.note==='string' && p.note.length<=240 && Array.isArray(p.modes) && p.modes.length===4 &&
      p.modes.every((m,i)=>Number.isInteger(m)&&!!types[i][m]) && !!p.v &&
      Object.keys(p.v).length===Object.keys(fields).length+Object.keys(switches).length &&
      Object.keys(fields).every(k=>Number.isFinite(p.v[k])&&p.v[k]===snap(k,p.v[k])) &&
      Object.entries(switches).every(([k,s])=>Number.isInteger(p.v[k])&&!!s[p.v[k]]);
  }
  return {modules,types,tips,fields,switches,axes,snap,make,bank,valid,orderBands};
})();
if(typeof module!=='undefined')module.exports=Quad;
