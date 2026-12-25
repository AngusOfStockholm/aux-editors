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
  function searchText(f){
    const aliases=f.gear.startsWith('EH ')?'EHX Electro-Harmonix Electro Harmonix':'';
    const compact=f.gear.replace(/[-/. ]/g,'');
    return [f.title,f.description,f.alias,f.code,f.group,Glyphs[f.code].name,
      f.tags.includes('W')?'stereo':'',aliases,compact].join(' ').toLowerCase();
  }
  function picture(f){
    const glyph=Glyphs[f.code];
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
  function choose(first,key,change){
    const btn=button('',()=>open({first,current:btn.value,select:k=>{
      btn.value=k;btn.replaceChildren(summary(k));change?.(k);
    }}),'pickModel');
    btn.value=key;btn.append(summary(key));
    return btn;
  }
  function open({first=false,current,select,number}){
    const dialog=$('#library'),list=$('#results'),search=$('#findEffect'),family=$('#family'),sort=$('#sortEffects');
    const tags=new Set();
    $('#libraryTitle').textContent=first?'First module':current?'Replace module':'Module library';
    $('#libraryHint').textContent=first?'Slot 01 · Only modules with a dry switch or a separate dry level are shown.':
      !select?'Six slots in use. Choose a slot to replace a module.':
      current?'Choose a module for this slot. Apply in Module settings to keep it.':
      'Add to slot '+num(number)+' · Modules run in series. Check available DSP on the processor.';
    search.value='';family.value='';sort.value=order;
    const entries=Object.keys(Aux.effects).filter(k=>!first || Aux.effects[k].dry>=0);
    const filters=$('#fxFilters');
    filters.replaceChildren();
    for(const [id,title] of [['L','Lush'],['Q','Quirky'],['W','Stereo / pan'],['D','Dry off'],['R','Rated']]){
      if(first && id==='D')continue;
      const b=button(title,()=>{
        if(tags.has(id))tags.delete(id);else tags.add(id);
        b.setAttribute('aria-pressed',tags.has(id));draw();
      });
      b.setAttribute('aria-pressed',false);
      filters.append(b);
    }
    const clear=()=>{
      search.value='';family.value='';tags.clear();
      for(const b of filters.children)b.setAttribute('aria-pressed',false);
      draw();search.focus();
    };
    $('#clearFx').onclick=clear;
    function card(key){
      const f=Aux.effects[key], item=el('div','fxCard'), detail=el('div','fxInfo');
      const action=button('',()=>{dialog.close();select(key)},'fxChoose');
      const blocked=f.reference || !select;
      action.disabled=blocked;
      action.setAttribute('aria-label',(current===key?'Keep ':current||first?'Choose ':blocked?'View ':'Add ')+f.title);
      const badges=el('div','badges mono');
      badges.append(el('span','',f.group));
      if(f.dry>=0)badges.append(el('span','dryBadge','Dry off'));
      if(f.tags.includes('W'))badges.append(el('span','wideBadge','Stereo'));
      if(f.reference)badges.append(el('span','','Routing only'));
      const heading=el('div','fxTop'), name=el('strong','',f.title);
      heading.append(name,el('span',current===key?'now':'plus',blocked?'':current===key?'✓':first||current?'↗':'+'));
      const [tip,gearLine]=f.description.split('\n');
      const description=el('span','tip',tip);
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
      manual.href='https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf#page='+f.page;
      manual.target='_blank';manual.rel='noopener';manual.title='Zoom effect list · page '+f.page;
      manual.setAttribute('aria-label','Zoom manual for '+f.title);
      const count=el('span','useCount',uses(key)+' use'+(uses(key)===1?'':'s'));
      count.title='Confirmed selections in this browser';
      meta.append(stars,count,manual);item.append(meta);
      item.dataset.code=f.code;
      if(current===key)item.classList.add('inSlot');
      return item;
    }
    function draw(reset=true){
      const words=search.value.toLowerCase().trim().split(/\s+/);
      const matches=entries.filter(key=>{
        const f=Aux.effects[key];
        if(family.value && f.group!==family.value)return false;
        for(const t of tags)if(t==='D'?f.dry<0:t==='R'?!score(key):!f.tags.includes(t))return false;
        const haystack=searchText(f);
        return words.every(w=>haystack.includes(w));
      }).sort((a,b)=>compare(order,a,b));
      $('#fxTotal').textContent=matches.length+' / '+entries.length;
      $('#clearFx').hidden=!search.value&&!family.value&&!tags.size;
      if(!matches.length){
        const empty=el('div','emptyResults','No modules match these filters.');
        empty.append(button('Clear filters',clear));list.replaceChildren(empty);
      }else list.replaceChildren(...matches.map(card));
      if(reset)list.scrollTop=0;
    }
    search.oninput=family.onchange=()=>draw();
    sort.onchange=()=>{order=sort.value;draw()};
    draw();dialog.showModal();search.focus();
    if(current)list.querySelector('.inSlot')?.scrollIntoView({block:'nearest'});
  }
  return {picture,choose,open,record,rate,compare,searchText};
})();
if(typeof module!=='undefined')module.exports=Library;
