/* One scroll coordinate drives the dolly, the photographs, four film cues,
   the accessible chapters and the playhead. The reel has its own transport. */
(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, stage=$('#stage'), slider=$('#position');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)};
const pad=n=>String(n).padStart(2,'0'),clock=s=>'00:'+pad(Math.floor(s));
const names=['Introduction','Profile','Experience','Gallery','Contact'],ids=['home','profile','experience','gallery','contact'];
const pages=all('.page'), opening=$('#opening'),ending=$('#ending'),photo=$('#profile-photo');
const shade=$('#sceneShade'),wings=$('#wings'),meter=$('.meter'), motion=$('#motion');
const menu=$('#menuSheet'),cv=$('#resume'),viewer=$('#viewer'),player=$('#player');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const imageUrl=n=>'assets/'+n+'.webp';
const activeDialog=()=>$('dialog[open]');
const travel=()=>Math.max(1,root.scrollHeight-innerHeight);
const read=()=>clamp(4*scrollY/travel(),0,4);
let target=read(),progress=target,chapter=-1,paused=media.matches,portrait=innerWidth<=innerHeight;
let raf=0,stamp=0,freeze=null,storyTime=0,lastDraw=-1,dirty=true,tour=null,focusAfter=null,immediate=false;
let mouse={x:0,y:0},look={x:0,y:0};
function request(){if(!raf&&!document.hidden&&!activeDialog())raf=requestAnimationFrame(update)}
function redraw(){dirty=true;request()}
const film=window.FrontFilm;
const silk=window.Filament($('#silk'));
let world=null,prime=false;
function prepareWorld(){
  if(!world)world=window.Passage($('#world'),redraw);
  return world
}
// Keep GPU startup out of the opening shot. Start earlier on navigation.
// Direct CV visits need neither a rendering context nor movie downloads.
setTimeout(()=>{prime=true;redraw()},2900);
const photos=[["72538","From above","Melisa walking beneath the beams, seen from above."],["72539","Sunlight","Standing in the light between two columns."],["72536","Close-up","Close portrait against the pink stone arcade."],["72543","The arcade","A low-angle portrait beneath the open roof."],["72541","In the courtyard","A blush suit against a wall in angled light."],["72537","Over the shoulder","Melisa looking back from the colonnade."],["72542","Last light","A portrait in the shadow of a doorway."]];
const mount=$('#prints'),full=$('#full');
let chosen=0,ignoreTap=0;
const prints=photos.map(([id,name,alt],i)=>{
  const b=document.createElement('button'), im=document.createElement('img');
  b.className='print';im.src=imageUrl(id);im.alt=alt;im.draggable=false;
  b.innerHTML='<svg aria-hidden="true"><use href="#large"></use></svg>';b.prepend(im);mount.append(b);
  b.addEventListener('click',e=>{
    if(e.detail&&performance.now()<ignoreTap)return;
    if(chosen===i)open(viewer,b);else select(i)
  });return b
});
function select(i){
  chosen=(i+prints.length)%prints.length;
  const [,name,alt]=photos[chosen];
  prints.forEach((b,index)=>{
    const d=(index-chosen+10)%7-3,n=Math.abs(d),active=d===0;
    b.classList.toggle('chosen',active);
    b.setAttribute('aria-label',(active?'Enlarge ':'Select ')+photos[index][1]);
    b.inert=n>2;b.tabIndex=active?0:-1;b.style.zIndex=String(8-n);
    b.style.transform='translate(-50%,-50%) translate3d('+(d*(portrait?96:97))+'%,0,'+(-n*(portrait?26:13))+'vw) rotateY('+(-Math.sign(d)*(n===1?31:44)*(active?0:1))+'deg)';
    b.style.opacity=n===3?0:n===2?.57:1;
  });
  all('.caption').forEach(el=>el.textContent=pad(chosen+1)+' / 07   ·   '+name);
  full.src=prints[chosen].querySelector('img').src;full.alt=alt;
  if(viewer.open)opener=prints[chosen]
}
select(0);
all('[data-prev],[data-next]').forEach(b=>b.onclick=()=>select(chosen+(b.hasAttribute('data-next')?1:-1)));
function swipe(el){
  let start=null;
  el.addEventListener('pointerdown',e=>{if(e.isPrimary)start=[e.clientX,e.clientY]});
  el.addEventListener('pointercancel',()=>start=null);
  el.addEventListener('pointerup',e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
    if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.3){
      ignoreTap=performance.now()+380;select(chosen+(dx<0?1:-1));
    }
  })
}
swipe(mount);swipe(full);

