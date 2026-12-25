// SVG uses a fixed coordinate system. HTML fields share the same percentage positions.
const Radar=(()=>{
  const W=460, H=390, radius=131;
  function axesFor(params){
    const axes=params.flatMap((p,index)=>p.options?[]:[{...p,index}]);
    return axes.map((p,i)=>{
      const angle=2*Math.PI*i/axes.length;
      return {...p,x:Math.sin(angle),y:-Math.cos(angle)};
    });
  }
  const projection=(a,p)=>a.x*p.x+a.y*p.y;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function pick(axes,p){
    // Nearest finite ray. Even at overlapping zeroes, approach from the wanted spoke.
    let nearest=null, best=22;
    for(const a of axes){
      const t=clamp(projection(a,p),0,radius);
      const distance=Math.hypot(p.x-t*a.x,p.y-t*a.y);
      if(distance<best){nearest=a;best=distance}
    }
    return nearest;
  }
  const raw=(a,distance)=>clamp(Math.round(distance*a.max/radius),0,a.max);
  function mount(root,params,values,change){
    const axes=axesFor(params);
    root.classList.toggle('linear',axes.length<3);
    if(axes.length<3){
      root.replaceChildren();
      for(const a of axes){
        const label=document.createElement('label');
        label.textContent=a.label;
        const number=document.createElement('input'), range=document.createElement('input');
        for(const input of [number,range]){
          input.type=input===number?'number':'range';
          input.min=a.offset;input.max=a.max+a.offset;input.value=values[a.index]+a.offset;
          input.setAttribute('aria-label',a.label);
          input[input===number?'onchange':'oninput']=()=>{
            const raw=input.value===''?values[a.index]:clamp(Math.round(input.valueAsNumber)-a.offset,0,a.max);
            if(!Number.isFinite(raw))return;
            change(a.index,raw);
            range.value=number.value=raw+a.offset;
          };
          label.append(input);
        }
        root.append(label);
      }
      return;
    }
    const cx=W/2, cy=axes.length===3?H*.59:H/2+(axes.length===5?13:0);
    const xy=(a,r)=>[cx+a.x*r,cy+a.y*r];
    const polygon=r=>axes.map(a=>xy(a,r)).join(' ');
    const distance=a=>radius*values[a.index]/a.max;
    root.replaceChildren();
    function svg(tag,attributes,parent=root){
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [key,val] of Object.entries(attributes)) node.setAttribute(key,val);
      parent.append(node);return node;
    }
    const plot=svg('svg',{viewBox:'0 0 '+W+' '+H,'aria-hidden':true});
    const grid=svg('g',{class:'grid'},plot);
    for(let i=1;i<=5;i++)
      svg('polygon',{points:polygon(radius*i/5),class:i===5?'rim':'ring'},grid);
    const shape=svg('polygon',{class:'shape'},plot);
    for(const a of axes){
      const [x,y]=xy(a,radius);
      a.spoke=svg('line',{x1:cx,y1:cy,x2:x,y2:y,class:'spoke'},plot);
      let steps='';
      for(let i=1;i<=10;i++){
        const [tx,ty]=xy(a,radius*i/10), len=i%2?1.8:3.3;
        steps+='M'+(tx-a.y*len)+' '+(ty+a.x*len)+'l'+(a.y*len*2)+' '+(-a.x*len*2);
      }
      svg('path',{d:steps,class:'ticks'},plot);
      const [lx,ly]=xy(a,radius+(Math.abs(a.y)>.99?36:42));
      const label=document.createElement('label');
      label.className='axis';
      label.style.left=lx/W*100+'%';label.style.top=ly/H*100+'%';
      const text=document.createElement('span');text.textContent=a.label;
      const number=document.createElement('input');
      // Some processors index fractional values, e.g. 20 steps per dB.
      const scale=a.scale||1;
      const display=()=> (values[a.index]+a.offset)/scale;
      number.type='number';number.min=a.offset/scale;number.max=(a.offset+a.max)/scale;
      number.step=1/scale;
      number.setAttribute('aria-label',a.label+(a.unit?' ('+a.unit+')':''));
      number.title='Range '+number.min+' to '+number.max+' '+a.unit;
      number.value=display();
      number.onfocus=()=>{highlight(a);number.select()};
      number.onblur=()=>{number.value=display();highlight(null)};
      number.onchange=()=>{
        if(number.value!=='') update(a,Math.round(number.valueAsNumber*scale)-a.offset);
        number.value=display();
      };
      number.onkeydown=e=>{
        if(e.key==='Escape'){number.value=display();number.blur()}
        if(e.key==='Enter') number.blur();
      };
      const box=document.createElement('div');box.append(number);
      if(a.unit){
        const unit=document.createElement('small');unit.textContent=a.unit;box.append(unit);
      }
      label.append(text,box);root.append(label);
      a.number=number;a.labelNode=label;
    }
    svg('circle',{cx,cy,r:2.5,fill:'#b1b2ac'},plot);
    for(const a of axes) a.dot=svg('circle',{class:'handle',r:6.5},plot);
    function paint(){
      shape.setAttribute('points',axes.map(a=>{
        if(a.bounds){
          const [lo,hi]=a.bounds();
          a.number.min=lo;a.number.max=hi;
          a.number.title='Range '+lo+' to '+hi+' '+a.unit;
        }
        const pt=xy(a,distance(a));
        a.dot.setAttribute('cx',pt[0]);a.dot.setAttribute('cy',pt[1]);
        return pt;
      }).join(' '));
    }
    function update(a,value){
      if(!Number.isFinite(value)) return;
      if(a.bounds){
        const [lo,hi]=a.bounds(),scale=a.scale||1;
        value=clamp(value,lo*scale-a.offset,hi*scale-a.offset);
      }else value=clamp(value,0,a.max);
      if(value===values[a.index]) return;
      values[a.index]=value;
      change(a.index,value);
      a.number.value=(value+a.offset)/(a.scale||1);
      paint();
    }
    let highlighted;
    function highlight(axis){
      if(highlighted===axis) return;
      highlighted=axis;
      plot.style.cursor=axis?'grab':'default';
      for(const a of axes){
        for(const target of [a.spoke,a.dot,a.labelNode]) target.classList.toggle('active',axis===a);
      }
      if(axis) plot.append(axis.dot);
    }
    function local(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
      return {x:p.x-cx,y:p.y-cy};
    }
    let drag;
    plot.onpointerdown=e=>{
      if(drag || e.button!==0) return;
      const p=local(e);
      // A point at minimum lies on the shared origin. Let the first movement
      // choose its direction instead of assigning the drag to the top axis.
      const atOrigin=Math.hypot(p.x,p.y)<7;
      const a=pick(axes,p);
      if(!a) return;
      document.activeElement?.blur?.();
      e.preventDefault();
      plot.setPointerCapture(e.pointerId);
      if(atOrigin && axes.some(axis=>distance(axis)===0)){
        drag={id:e.pointerId};
        return;
      }
      highlight(a);
      const t=projection(a,p), start=distance(a);
      const onPoint=Math.hypot(p.x-start*a.x,p.y-start*a.y)<10;
      drag={a,id:e.pointerId,last:t,d:onPoint||e.shiftKey?start:clamp(t,0,radius)};
      plot.style.cursor='grabbing';
      update(a,raw(a,drag.d));
    };
    plot.onpointermove=e=>{
      const p=local(e);
      if(!drag){highlight(pick(axes,p));return}
      if(e.pointerId!==drag.id)return;
      if(!drag.a){
        if(Math.hypot(p.x,p.y)<7)return;
        const direction=pick(axes.filter(axis=>distance(axis)===0),p);
        if(!direction)return;
        Object.assign(drag,{a:direction,last:0,d:0});
        highlight(direction);
        plot.style.cursor='grabbing';
      }
      const t=projection(drag.a,p);
      drag.d+=(t-drag.last)*(e.shiftKey ? 0.1 : 1);
      drag.last=t;
      update(drag.a,raw(drag.a,drag.d));
    };
    plot.onlostpointercapture=()=>{drag=null;highlight(null)};
    plot.onpointerleave=()=>{if(!drag)highlight(null)};
    paint();
  }
  return {mount,axesFor,pick,projection,raw,radius};
})();
if(typeof module!=='undefined') module.exports=Radar;
