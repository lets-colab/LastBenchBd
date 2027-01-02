/* The colonnade. Native WebGL 2. Camera units are metres, +z points down the passage. */
'use strict';
window.Passage = function(canvas, redraw) {
  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 side;
  layout(location=3) in float material;
  out vec3 vP;
  out vec3 vN;
  out vec2 vSide;
  flat out int kind;
  uniform vec3 eye;
  uniform vec3 angles;
  uniform float aspect;
  mat2 rotate2(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
  void main(){
    vP=position; vN=normal; vSide=side; kind=int(material+.1);
    vec3 p=position-eye;
    p.xz=rotate2(angles.x)*p.xz;
    p.yz=rotate2(angles.y)*p.yz;
    p.xy=rotate2(angles.z)*p.xy;
    float f=mix(1.28,1.79,smoothstep(.47,1.8,aspect));
    gl_Position=vec4(p.x*f/aspect,p.y*f,1.0018*p.z-.18,p.z);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 vP;
  in vec3 vN;
  in vec2 vSide;
  flat in int kind;
  out vec4 frag;
  uniform vec3 eye;
  uniform float scan;
  uniform float evening;
  uniform float wire;
  uniform sampler2D grit;
  float noise(vec2 uv){return texture(grit,uv).r-.5;}
  float distR(float x,float period){return abs(mod(x+period*.5,period)-period*.5);}
  float edge(float n,float w){return 1.-smoothstep(0.,w,n);}
  float stroke(float v,float amount){
    float f=max(fwidth(v),.0001);
    return (1.-smoothstep(.0,amount*f,abs(fract(v+.5)-.5)))*(1.-smoothstep(.15,.44,f));
  }
  void main(){
    vec3 n=normalize(vN),p=vP;
    vec3 ray=p-eye;
    float d=length(ray);
    vec2 uv=abs(n.y)>.5?p.xz:abs(n.x)>.5?p.zy:p.xy;
    float fleck=noise(uv*.41)*.16+noise(uv*.075)*.08+noise(uv*.012)*.065;
    // Sun travels through the open west arcade and the roof slots.
    vec3 sun=normalize(vec3(-.77,1.,.51));
    vec3 top=p+sun*max(0.,(5.32-p.y)/sun.y);
    vec3 side=p+sun*max(0.,(-3.15-p.x)/sun.x);
    float soft=.027+.015*max(0.,5.15-p.y);
    float bTop=smoothstep(.37-soft,.37+soft,distR(top.z-3.,4.25));
    float bSide=smoothstep(.39-soft,.39+soft,distR(side.z-3.,4.25));
    float shade=mix(bTop,bSide,smoothstep(3.02,3.41,-top.x));
    shade*=1.-smoothstep(2.79,3.06,abs(top.x))*(1.-smoothstep(3.38,3.63,-top.x));
    if(p.y>=5.45)shade=1.;
    if(p.x< -3.45)shade=1.;
    float occlusion=1.-.29*exp(-max(p.y,.0)*2.9)*(1.-abs(n.y));
    float post=length(vec2(max(.0,abs(abs(p.x)-3.1)-.37),max(.0,distR(p.z-3.,4.25)-.37)));
    if(kind==1)occlusion*=.68+.32*smoothstep(.0,1.,post);
    float sunlit=shade*max(.0,dot(sun,n));
    vec3 base=vec3(.72,.407,.318);
    if(kind==1){
      vec2 tiling=uv*vec2(.84,1.48);tiling.x+=floor(tiling.y)*.5;
      float tileHash=fract(sin(dot(floor(tiling),vec2(33.74,74.35)))*7139.);
      float seam=max(stroke(tiling.x,1.14),stroke(tiling.y,1.14));
      base=mix(vec3(.646,.47,.36),vec3(.78,.588,.47),tileHash)*(1.-seam*.155);
      fleck*=.74;
    }
    if(kind==2)base=vec3(.62,.29,.217);
    if(kind==3)base=vec3(.765,.45,.36);
    if(kind==4)base=vec3(.475,.24,.171);
    if(kind==5)base=vec3(.92,.736,.455);
    vec3 lit=base*(vec3(.671,.606,.602)+n.y*.104-n.x*.073+n.z*.048+fleck);
    lit+=vec3(1.,.853,.655)*sunlit*(.413+fleck*.83);
    lit+=max(n.y,.0)*.028+vec3(.1,.023,.008)*smoothstep(0.,4.,5.-p.y);
    float rim=min(min(vSide.x,1.-vSide.x),min(vSide.y,1.-vSide.y));
    float border=edge(rim,max(fwidth(rim)*1.12,.0002));
    if(kind!=1)lit+=border*vec3(.08,.055,.04);
    lit*=occlusion;
    float glint=pow(max(0.,dot(reflect(normalize(ray),n),sun)),44.);
    lit+=vec3(1.,.9,.7)*glint*shade*.24;
    vec3 fog=vec3(1.,.798,.654);
    lit=mix(lit,fog,1.-exp(-.00173*d*d));
    float stencil=smoothstep(.48,.01,abs((p.z-eye.z)*.054+p.x*.085+p.y*.062-scan));
    vec2 grid=uv*2.;
    float gridline=max(stroke(grid.x,.9),stroke(grid.y,.9));
    float diag=stroke((grid.x+grid.y)*.5,.68);
    float line=max(border,gridline*.59+diag*.29);
    float blue=wire*stencil;
    lit=mix(lit,vec3(.111,.089,.085)+line*vec3(.85,.79,.62),blue*.87);
    lit+=.085*line*wire;
    float backlight=pow(max(0.,dot(normalize(ray),normalize(vec3(-.4,.05,1.)))),8.);
    vec3 night=lit*vec3(.53,.445,.555)+vec3(.033,.011,.014)+vec3(.32,.129,.049)*backlight;
    if(kind==1)night+=vec3(.27,.102,.038)*max(0.,1.-abs(p.x+.6)*.37)*abs(n.y)*exp(-.12*d);
    if(kind==5)night+=vec3(.58,.324,.129);
    night+=line*vec3(.406,.205,.145)*(.18+.58*wire);
    frag=vec4(mix(lit,night,evening),1.);
  }`.replace("smoothstep(.48,.01,abs((p.z-eye.z)*.054+p.x*.085+p.y*.062-scan))","(1.-smoothstep(.01,.48,abs((p.z-eye.z)*.054+p.x*.085+p.y*.062-scan)))");

  function corridor(){
    const data=[];
    function wall(x,y,z,w,h,d,t){
      const points=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
      const faces=[[0,1,2,3,0,0,-1],[4,5,6,7,0,0,1],[0,4,7,3,-1,0,0],[1,5,6,2,1,0,0],[0,1,5,4,0,-1,0],[3,2,6,7,0,1,0]];
      const corners=[[0,0],[1,0],[1,1],[0,1]];
      for(const f of faces)for(let i of [0,1,2,0,2,3]){
        const q=points[f[i]];
        data.push(x+w*q[0],y+h*q[1],z+d*q[2],f[4],f[5],f[6],...corners[i],t)
      }
    }
    wall(-13,-.3,-8,26,.3,110,1);
    for(let s of [-1,1]){
      wall(s*7-.4,0,-4,.8,7.9,98,2);
      wall(s*3.1-.38,4.81,-4,.76,.75,98,3);
      wall(s*6.3-.11,0,-4,.22,.38,98,4);
      wall(s*2.1-.012,.003,-4,.024,.004,96,5);
    }
    for(let k=-1;k<21;k++){
      const z=3+k*4.25;
      for(const sign of [-1,1]){
        const x=sign*3.10;
        wall(x-.37,0,z-.37,.74,5.52,.74,k%3===0?3:0);
        wall(x-.38,0,z-.38,.76,.08,.76,4);
        wall(sign*5.93-.36,0,z+.94,.72,7,.72,0);
        wall(sign*5.17-.35,0,z+.8,.7,.17,3.53,3)
      }
      wall(-6.8,4.81,z-.38,13.6,.75,.76,3);
      wall(-6.8,5.5,z-.3,13.6,.11,.6,0)
    }
    wall(-6,0,90,12,9,.4,3);
    return new Float32Array(data);
  }
  const geometry=corridor(), texels=new Uint8Array(256*256);
  let seed=375;
  for(let i=0;i<texels.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;texels[i]=seed>>>24}
  let gl, gpu, lost=false,disconnected=false,hasDrawn=false,resize=true,quality=1;
  let last=-1,px=-1,py=-1,slow=0;
  const fallback=state=>{canvas.classList.remove('ready');canvas.dataset.state=state;hasDrawn=false};
  function dispose(){
    if(gpu&&gl&&!gl.isContextLost()){
      gl.deleteBuffer(gpu.buffer);gl.deleteTexture(gpu.tex);gl.deleteVertexArray(gpu.vao);gl.deleteProgram(gpu.program)
    }
    gpu=null
  }
  function init(){
    try{
      if(disconnected)return;
      gl=canvas.getContext('webgl2',{alpha:false,powerPreference:'low-power',antialias:false,preserveDrawingBuffer:false});
      if(!gl||gl.isContextLost()){fallback('unavailable');return}
      const program=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);gl.deleteShader(shader)
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      const buffer=gl.createBuffer(),vao=gl.createVertexArray(),tex=gl.createTexture();
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.STATIC_DRAW);
      [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,size,offset])=>{
        gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset);gl.enableVertexAttribArray(i)
      });
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,texels);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(.95,.818,.721,1);
      gpu={program,buffer,tex,vao};
      for(const u of ['eye','angles','aspect','scan','wire','evening']) gpu[u]=gl.getUniformLocation(program,u);
      gl.uniform1i(gl.getUniformLocation(program,'grit'),0);
      if(gl.getError()!==gl.NO_ERROR) throw Error('Surface initialization failed');
      lost=false;hasDrawn=false;resize=true;last=-1;canvas.dataset.state='primed';
      redraw();
    }catch(err){dispose();fallback('failed');console.warn('Static colonnade selected.',err.message)}
  }
  function onLoss(e){
    e.preventDefault();lost=true;gpu=null;fallback('lost');redraw()
  }
  function onRestore(){if(disconnected)return;init()}
  canvas.addEventListener('webglcontextlost',onLoss);
  canvas.addEventListener('webglcontextrestored',onRestore);
  function draw(p,x,y,ms){
    if(lost||disconnected||!gpu||gl.isContextLost())return;
    if(hasDrawn&&!resize&&Math.abs(p-last)<.00005&&Math.abs(x-px)<.003&&Math.abs(y-py)<.003)return;
    if(!hasDrawn||ms>=230)slow=0;
    else if(ms>40)slow++;else if(ms<24)slow=Math.max(0,slow-1);
    if(slow>8&&quality>.72){quality*=.82;slow=0;resize=true}
    if(resize){
      const ratio=Math.min(devicePixelRatio,1.55,Math.sqrt(1800000/Math.max(1,innerWidth*innerHeight)))*quality;
      canvas.width=Math.max(1,Math.round(innerWidth*ratio));canvas.height=Math.max(1,Math.round(innerHeight*ratio));
      gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(gpu.aspect,canvas.width/canvas.height);
      resize=false;
    }
    const t=p%1,turn=Math.sin(Math.PI*p),drift=Math.cos(Math.PI*p),z=1.45+p*8.5;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(gpu.eye,.93*drift+.14*x,1.64+.22*turn+.084*y,z);
    gl.uniform3f(gpu.angles,.12*drift+.045*turn+.032*x,-.097-.047*turn+.015*y,.026*turn+.004*x);
    gl.uniform1f(gpu.evening,Math.min(1,Math.max(0,(p-1.45)*.707)));
    gl.uniform1f(gpu.scan,t*1.76-.14);gl.uniform1f(gpu.wire,Math.pow(Math.abs(turn),1.4));
    gl.drawArrays(gl.TRIANGLES,0,geometry.length/9);
    if(!hasDrawn){
      if(gl.isContextLost())return;
      if(gl.getError()!==gl.NO_ERROR){dispose();fallback('failed');return}
      canvas.classList.add('ready');canvas.dataset.state='rendered';hasDrawn=true
    }
    last=p;px=x;py=y
  }
  init();
  return {draw,resize:()=>{resize=true},destroy(){disconnected=true;canvas.removeEventListener('webglcontextlost',onLoss);canvas.removeEventListener('webglcontextrestored',onRestore);dispose()}};
};