/* Four entries, three unique films. Use disjoint intervals of the matching
   landscape masters. Each element belongs to one cue, even on a reverse fling. */
const cues=[
  [1,2,5.45,'Hospitality sales'],
  [0,0,9.92,'Brand marketing'],
  [3,5.5,9.8,'Live events'],
  [2,0,9.92,'Get in touch']
].map(([id,start,end,title],index)=>{
  const el=$('#screen-'+id),video=el.querySelector('video'),weave=window.makeWeave(video);
  el.style.backgroundImage='url("'+video.poster+'")';
  let desired=start,failed=false,showing=false,hasFrame=false,mediaTime=-1;
  function prepare(){
    if(!video.hasAttribute('src')){video.preload='auto';video.src=video.dataset.src}
  }
  function seek(){
    if(failed||video.readyState<1||video.seeking||!Number.isFinite(video.duration))return;
    if(Math.abs(video.currentTime-desired)>.027)video.currentTime=desired;
    else if(video.readyState>=2)reveal()
  }
  function reveal(){
    if(failed||video.seeking||video.readyState<2)return;
    if(mediaTime!==video.currentTime)weave.sample();
    mediaTime=video.currentTime;
    if(!hasFrame){hasFrame=true;el.classList.add('loaded')}
  }
  video.addEventListener('loadedmetadata',seek);
  video.addEventListener('loadeddata',()=>{seek();redraw()});
  video.addEventListener('seeked',()=>{reveal();if(showing)seek();redraw()});
  video.addEventListener('error',()=>{failed=true;el.classList.remove('loaded');el.dataset.media='fallback';redraw()});
  if(video.error){failed=true;el.dataset.media='fallback'}
  return {
    index,title,el,video,prepare,
    draw(f,visible,mesh,position){
      showing=visible;
      if(!showing)return;
      desired=start+(end-start)*clamp(f);
      prepare();
      seek();weave(position,mesh,mediaTime)
    }
  }
});
function visible(el,a,transform){
  const on=a>.002;
  if(!on&&el.style.visibility==='hidden')return;
  el.style.opacity=clamp(a);el.style.visibility=on?'visible':'hidden';
  if(on&&transform)el.style.transform=transform
}
function pose(x,y,z,yaw,tilt,scale){
  return 'translate(-50%,-50%) translate3d('+x+'vw,'+y+'vh,'+z+'vw) rotateY('+yaw+'deg) rotateZ('+tilt+'deg) scale('+scale+')'
}
function applyMotion(){
  film.sync(progress,paused);
  root.classList.toggle('still',paused);
  const label=paused?'Resume motion':'Pause motion';
  motion.title=label;motion.setAttribute('aria-label',label);
  motion.setAttribute('aria-pressed',String(paused));motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
  if(paused){mouse={x:0,y:0};look={x:0,y:0};tour=null}
  immediate=true;redraw()
}
opening.addEventListener('blocked',()=>{paused=true;applyMotion()});
if(film.blocked)paused=true;
motion.onclick=()=>{paused=!paused;if(!paused)film.retry();freeze=paused?progress:null;if(paused){target=progress;scrollTo({top:target*travel()/4,behavior:'instant'})}applyMotion()};
media.addEventListener('change',()=>{freeze=null;paused=media.matches;applyMotion()});
function setChapter(i){
  if(chapter===i)return;
  chapter=i;stage.dataset.chapter=String(i);
  $('#number').textContent=pad(i+1);
  $('#announce').textContent=names[i];
  all('nav [data-go]').forEach(el=>{if(+el.dataset.go===i)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
  $('.explore-text').textContent=i===4?'Back to top':i?'Next chapter':'Scroll to explore';
  $('#explore').setAttribute('aria-label',i===4?'Back to top':'Explore '+names[i+1]);
  $('#explore .ring').style.transform=i===4?'rotate(180deg)':'none'
}

function compose(p,ms){
  const x=look.x,y=look.y,mob=portrait;
  const index=clamp(Math.floor(p),0,3),local=p-index,turn=Math.sin(Math.PI*local);
  
  setChapter(Math.min(4,Math.floor(p+.224)));
  meter.style.setProperty('--pos',p/4);
  if(!scrubbing)slider.value=Math.round(p*1000);
  slider.setAttribute('aria-valuetext',names[chapter]+' · '+(chapter+1)+' of 5');
  const aim=n=>1-smooth(.125,.263,Math.abs(p-n));
  const left=aim(2),right=aim(1),dark=aim(3);
  shade.style.setProperty('--shadeLeft',.12+left*.79);
  shade.style.setProperty('--shadeRight',.12+right*.82);
  shade.style.setProperty('--wash',.26+.15*(left+right)+.25*dark-.1*turn);
  if(world||p>0||(prime&&!paused))prepareWorld().draw(p,p<.048?0:x,p<.048?0:y,ms);
  // Pull the full-bleed film back into the architecture as the mesh crosses.
  film.sync(p,paused);
  const start=smooth(.048,.225,p),end=smooth(.07,.33,4-p);
  visible(opening,1-smooth(.168,.225,p),'perspective(125vmax) translate3d('+(-start*24)+'vw,'+(start*-2)+'vh,'+(-start*33)+'vmax) rotateY('+(38*start)+'deg) rotateZ('+(-start*2)+'deg)');
  if(p<.225)opening.style.clipPath='inset('+(start*6)+'% '+(start*9)+'%)';
  visible(ending,1-smooth(.141,.225,4-p),'scale('+(1+.175*end)+') translate('+(x*.4+end*4)+'%,'+(y*.3-end*1.2)+'%)');
  const slide=p-1,depth=smooth(.105,.305,Math.abs(slide)),side=Math.sign(slide);
  visible(photo,1-smooth(.131,.225,Math.abs(slide)),
    pose((mob?0:-23.5)+x*.38-depth*side*17,(mob?(innerHeight<=710?-27:-24.5):-.3)+y*.36-depth*side*3,side*depth*13,(mob?0:7)+x*1.6-side*depth*29,side*depth*3,1-depth*.15));
  let filmLevel=0;
  for(const cue of cues){
    // Fetch only on approach. A still photo and the mesh carry a slow connection.
    if(!paused&&p>=.031&&Math.abs(p-cue.index-.5)<.47)cue.prepare();
    const i=cue.index,u=p-i;
    const grow=smooth(.155,.385,u),leave=smooth(.635,.855,u);
    const phase=clamp((u-.204)/.59);
    let opacity=smooth(.225,.318,u)*(1-smooth(.682,.775,u));
    const dock=i===1;
    const stillDock=dock&&u>1;
    if(dock)opacity=smooth(.225,.318,u)*(1-smooth(1.13,1.225,u));
    if(opacity<.002){visible(cue.el,0);cue.draw(0,false);continue}
    const q=1-grow,r=leave,dir=i%2===0?1:-1;
    const tilt=dir*(q*2.7-r*3.2), pull=clamp((u-.31)/.38);
    const camera=1-.34*q-.15*r+.035*(pull-.5);
    let tx=(q*24-r*22)*dir,ty=q*5-r*3,tz=-q*30+r*13;
    let angle=dir*(-q*37-r*43+5-10*pull),scale=camera,roll=tilt;
    if(i===3){tx=q*-20+r*15;ty=-q*12+r*9;angle=q*44+r*38;tz=-q*25+r*10;scale=1-q*.38-r*.3}
    if(dock){
      const aside=smooth(.635,.91,u),gone=smooth(1.115,1.26,u);
      tx=q*-24+(mob?0:23)*aside+gone*20;ty=q*3+(mob?-24:-2)*aside;
      tz=-q*30-gone*20;angle=q*36+aside*(mob?0:-6)+gone*23;roll=-2*q;
      const size=mob?Math.min(.862,innerHeight*.42/Math.min(innerWidth,innerHeight*.965)):.563;
      scale=1-.37*q-(1-size)*aside;
    }
    // Move through the plane at the centre of the cut. Its whole image is
    // still available in the player. The tall master remains a portrait.
    const inside=smooth(.272,.46,u)*(1-smooth(.55,.731,u));
    if(i!==3){
      const fill=1.105*Math.max(innerWidth,innerHeight*16/9)/cue.el.offsetWidth;
      scale+=(fill-scale)*inside;
      tx*=1-inside;ty*=1-inside;angle*=1-inside;roll*=1-inside;tz*=1-inside;
      if(mob)tx+=inside*[6,-2,3,0][i]
    }else{
      scale*=1+inside*(mob?.39:.19)
    }
    visible(cue.el,opacity,pose(tx+x*.47,ty+y*.43,tz,angle+x*1.9,roll,scale));
    const frame=phase;
    const level=paused?0:Math.sin(frame*Math.PI)*(.97-.44*Math.pow(Math.sin(frame*Math.PI),18));
    cue.draw(frame,true,level*.98,.115+frame*.77);
    if(i===index&&!stillDock)filmLevel=smooth(.235,.335,u)*(1-smooth(.67,.765,u));
  }
  stage.classList.toggle('film',filmLevel>.45);stage.classList.toggle('vertical',index===3);
  if(filmLevel>.001){
    const cue=cues[index];wings.querySelector('p').textContent=cue.title;
    wings.querySelector('span').textContent=pad(index+1)+' / 04';
    wings.querySelector('small').textContent=['Kuala Lumpur','Hard Rock Cafe','Kuala Lumpur','Melisa Raihan'][index];
  }
  visible(wings,filmLevel,'translateY('+(1-filmLevel)*2.7+'vh)');
  pages.forEach((el,i)=>{
    const d=p-i,dis=Math.abs(d),s=Math.sign(d),k=smooth(.09,.258,dis);
    const alpha=i===0?1-smooth(.052,.155,dis):1-smooth(.132,.225,dis);
    let t='translate3d('+((i%2?-1:1)*s*k*-4)+'vw,'+(-s*k*5)+'vh,0) scale('+(1+k*s*.065)+')';
    if(i===3)t='perspective(110vw) translate3d('+(s*k*-18)+'vw,'+(-s*k*2)+'vh,'+(s*k*17)+'vw) rotateY('+(s*k*33)+'deg)';
    visible(el,alpha,t);
    if(el.inert!==(alpha<.5))el.inert=alpha<.5;
  });
  if(focusAfter!==null&&!tour&&Math.abs(p-focusAfter)<.016){
    const h=pages[focusAfter].querySelector('h1,h2');focusAfter=null;
    h.tabIndex=-1;h.focus({preventScroll:true});
  }
}
function update(t){
  raf=0;if(document.hidden||activeDialog())return;
  const elapsed=stamp?t-stamp:16,ms=Math.min(64,elapsed);stamp=t;
  let moving=!!tour;
  if(tour){
    const f=clamp((t-tour.t)/tour.duration);
    const s=f*f*(3-2*f);target=tour.start+(tour.end-tour.start)*s;
    scrollTo({top:travel()*target/4,behavior:'instant'});
    if(f>=1)tour=null
  }
  const desired=paused?(freeze??Math.round(target)):target;
  const k=paused||moving||scrubbing||immediate?1:1-Math.exp(-ms/68);
  progress+=(desired-progress)*k;
  if(Math.abs(progress-desired)<.00025)progress=desired;
  else moving=true;
  const follow=1-Math.exp(-ms/190);
  let drift=false;
  for(const axis of ['x','y']){
    if(Math.abs(mouse[axis]-look[axis])<.004)look[axis]=mouse[axis];
    else{drift=true;look[axis]+=(mouse[axis]-look[axis])*follow}
  }
  if(!paused)storyTime+=ms;
  const need=dirty||drift||immediate||lastDraw!==progress||focusAfter!==null;
  if(need)compose(progress,elapsed);
  if(progress<.225)film.tick(progress);
  if(need||(!paused&&t-lastThread>32)){
    silk.draw(storyTime,progress,look.x,look.y);lastThread=t
  }
  lastDraw=progress;dirty=immediate=false;
  if(!paused&&(moving||drift||progress<.39||progress>3.61))request()
}
let lastThread=0,scrubbing=false;
function navigate(i,focus=false){
  if(menu.open)menu.close();
  const end=clamp(i,0,4);focusAfter=focus?end:null;
  if(paused||Math.abs(progress-end)<.001)jump(end);
  else{tour={t:performance.now(),start:progress,end,duration:880+260*Math.abs(end-progress)};request()}
}
function jump(n){
  tour=null;freeze=null;immediate=true;target=clamp(n,0,4);scrollTo({top:travel()*target/4,behavior:'instant'});request()
}
function interrupt(){tour=null;focusAfter=null}
window.addEventListener('wheel',interrupt,{passive:true});
window.addEventListener('touchstart',interrupt,{passive:true});
window.addEventListener('scroll',()=>{if(!tour&&!activeDialog()&&!scrubbing){target=read();if(freeze!==null&&Math.abs(target-freeze)>.002)freeze=null;request()}},{passive:true});
window.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse'||activeDialog())return;
  mouse={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1};request()
},{passive:true});
document.addEventListener('pointerleave',()=>{mouse={x:0,y:0};request()});
slider.addEventListener('pointerdown',()=>{scrubbing=true;interrupt()});
slider.addEventListener('input',()=>jump(Number(slider.value)/1000));
function release(){if(!scrubbing)return;scrubbing=false;if(paused)jump(Math.round(target));else redraw()}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
all('[data-go]').forEach(link=>link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();navigate(Number(link.dataset.go),e.detail===0||link.classList.contains('skip'))
});
$('#explore').onclick=()=>navigate(chapter===4?0:chapter+1);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#cv'){if(!activeDialog())open(cv,$('[data-cv]'));return}
  if(cv.open)cv.close();
  const i=ids.indexOf(location.hash.slice(1));if(i>=0)jump(i)
});
window.addEventListener('resize',()=>{
  const old=portrait;portrait=innerWidth<=innerHeight;
  if(old!==portrait)select(chosen);
  world?.resize();silk.resize();jump(target);redraw()
});
let opener=null;
function open(dialog,trigger){
  if(activeDialog())return;
  if(raf){cancelAnimationFrame(raf);raf=0}
  film.hold();opener=trigger||document.activeElement;
  interrupt();dialog.showModal();dialog.scrollTop=0;
}
all('dialog').forEach(d=>{
  d.addEventListener('close',()=>{
    if(d===player)stopPlayer();
    if(d===cv){
      if(location.hash==='#cv')history.replaceState(null,'',location.pathname+location.search);
      $('#copyFallback').hidden=true
    }
    if(opener&&opener.isConnected&&!opener.closest('[inert]'))opener.focus({preventScroll:true});
    opener=null;stamp=0;redraw()
  });
  d.addEventListener('click',e=>{
    if(e.target===d){const a=d.getBoundingClientRect();
      if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)d.close()}
  })
});
// Stop the media in the initiating event. Native close events are queued after
// focus restoration and a seek can otherwise continue while the panel closes.
player.addEventListener('cancel',stopPlayer);
all('[data-close]').forEach(b=>b.onclick=()=>{
  const panel=b.closest('dialog');if(panel===player)stopPlayer();panel.close()
});
$('.hamburger').onclick=e=>open(menu,e.currentTarget);
all('[data-cv]').forEach(b=>b.onclick=()=>open(cv,b));


