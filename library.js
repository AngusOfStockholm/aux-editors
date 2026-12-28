// One use is one confirmed placement in the editor. Store separately from the bank.
const Library=(()=>{
  const storage='aux70-choices-v1';
  function load(){
    try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}
  }
  let stats=load(),order='picks';
  const score=key=>stats[key]?.stars||0, uses=key=>stats[key]?.uses||0;
  function saveStats(){
    try{localStorage.setItem(storage,JSON.stringify(stats))}
    catch{if($('#library').open)$('#libraryHint').textContent='Storage unavailable. Ratings will last for this session.';
      else toast('Module history could not be saved in this browser.')}
  }
  function rate(key,n){
    stats[key]={stars:score(key)===n?0:n,uses:uses(key)};
    saveStats();
  }
  function record(keys){
    for(const key of keys)stats[key]={stars:score(key),uses:uses(key)+1};
    saveStats();
  }
  function compare(mode,a,b){
    const rating=score(b)-score(a), usage=uses(b)-uses(a);
    const alpha=()=>Aux.effects[a].title.localeCompare(Aux.effects[b].title);
    if(mode==='stars')return rating||usage||alpha();
    if(mode==='uses')return usage||rating||alpha();
    if(mode==='name')return alpha();
    return Aux.effects[a].order-Aux.effects[b].order;
  }
  const compact=s=>s.toLowerCase().replace(/[\s_./‐‑–—-]+/g,'');
  function searchNames(f){
    return [f.title,f.alias,f.code].map(compact).join(' ');
  }
  function searchText(f){
    const aliases=f.gear.startsWith('EH ')?'EHX Electro-Harmonix Electro Harmonix':'';
    const pingPong=f.params.some(p=>p.options?.includes('Ping-pong'))?'ping-pong pingpong':'';
    return [f.title,f.description,f.alias,f.code,f.group,(f.glyph||Glyphs[f.code]).name,
      f.tags.includes('W')?'stereo':'',aliases,compact(f.gear),searchNames(f),pingPong].join(' ').toLowerCase();
  }
  function searchRank(f,query){
    if(!query)return 0;
    const term=compact(query);
    if(term && [f.title,f.alias,f.code].some(name=>compact(name).startsWith(term)))return 0;
    if(term && searchNames(f).includes(term))return 1;
    const haystack=searchText(f);
    return query.toLowerCase().split(/\s+/).every(w=>haystack.includes(w)||
      (compact(w) && haystack.includes(compact(w))))?2:-1;
  }
  function starterFor(key){
    return Aux.starters.find(p=>p.slots[p.focus]?.key===key);
  }
  const filtersById={L:'Lush',Q:'Quirky',W:'Stereo / pan',...(!Aux.direct?{D:'Dry off'}:{}),R:'Rated'};
  // Search the entire catalog before applying any user filters. A slot limits
  // placement, never discovery. Keep the matching names available for the hint.
  function results(query,family,tags,{first=false,pickStarter,sort=order}={}){
    const matches=[],hidden=[];
    for(const [key,f] of Object.entries(Aux.effects)){
      const rank=searchRank(f,query);
      if(rank<0)continue;
      const excluded=(family && f.group!==family) ||
        [...tags].some(t=>t==='D'?f.dry<0:t==='R'?!score(key):!f.tags.includes(t));
      const later=first && f.dry<0 && !(pickStarter && starterFor(key));
      (excluded?hidden:matches).push({key,rank,later});
    }
    const byName=(a,b)=>a.rank-b.rank;
    hidden.sort(byName);
    matches.sort((a,b)=>(sort==='picks' && (byName(a,b)||a.later-b.later))||compare(sort,a.key,b.key));
    return {matches:matches.map(m=>m.key),hidden:hidden.map(m=>m.key)};
  }
  function picture(f){
    const glyph=f.glyph||Glyphs[f.code];
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','moduleGlyph');
    svg.setAttribute('viewBox','0 0 48 48');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    // Only the bundled vector drawings are markup. Names stay plain text.
    svg.innerHTML=glyph.svg;
    const hint=document.createElementNS(svg.namespaceURI,'title');
    hint.textContent=glyph.name;
    svg.prepend(hint);
    return svg;
  }
  function summary(key){
    const fx=Aux.effects[key], box=el('span','modelSummary');
    box.append(picture(fx),el('strong','',fx.title),el('span','mono','Change ↗'));
    return box;
  }
  function choose(first,key,change,pickStarter,hasTempo=false){
    const btn=button('',()=>open({first,current:btn.value,pickStarter,hasTempo,select:k=>{
      btn.value=k;btn.replaceChildren(summary(k));change?.(k);
    }}),'pickModel');
    btn.value=key;btn.append(summary(key));
    return btn;
  }
  function open({first=false,current,select,number,pickStarter,newPatch=false,hasTempo=false}){
    first=first&&!Aux.direct;
    const dialog=$('#library'),list=$('#results'),search=$('#findEffect'),family=$('#family'),sort=$('#sortEffects');
    const tags=new Set();
    $('#libraryTitle').textContent=newPatch?'New patch':first?'First module':current?'Replace module':'Module library';
    $('#libraryHint').classList.toggle('firstSlot',first);
    $('#libraryHint').textContent=newPatch?'Choose any first module. Your new patch is saved in the LEAD–70 bank.':
      first?'Slot 01 must mute the dry signal. You can browse all modules. Use 02–06 for the others.':
      !select?'Six slots in use. Choose a slot to replace a module.':
      current?'Choose a module for this slot. Apply in Module settings to keep it.':
      'Add to slot '+num(number)+' · Modules run in series. Check available DSP on the processor.';
    search.value='';family.value='';sort.value=order;
    const filters=$('#fxFilters');
    filters.replaceChildren();
    for(const [id,title] of Object.entries(filtersById)){
      const b=button(title,()=>{
        if(tags.has(id))tags.delete(id);else tags.add(id);
        b.setAttribute('aria-pressed',tags.has(id));draw();
      });
      b.setAttribute('aria-pressed',false);
      filters.append(b);
    }
    const clear=()=>{
      family.value='';tags.clear();
      for(const b of filters.children)b.setAttribute('aria-pressed',false);
      draw();search.focus();
    };
    $('#clearFx').onclick=clear;
    function card(key){
      const f=Aux.effects[key], item=el('div','fxCard'), detail=el('div','fxInfo');
      const later=first && f.dry<0 && !f.reference;
      const starter=later && pickStarter && starterFor(key);
      const action=button('',()=>{dialog.close();if(starter)pickStarter(starter);else select(key)},'fxChoose');
      const duplicateTempo=key==='BPM'&&hasTempo;
      const blocked=f.reference || !select || (later && !starter) || duplicateTempo;
      action.disabled=blocked;
      action.setAttribute('aria-label',(blocked?'View ':newPatch?'Start with ':starter?'Start a wet chain with ':current===key?'Keep ':current||first?'Choose ':'Add ')+f.title);
      const badges=el('div','badges mono');
      badges.append(el('span','',f.group));
      if(duplicateTempo)badges.append(el('span','slotBadge','Already in chain'));
      if(f.dry>=0)badges.append(el('span','dryBadge','Dry off'));
      if(later)badges.append(el('span','slotBadge',starter?'2-module starter':'Slots 02–06 only'));
      if(f.tags.includes('W'))badges.append(el('span','wideBadge','Stereo'));
      if(f.reference)badges.append(el('span','','Routing only'));
      const heading=el('div','fxTop'), name=el('strong','',f.title);
      heading.append(name,el('span',current===key?'now':'plus',blocked?'':current===key?'✓':first||current?'↗':'+'));
      const [tip,gearLine]=f.description.split('\n');
      const description=el('span','tip',tip);
      if(later)description.append(el('span','gearNote',starter?
        'Use this chain with '+Aux.effects[starter.slots[0].key].title+' first (Dry off).':
        'No dry switch or level. Choose a dry-off module first, then use Add module.'));
      if(gearLine)description.append(el('span','gearNote',gearLine));
      description.id='tip-'+f.code;
      action.setAttribute('aria-describedby',description.id);
      detail.append(badges,heading,description);
      action.append(picture(f),detail);item.append(action);
      const meta=el('div','fxMeta'),stars=el('div','stars');
      stars.setAttribute('role','group'); stars.setAttribute('aria-label','Rate '+f.title);
      for(let n=1;n<=5;n++){
        const active=score(key)===n;
        const star=button('',()=>{
          rate(key,n);
          if(order==='stars'||order==='uses'||tags.has('R')){
            draw(false);
            const next=list.querySelector('[data-code="'+f.code+'"] .stars button:nth-child('+n+')');
            (next||search).focus({preventScroll:true});
            next?.scrollIntoView({block:'nearest'});
          }else{
            const next=card(key);item.replaceWith(next);
            next.querySelector('.stars button:nth-child('+n+')').focus({preventScroll:true});
          }
        });
        star.setAttribute('aria-label',n+' star'+(n>1?'s':'')+' for '+f.title);
        star.setAttribute('aria-pressed',active);
        star.title=active?'Clear rating':'Rate '+n+' out of 5';
        star.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 15 8.5 22 9.5 17 14.5 18.2 22 12 18.4 5.8 22 7 14.5 2 9.5 9 8.5Z"/></svg>';
        if(n<=score(key))star.className='filled';
        stars.append(star);
      }
      const manual=el('a','','Zoom ↗');
      manual.href=f.page?'https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf#page='+f.page:'https://zoomcorp.com/manuals/ms-70cdrplus-en/';
      manual.target='_blank';manual.rel='noopener';manual.title=f.page?'Zoom effect list · page '+f.page:'Zoom manual · Tapping to change the tempo';
      manual.setAttribute('aria-label','Zoom manual for '+f.title);
      const count=el('span','useCount',uses(key)+' use'+(uses(key)===1?'':'s'));
      count.title='Confirmed selections in this browser';
      meta.append(stars,count,manual);item.append(meta);
      item.dataset.code=f.code;
      if(current===key)item.classList.add('inSlot');
      return item;
    }
    function draw(reset=true){
      const query=search.value.trim();
      const {matches,hidden}=results(query,family.value,tags,{first,pickStarter});
      $('#fxTotal').textContent=matches.length+' / '+Object.keys(Aux.effects).length;
      const active=[family.value,...[...tags].map(t=>filtersById[t])].filter(Boolean);
      const summary=$('#filterSummary');
      summary.hidden=!active.length;
      family.classList.toggle('active',!!family.value);
      const count=hidden.length;
      const example=query && count?' · '+Aux.effects[hidden[0]].title+(count>1?' + '+(count-1)+' more':''):'';
      $('#filterStatus').textContent=active.join(' + ')+' · '+count+' hidden'+example;
      if(!matches.length){
        const empty=el('div','emptyResults',count?'Filters hide all matches. Clear filters to keep your search.':'No modules match “'+query+'”.');
        if(!count)empty.append(button('Clear search',()=>{search.value='';draw();search.focus()}));
        list.replaceChildren(empty);
      }else list.replaceChildren(...matches.map(card));
      if(reset)list.scrollTop=0;
    }
    search.oninput=family.onchange=()=>draw();
    sort.onchange=()=>{order=sort.value;draw()};
    draw();dialog.showModal();search.focus();
    if(current)list.querySelector('.inSlot')?.scrollIntoView({block:'nearest'});
  }
  return {picture,choose,open,record,rate,compare,searchText,results,starterFor};
})();
if(typeof module!=='undefined')module.exports=Library;
