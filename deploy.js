// Both editors share the same button. Preparing may read the device but never writes.
// A fast second click waits for that read, so it doesn't take a third click to send.
function createDeployment({button,settings,notice,current,prepare,configure}){
  let pending=null, timer;
  function message(text='',kind=''){
    clearTimeout(timer);
    notice.textContent=text;
    notice.hidden=!text;
    notice.dataset.kind=kind;
    if(kind==='done'||kind==='error')timer=setTimeout(()=>message(),kind==='done'?3500:8500);
  }
  function display(state){
    button.dataset.state=state;
    button.textContent={idle:'Send patch',armed:'Confirm',busy:'Sending…'}[state];
    button.disabled=settings.disabled=state==='busy';
  }
  function reset(){
    pending=null;
    display('idle');
    message();
  }
  function cancel(){
    if(!pending?.confirmed)reset();
  }
  function reject(job,error){
    if(job!==pending)return;
    reset();
    message(error.message||String(error),'error');
  }
  function arm(start=prepare){
    if(pending)return;
    const patch=structuredClone(current());
    const job=pending={patch,confirmed:false};
    display('armed');
    message(patch.name+' · Preparing MIDI…');
    try{
      job.ready=Promise.resolve(start(patch));
      job.ready.then(plan=>{
        if(job===pending&&!job.confirmed)message(patch.name+' → '+plan.destination);
      },error=>reject(job,error));
    }catch(error){reject(job,error)}
  }
  async function click(){
    if(!pending)return arm();
    const job=pending;
    if(job.confirmed)return;
    job.confirmed=true;
    display('busy');
    message('Sending '+job.patch.name+'…');
    try{
      const plan=await job.ready;
      if(job!==pending)return;
      if(JSON.stringify(current())!==JSON.stringify(job.patch))throw Error('Patch changed. Send again.');
      const result=await plan.write();
      reset();
      message(result,'done');
    }catch(error){reject(job,error)}
  }
  function port(name,ready){
    settings.querySelector('span').textContent=name;
    settings.title='MIDI settings · '+name;
    settings.dataset.ready=String(Boolean(ready));
  }
  button.onclick=click;
  settings.onclick=()=>{cancel();configure()};
  function outside(e){if(pending&&!button.contains(e.target))cancel()}
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside,true);
  document.addEventListener('input',outside,true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')cancel();
    if(e.repeat&&e.target===button&&['Enter',' '].includes(e.key))e.preventDefault();
  });
  window.addEventListener('pagehide',reset);
  return {arm,cancel,port};
}
if(typeof module!=='undefined')module.exports=createDeployment;