/* Drafts are per tab, held only in memory and never posted by this site. */
const brief=$('#brief'),subject=$('#subject'),message=$('#message'),copy=$('#copyMessage'),status=$('#copied');
const letters={
  event:'Hi Melisa, we’re planning [type of event] in Kuala Lumpur for [guest count] guests on [date]. Could we discuss the format and budget?',
  role:'Hi Melisa, I’m hiring a [role] at [company] in [city]. Your hospitality experience caught my eye. Would you be open to a conversation about the position?',
  partner:'Hi Melisa, I’m with [brand]. We’d like to reach [audience] in Kuala Lumpur through [idea]. Would you be interested in discussing a partnership?'
};
function draft(){
  message.value=letters[subject.value];status.textContent='';copy.disabled=!message.value.trim();
}
subject.onchange=draft;
message.oninput=()=>{letters[subject.value]=message.value;status.textContent='';copy.disabled=!message.value.trim()};
all('[data-brief]').forEach(btn=>btn.onclick=()=>{
  subject.value=btn.closest('.job')?'event':'role';draft();open(brief,btn)
});
copy.onclick=async()=>{
  const original=message.value;
  try{
    await navigator.clipboard.writeText(original);
    if(original===message.value)status.textContent='Copied. Paste it into LinkedIn when you’re ready.'
  }catch(_){
    message.focus();message.select();status.textContent='Text selected. Use Copy on your device.'
  }
};

