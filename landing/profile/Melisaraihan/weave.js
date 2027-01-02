/* Film seam. Read luminance from the actual decoded frame. Project a relief mesh
   in a narrow moving band and trace high-contrast edges as the camera crosses it. */
'use strict';
window.makeWeave=function(video){
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
  const map=document.createElement('canvas'),g=map.getContext('2d',{willReadFrequently:true});
  video.after(c);c.className='lace';let lastTime=-2,previous=-1,unreadable=false;const portrait=video.id==='clip-2';
  c.width=portrait?540:960;c.height=portrait?960:540;
  map.width=portrait?90:160;map.height=portrait?160:90;
  const w=map.width,h=map.height;
  const luma=new Float32Array(w*h);
  // Cache each decoded frame before a fresh seek can invalidate readyState.
  function sample(){
    if(!unreadable&&video.readyState>=2){
      try{
        g.drawImage(video,0,0,w,h);
        const a=g.getImageData(0,0,w,h).data;
        for(let i=0;i<luma.length;i++)luma[i]=(a[i*4]*.27+a[i*4+1]*.66+a[i*4+2]*.07)/255;
        c.dataset.source='decoded';
      }catch(_){unreadable=true;c.dataset.source='procedural'}
    }
  }
  function draw(phase,level,mediaTime){
    if(level<.015){c.style.opacity='0';previous=-1;return}
    c.style.opacity=level;
    if(Math.abs(phase-previous)<.0015&&mediaTime===lastTime)return;lastTime=mediaTime;
    previous=phase;ctx.clearRect(0,0,c.width,c.height);
    const pos=phase*1.65-.32;
    ctx.save();ctx.scale(6,6);
    let lines=[],points=[];
    for(let y=-2;y<h+4;y+=3){
      let row=[];
      for(let x=-2;x<w+4;x+=3){
        const i=Math.min(h-2,Math.max(1,y))*w+Math.min(w-2,Math.max(1,x));
        const l=luma[i],slope=Math.abs(luma[i-1]-luma[i+1])+Math.abs(luma[i-w]-luma[i+w]);
        const z=(l-.42)*5.2,dist=x/w+.145*(y/h-.5)-pos;
        const strength=Math.max(.0,1-Math.abs(dist)*3.1);
        const k=1+z*.009*strength;
        const px=(x-w*.5)*k+w*.5,py=(y-h*.5)*k+h*.5-z*strength;
        if(strength>.32&&slope>.23)points.push([px,py,strength]);
        row.push([px,py,strength,l,slope]);
      }lines.push(row);
    }
    for(let j=1;j<lines.length;j++)for(let i=1;i<lines[j].length;i++){
      const a=lines[j][i],b=lines[j][i-1],d=lines[j-1][i],e=lines[j-1][i-1];
      if(a[2]<.02)continue;
      ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(d[0],d[1]);
      ctx.moveTo(a[0],a[1]);ctx.lineTo(e[0],e[1]);
      ctx.strokeStyle='rgba(255,228,193,'+Math.min(.88,a[2]*(.38+a[4]))+')';ctx.lineWidth=.105+a[4]*.13;ctx.stroke();
    }
    for(const [x,y,o]of points){ctx.fillStyle='rgba(255,255,229,'+o+')';ctx.fillRect(x-.19,y-.19,.38,.38)}
    ctx.restore();
  }
  draw.sample=sample;
  return draw;
};

/* A foreground filament and a second branch disappearing behind the subject.
   Animated only on the visible stage. Never writes over the source media. */
window.Filament=function(c){
  const ctx=c.getContext('2d',{willReadFrequently:true});
  let w,h,dpr;
  function resize(){
    w=c.clientWidth;h=c.clientHeight;dpr=Math.min(devicePixelRatio,1.65);
    c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
  }
  resize();
  function draw(time,p,x,y){
    ctx.clearRect(0,0,w,h);
    const mobile=w<=h,first=p<.37,last=p>3.64;
    const alpha=first?Math.min(1,p/.19)*Math.max(0,1-p/.37):last?Math.max(0,1-(4-p)/.36):.42*Math.min(1,(p-.37)/.18,(3.64-p)/.18);
    if(alpha<=0)return;
    const t=time*.00047;
    const drift=Math.sin(t)*.018;
    function at(u,s,branch){
      const curve=Math.sin(Math.PI*u),sin=Math.sin;
      let X=u,Y;
      if(branch===0){
        X=u*(mobile?.7:.624);
        Y=.885-.445*u+.1*sin(u*4.55)-.052*sin(7.4*u)+s*.096*sin(u*6.6+t*.25+1.8)+.048*sin(10*u+t)*curve;
        if(mobile){X=u*(last?.27:.49);Y=.61+.082*sin(u*4+t*.41)-u*.13+s*.031*sin(u*8+t*.34)}
      }else{
        X=(mobile?.625:.716)+u*(mobile?.45:.206)+.042*sin(3.17*u)*s;
        Y=.463+.112*s+.071*sin(u*4-1.75+t*.36)*s-.082*sin(u*3.52)+.026*sin(u*5.95+t*.56)+drift;
        if(mobile){X=.76+u*.34;Y+=.055}
      }
      if(!first&&!last){const r=branch?1:-1;const angle=u*2.7+1.86*p+r*.92;const radius=.5+.061*s*sin(4*u+2*p);X=.5+r*radius*Math.cos(angle);Y=.528+radius*.67*Math.sin(angle)+.051*s*Math.cos(6*u+2*p)+.043*Math.cos(p*9+u*2)}
      const z=curve*sin(t*.5+s*1.8+u*4.1);
      const a=(1+.03*z);
      return [((X-.5)*a+.5)*w+x*(z*7+4),((Y-.5)*a+.5)*h+y*6+z*3];
    }
    ctx.save();ctx.globalCompositeOperation='source-over';
    for(let branch=0;branch<2;branch++){
      const [start]=at(0,0,branch),[end]=at(1,0,branch);
      const grad=ctx.createLinearGradient(start,0,end,0);
      grad.addColorStop(0,'rgba(254,189,122,0)');grad.addColorStop(.23,'rgba(254,175,106,.32)');
      grad.addColorStop(.76,'rgba(255,201,142,.86)');grad.addColorStop(.99,'rgba(255,217,159,0)');
      ctx.strokeStyle=grad;
      for(let i=0;i<=38;i++){
        const s=i/19-1;
        ctx.lineWidth=i%19===0?1.08:.62;ctx.globalAlpha=alpha*(i%19===0?.72:.25);
        ctx.beginPath();
        for(let j=0;j<=92;j++){const u=j/92;const a=at(u,s,branch);ctx.lineTo(...a)}
        ctx.stroke()
      }
      let dots=branch?[.21,.64,.84]:[.28,.48,.63,.78,.89];
      dots.forEach((u,i)=>{
        const k=i%3-1,[a,b]=at(u+.035*Math.sin(t+i*13),k,branch);
        ctx.globalAlpha=alpha*(.62+.28*Math.sin(t*3+i));
        const r=mobile?8:13;
        const halo=ctx.createRadialGradient(a,b,0,a,b,r);
        halo.addColorStop(0,'#fff3d3');halo.addColorStop(.15,'#ffba6dcc');halo.addColorStop(.5,'#fd813934');halo.addColorStop(1,'#ff672100');ctx.fillStyle=halo;
        ctx.fillRect(a-r,b-r,r*2,r*2);ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.arc(a,b,mobile?1.2:1.75,0,Math.PI*2);ctx.fill()
      });
    }
    ctx.restore()
  }
  return {draw,resize}
};

