/* The eye in frame zero is at (451, 285) on the 1280 × 720 negative.
   Frame it before the first decode, then follow the shot's actual media clock.
   WebGL is entirely independent of this layer. */
window.FrontFilm=(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const box=byId('opening'),lens=byId('lens'),still=byId('iris');
  const pair=[byId('lead'),byId('walk')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  let armed=false,index=0,want=false,failed=false,blocked=false,busy=false,sequence=0,position=0,lastFrame=-1;
  let width=0,height=0,mesh=null,previous=null,oldPhase=-1;
  // Normalized hand-tracked horizontal coordinates for the narrow crop.
  const marks=[
    [[0,.353],[.32,.355],[.51,.418],[.72,.505],[.93,.506],[1.08,.456],[1.72,.456],[2,.478],[2.67,.50],[3.13,.494],[3.87,.496],[4.09,.494],[4.33,.45],[4.56,.416],[4.99,.401],[5.52,.416],[5.88,.422],[6.5,.436],[6.89,.477],[7.4,.485],[8.45,.467],[9.28,.495],[10,.501]],
    [[0,.456],[1,.476],[2.1,.494],[2.8,.465],[3.9,.5],[5.26,.52],[6.9,.463],[7.55,.443],[8.2,.49],[9,.467],[10,.472]]
  ];
  function anchor(t){
    const list=marks[index];
    for(let i=1;i<list.length;i++){
      const [a,x]=list[i-1],[b,y]=list[i];
      if(t<=b)return x+(y-x)*ease(a,b,t)
    }
    return list.at(-1)[1]
  }
  function crop(force=false){
    const v=pair[index],t=box.dataset.shot?v.currentTime:0;
    if(!force&&lastFrame===t)return;
    lastFrame=t;
    const opening=index===0?1-ease(.038,.73,t):0;
    const w=width,h=height;
    // Cover without stretching, including extreme portrait, tablet and ultrawide.
    const natural=Math.max(w,h*16/9);
    const span=natural+(Math.max(2.82*w,2.22*h)-natural)*opening;
    const high=span*9/16;
    const x=clamp(w*.5-span*anchor(t),w-span,0);
    const y=clamp(h*(.44-.077*opening)-high*(.44-.044*opening),h-high,0);
    lens.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+span/natural+')';
    const speed=index===0?(t<.238?.25:t<1.25?.68:.9):.9;
    if(v.playbackRate!==speed)v.playbackRate=speed;
  }
  function resize(){
    width=box.clientWidth;height=box.clientHeight;
    lens.style.width=Math.max(width,height*16/9)+'px';
    crop(true)
  }
  function clearCut(){
    if(previous===null)return;
    const old=pair[previous];
    old.classList.remove('live');old.pause();
    if(old.readyState>=1)old.currentTime=0;
    previous=null
  }
  function hold(){
    if(!want&&!busy)return;
    want=false;sequence++;busy=false;pair.forEach(v=>v.pause());
  }
  function load(v){
    if(v.hasAttribute('src'))return;
    v.defaultMuted=true;v.muted=true;v.defaultPlaybackRate=v===pair[0]?.25:.9;v.preload='auto';v.src=v.dataset.src;
  }
  function unavailable(error){
    if(error?.name==='AbortError'||!want)return;
    blocked=true;hold();box.dataset.playback='blocked';
    box.dispatchEvent(new Event('blocked'))
  }
  function play(){
    if(!want||busy||failed||blocked||document.hidden)return;
    const v=pair[index],token=++sequence;
    busy=true;load(v);
    v.playbackRate=v.currentTime<.25?v.defaultPlaybackRate:v.playbackRate;v.play().then(()=>{
      if(token!==sequence)return;
      busy=false;if(!want){v.pause();return}
      const commit=()=>{
        if(token!==sequence||!want||v.paused)return;
        clearCut();box.dataset.shot=v.id;
        v.classList.add('live');still.hidden=true;
        box.dataset.playback='playing';crop(true)
      };
      if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(commit);else commit();
    }).catch(err=>{if(token===sequence){busy=false;unavailable(err)}})
  }
  pair.forEach((v,i)=>{
    v.addEventListener('ended',()=>{
      if(!want||i!==index)return;
      const j=1-i;
      if(pair[j].error){v.currentTime=0;play();return}
      previous=i;index=j;play()
    });
    v.addEventListener('error',()=>{
      if(i!==index)return;
      clearCut();failed=true;hold();v.classList.remove('live');
      still.hidden=false;delete box.dataset.shot;box.dataset.playback='poster';
      index=0;resize()
    })
  });
  // Do not spend the eye shot behind the initial graphics setup on a cold device.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    armed=true;
    if(want&&position<.225&&!document.hidden&&!document.querySelector('dialog[open]'))play()
  }));
  function sync(p,paused){
    position=p;
    if(paused||p>=.225||document.hidden||location.hash==='#cv'||document.querySelector('dialog[open]')){
      hold();return
    }
    if(!want&&!failed&&!blocked){want=true;if(armed)play()}
  }
  function tick(p){
    if(p>=.225||!width)return;
    const v=pair[index];
    if(want&&armed&&!busy&&previous===null){
      crop();
      if(v.currentTime>8.25&&p<.04&&!navigator.connection?.saveData)load(pair[1-index])
    }
    // The sewing line rides actual pixels, from a glint across the shot into
    // the architectural mesh. Never read a video texture while standing still.
    if((p>.055||oldPhase>0)&&v.readyState>=2&&v.classList.contains('live')){
      const phase=ease(.055,.208,p);
      if(oldPhase===phase)return;
      oldPhase=phase;
      if(!mesh)mesh=pair.map(window.makeWeave);
      if(phase>0&&phase<1)mesh[index].sample();
      mesh[index](.1+phase*.83,Math.sin(Math.PI*phase)*.96,v.currentTime);
    }
  }
  resize();
  if(!reduce.matches&&(!location.hash||location.hash==='#home')&&!window.scrollY)load(pair[0]);
  addEventListener('resize',resize);addEventListener('pagehide',hold);
  return {sync,hold,tick,resize,retry(){blocked=false;sync(position,false)},get blocked(){return blocked}};
})();