/* A user-initiated silent triptych. The three source movies are never cropped.
   Playback is separate from the timeline, so dismissing it restores the shot. */
const timeline=$('#seek'),transport=$('#playToggle'),tabs=all('[data-seek]'),failure=$('#failed');
const reel=[1,0,2];
const movies=reel.map((id,i)=>{
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='none';
  v.setAttribute('aria-label',tabs[i].textContent.trim());$('#movies').append(v);
  v.addEventListener('ended',()=>{
    if(i!==current||!player.open)return;
    if(i<2)showFilm(i+1,0,true);
    else{finished=true;renderTime(30);playing(false)}
  });
  v.addEventListener('play',()=>{if(player.open&&i===current)playing(true);else v.pause()});
  v.addEventListener('pause',()=>{if(i===current)playing(false)});
  v.addEventListener('timeupdate',()=>{if(i===current&&!finished)renderTime(i*10+v.currentTime)});
  v.addEventListener('error',()=>{if(i===current){failure.hidden=false;playing(false)}});
  return v
});
let current=-1,finished=false,playRAF=0;
function playing(on){
  player.classList.toggle('playing',on);
  transport.setAttribute('aria-label',on?'Pause':finished?'Replay':'Play');
  transport.querySelector('use').setAttribute('href',on?'#pause':'#play');
  $('#bigPlay').setAttribute('aria-label',on?'Pause film':finished?'Replay showreel':'Play film');
  if(playRAF)cancelAnimationFrame(playRAF);
  if(on)playRAF=requestAnimationFrame(playClock)
}
function playClock(){
  if(!player.open||current<0||movies[current].paused)return;
  renderTime(current*10+movies[current].currentTime);playRAF=requestAnimationFrame(playClock)
}
function renderTime(time){
  timeline.value=time;timeline.style.setProperty('--played',clamp(time/30)*100+'%');
  $('#elapsed').textContent=clock(time);timeline.setAttribute('aria-valuetext',clock(time)+' of 00:30')
}
function showFilm(i,seconds,run){
  current=i;finished=false;failure.hidden=true;
  movies.forEach((v,j)=>{if(i!==j)v.pause();v.classList.toggle('active',i===j);
    if(i===j)tabs[j].setAttribute('aria-current','true');else tabs[j].removeAttribute('aria-current')});
  const v=movies[i];
  if(!v.hasAttribute('src')||v.error){
    const src=$('#clip-'+reel[i]);v.poster=i===0?'assets/eye.webp':src.poster;v.src=src.dataset.src;v.preload='auto';v.load()
  }
  v.currentTime=clamp(seconds,0,9.996);renderTime(i*10+seconds);
  if(run)v.play().catch(e=>{if(current===i&&e.name!=='AbortError'){playing(false);if(v.error)failure.hidden=false}});
  else{v.pause();playing(false)}
}
function toggle(){
  if(current<0||finished){showFilm(0,0,true);return}
  const v=movies[current];if(v.paused)v.play().catch(()=>playing(false));else v.pause()
}
function stopPlayer(){
  current=-1;movies.forEach(v=>v.pause());finished=false;playing(false);
  player.classList.remove('wide');$('#enlarge').setAttribute('aria-label','Expand film')
}
function seekTo(time){
  const t=clamp(time,0,30),i=Math.min(2,Math.floor(t/10)),run=current>=0&&!movies[current].paused;
  showFilm(i,t-10*i,run&&t<30);
  if(t>=30){finished=true;playing(false);renderTime(30)}
}
all('[data-film]').forEach(b=>b.onclick=()=>{open(player,b);showFilm(+b.dataset.film,0,true)});
tabs.forEach((b,i)=>b.onclick=()=>showFilm(i,0,true));
$('#failed button').onclick=()=>showFilm((current+1)%3,0,true);
$('#bigPlay').onclick=transport.onclick=toggle;
$('#enlarge').onclick=e=>{const wide=player.classList.toggle('wide');e.currentTarget.setAttribute('aria-label',wide?'Fit film':'Expand film')};
timeline.addEventListener('input',()=>seekTo(Number(timeline.value)));
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
  const key=e.key,lr=key==='ArrowLeft'?-1:key==='ArrowRight'?1:0;
  if(player.open){
    if(lr){e.preventDefault();seekTo(+timeline.value+lr*2)}
    if(key===' '&&!e.target.matches('button,a')){e.preventDefault();toggle()}return
  }
  if(viewer.open){if(lr){e.preventDefault();select(chosen+lr)}return}
  if(activeDialog())return;
  if(lr&&chapter===3&&Math.abs(progress-3)<.16&&e.target!==slider){
    const focus=mount.contains(document.activeElement);
    e.preventDefault();select(chosen+lr);if(focus)prints[chosen].focus({preventScroll:true});return
  }
  if(key==='Tab'&&tour){const end=tour.end;focusAfter=null;jump(end)}
  const dir=key==='ArrowDown'||key==='PageDown'?1:key==='ArrowUp'||key==='PageUp'?-1:lr;
  if(!dir&&key!=='Home'&&key!=='End')return;
  e.preventDefault();const dest=tour?tour.end:(dir>0?Math.floor(progress+.2):Math.ceil(progress-.2));
  navigate(key==='Home'?0:key==='End'?4:dest+dir,e.target!==slider)
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    film.hold();if(raf)cancelAnimationFrame(raf);raf=0;
    if(player.open&&current>=0)movies[current].pause()
  }else{stamp=0;redraw()}
});
window.addEventListener('pagehide',e=>{if(!e.persisted)world?.destroy()});
window.addEventListener('pageshow',()=>{target=read();redraw()});
const share=$('#shareCV');
let messageReset;
share.onclick=async()=>{
  const link=$('#copyAddress').value;
  try{
    if(navigator.share){await navigator.share({url:link,title:document.title});return}
    if(!navigator.clipboard)throw Error('Manual copy');
    await navigator.clipboard.writeText(link);
    share.textContent='Copied';clearTimeout(messageReset);
    messageReset=setTimeout(()=>share.textContent='Share CV',2200)
  }catch(e){
    if(e.name==='AbortError')return;
    $('#copyFallback').hidden=false;$('#copyAddress').focus();$('#copyAddress').select()
  }
};
const hash=ids.indexOf(location.hash.slice(1));
if(hash>=0)jump(hash);
applyMotion();
if(location.hash==='#cv')requestAnimationFrame(()=>open(cv,$('[data-cv]')))
})();
