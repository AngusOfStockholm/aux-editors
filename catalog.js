const Catalog=(()=>{
  const node=typeof module!=='undefined';
  const models=node?require('./models.js'):Models;
  const guide=node?require('./guide.js'):Guide;
  const groups={1:'Dynamics',2:'Filter & EQ',6:'Modulation',7:'Special',8:'Delay',9:'Reverb'};
  const names={THRSH:'Threshold',ATTCK:'Attack',VOL:'Volume',TRGGR:'Trigger',PTTRN:'Pattern',
    REL:'Release',DETCT:'Detect',SUSTN:'Sustain',RESO:'Resonance',BAL:'Balance','Pre DLY':'Pre-delay'};
  const switches={Tail:['Off','On'],Output:['Mono','Stereo'],Mono:['Off','On'],'P-P':['Mono','Ping-pong'],
    'ON/OFF':['Latch','Unlatch'],DETCT:['Guitar in','Effect in'],Knee:['Soft','Hard'],
    TRGGR:['Input','Footswitch'],Key:'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')};
  const link=['Serial','Parallel','Stereo'], up=['Up','Down'],wave=['Sine','Triangle','Saw up','Saw down'];
  const choices={
    GEMINOS:{Mode:['MN-3','MN-2','MN-1','ST-1','ST-2','ST-3']},
    PARTCL_C:{Mode:['Stable','Critical','Hazard']}, DUOPHA1U:{Link:link},DUOTREM:{Link:link},
    A_FILTER:{Mode:up},BENDC_C:{Mode:up},AUTOWAH:{Mode:['Down','Up']},RESONANC:{Mode:['Down','Up']},
    SlowFLTR:{Mode:up,Type:['2-pole','4-pole']},RNDMFLTR:{Type:['High-pass','Band-pass','Low-pass']},
    MONOSYN:{Wave:wave},LFO_FLTR:{Wave:wave},WRPPHASE:{Mode:['Go','Back']},
    TremRv:{Wave:['Sine','Triangle','Peak','Random','Ramp','Square']},
    PHASER_C:{Color:['4 stages','8 stages','Inv 4','Inv 8']}, THEVIB_C:{Mode:['Vibrato','Chorus']},
    RTCLOSET:{Mode:['Slow','Fast']},DRV_ECO:{DRY:['Drive','Thru']},COMP:{ATTCK:['Slow','Fast']},
    APANDL_C:{Link:['Pan → Delay','Delay → Pan']},CE_CHO5:{OUTPUT:['Mono','Stereo']},
    B_CHORUS:{'Pre DLY':['Off','On']}, CLONECHO:{Depth:['1','2']}, STONEPHA:{Color:['1','2']}
  };
  function parameter(code,family,[tag,max]){
    const label=names[tag]||tag;
    const options=choices[code]?.[tag] || switches[tag] ||
      (tag==='Mode' && family===8 ? (max===2?['Short','Long','Sync']:['Time','Sync']) : null);
    if(options?.length===max+1)return {label,max,offset:0,options};
    let offset=0,unit='',raw=false;
    if(tag.startsWith('Pre DLY') && family===9){offset=+(max===99 || max===199);unit='ms'}
    else if((tag==='Decay' && [29,99].includes(max)) || (tag==='Size' && max===99) ||
      (max===9 && ['ATTCK','Ratio','REL','Sense','Range'].includes(tag)) ||
      (tag==='Time' && max===49) || (tag==='FREQ' && max===49) ||
      (tag==='Rate' && max===49) || tag==='PTTRN' || tag==='Depth A' && max===99)offset=1;
    else if(tag==='Bit' && code==='BITCRUSH')offset=4;
    else if(tag==='Step' && code==='SEQFLTR')offset=2;
    else if(tag==='Duty')offset=25;
    else if(['Cent','LO-PIT','HI-PIT'].includes(tag))offset=-25;
    else if(tag==='Pre DLY' && max===19 || tag==='Color' && code==='GATERV_C')offset=1;
    else if(code==='ERLREF_C' && tag==='Shape')offset=-10;
    else if(max===200 && ['LO','HI','Low','High','Tone A','Tone B','FLTR','Decay','Sense'].includes(tag))offset=-100;
    else if(tag==='Width' && ['APANDL_C','AUTOPN_C'].includes(code))offset=-50;
    else if(tag==='THRSHLD')offset=-60;
    else if(tag.toUpperCase()==='RESO' && max===20)offset=-10;
    else if(tag==='THRSH' && max===24)offset=1;
    else if(max===1 || max>100 && ![110,120].includes(max) && tag!=='VOL' || [19,21,30,37,48,67,77,78,90].includes(max) ||
      /^(Time|Pitch|Shift|INTVL|Wave|Scale|Gain|Color|Type|Mode|Link|Slice|Q|FREQ|Rate [AB]|Sample|Shape)/i.test(tag) && max<100 ||
      /Hz$/.test(tag) || ['A-B Mix','Cycle','LoCut'].includes(tag) || code==='DualRev' && tag==='Size' ||
      ['DUADLY_C','FLTERPPD'].includes(code) && tag==='Depth')raw=true;
    // Keep an index visible for discontinuous scales (notably synced delay times).
    return {label:label+(raw?' #':''),max,offset,unit,raw};
  }
  // Start new placements in stereo when a model offers a dedicated setting.
  // Dual Delay and Filter Ping-Pong encode stereo in the top half of Depth.
  const stereoDefaults={
    GEMINOS:{Mode:4},DUOTREM:{Link:2},DUOPHA1U:{Link:2},PARTCL_C:{Mono:0},
    DUADLY_C:{Depth:61},FLTERPPD:{Depth:14},TremRv:{Depth:145}
  };
  function populate(effects,direct=false){
    const original=new Map(Object.entries(effects).map(([key,f])=>[f.id,key]));
    const order=Object.keys(guide);
    for(const [code,id,alias,table] of models){
      const [title,page,tags,tip,gear='']=guide[code],family=id>>>24;
      const description=gear?tip+'\nThink: '+gear:tip;
      const key=original.get(id) || code;
      const fx=effects[key]??={id,title,params:table.map(row=>parameter(code,family,row)),defaults:table.map(r=>r[2])};
      Object.assign(fx,{code,alias,page,tags,description,gear,group:groups[family],order:order.indexOf(code),
        reference:!direct && code==='LINESEL'});
      if(direct){
        // Keep each model's stored parameter indices, including its dry path,
        // stereo mode and wet/dry defaults. The AUX profile customizes these below.
        fx.defaults=table.map(row=>row[2]);
        fx.dry=-1;
        if(code==='LINESEL')fx.description='Place before a group of modules. Switch it off to route the input around the rest of the chain.';
        if(code==='SLPBKD_C'){
          fx.params[0]={label:'Time',max:300,offset:1,unit:'ms'};
          fx.params[3]={label:'Subdivision',max:2,offset:0,options:['Quarter','Dotted 8th','P-P']};
        }
        table.forEach(([tag,max],i)=>{
          if(tag.toLowerCase()!=='dry'||code==='DRV_ECO')return;
          fx.params[i]=max===1?{label:'Dry',max,offset:0,options:['Off','On']}:
            {label:'Dry level',max,offset:0};
        });
        continue;
      }
      if(tags.includes('W') && !original.has(id)){
        const modes={Output:1,OUTPUT:1,'P-P':1,...stereoDefaults[code]};
        table.forEach(([tag],i)=>{if(Object.hasOwn(modes,tag))fx.defaults[i]=modes[tag]});
      }
      // Drive Echo's DRY controls preamp coloration. All other DRY entries here
      // are real kill switches or independently adjustable direct levels.
      const dry=code==='DRV_ECO'?-1:table.findIndex(([tag])=>tag.toLowerCase()==='dry');
      fx.dry=dry;
      if(dry>=0 && table[dry][1]===100){
        fx.params[dry]={label:'Dry level',offset:0,max:100,options:['0']};
        fx.defaults[dry]=0;
      }
    }
  }
  // Standalone starting points. Each ends in a documented stereo algorithm.
  const starters=[
    {name:'Ping-Pong',focus:1,note:'One dry-off tap at 250 ms feeds the alternating echoes. Try a short mono pluck with both outputs connected.',
      slots:[{key:'slap',values:[249,0,100,0,0,0,0]},{key:'PP_DLY_M',values:[946,2,36,80]}]},
    {name:'Glass Orchard',note:'Short reverse swells scatter into a soft stereo cloud. Try a sparse FM bell or a plucked wavetable.',
      slots:[{key:'reverse',values:[46,64,0,100,0]},{key:'PARTCL_C',values:[0,59,75,47,0,0]}]},
    {name:'Bent Silk',note:'A slow chorus feeds a moving filter. Stereo Chorus spreads the soft steps across the return.',
      slots:[{key:'tri',values:[48,14,57,100,0]},{key:'RNDMFLTR',values:[2,12,30,75]},{key:'stereo',values:[42,7,7,55,80]}]},
    {name:'Pixel Ferry',note:'Grainy reflections flicker between the speakers. Leave gaps in a mono sequence for the replies.',
      slots:[{key:'lofi',values:[0,32,55,100,0,0]},{key:'PP_DLY_M',values:[946,2,31,57]}]}
  ];
  return {populate,starters};
})();
if(typeof module!=='undefined') module.exports=Catalog;
