import * as T from './vendor/three.module.min.js';
import {makeCity,landmarks} from './world.js';
import {canvasCity} from './canvas-city.js';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const spread=(a,b)=> Math.hypot(a.x-b.x,a.y-b.y);
export function launch(canvas,pins,compass){
  const scene=new T.Scene();
  scene.background=new T.Color(0x628c7f);
  scene.fog=new T.FogExp2(0x779889,.00072);
  const dense=!matchMedia('(pointer: coarse)').matches;
  const hardware=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'default'});
  const renderer=hardware?new T.WebGLRenderer({canvas,context:hardware}):canvasCity(canvas,dense);
  canvas.dataset.renderer=hardware?'webgl2':'canvas';
  if(hardware){
    renderer.setClearColor(0x628c7f);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.09;
    const light=new T.HemisphereLight(0xfff0d8,0x819a89,1.62);
    scene.add(light);
    const sun=new T.DirectionalLight(0xffdeb2,2.85);
    sun.position.set(-285,405,165);scene.add(sun);
    const fill=new T.DirectionalLight(0xb4e0e5,.68);
    fill.position.set(230,140,-360);scene.add(fill);
    makeCity(scene,dense);
    // The sunlight shadow map is baked once per WebGL context.
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.shadowMap.autoUpdate=false;
    sun.castShadow=true;
    sun.shadow.mapSize.setScalar(dense?2048:1024);
    Object.assign(sun.shadow.camera,{left:-430,right:430,top:440,bottom:-440,near:20,far:960});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias=-.00032;
    sun.shadow.normalBias=.38;
    renderer.shadowMap.needsUpdate=true;
  }
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,1900);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const start=()=>({x:-43,z:34,yaw:.73,pitch:.73,span:canvas.clientWidth<740?300:375});
  let current=start(), goal={...current}, frame=0, width=0,height=0;
  const vector=new T.Vector3();
  const pointers=new Map();
  const worldMin=48,worldMax=680;
  function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
  function viewBounds(){
    const rect=canvas.getBoundingClientRect();
    width=Math.round(rect.width);height=Math.round(rect.height);
    if(width<1||height<1)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,dense?1.65:1.36));
    renderer.setSize(width,height,false);
    schedule();
  }
  function draw(){
    frame=0;
    if(!width||!height)return;
    let ongoing=false;
    for(const key of ['x','z','yaw','pitch','span']){
      const delta=goal[key]-current[key];
      if(reduced.matches||Math.abs(delta)<.005)current[key]=goal[key];
      else {current[key]+=delta*.20;ongoing=true;}
    }
    const ratio=width/height, v=current.span/2;
    camera.left=-v*ratio;camera.right=v*ratio;camera.top=v;camera.bottom=-v;
    camera.updateProjectionMatrix();
    const arm=690, h=Math.cos(current.pitch)*arm;
    camera.position.set(current.x+Math.sin(current.yaw)*h,Math.sin(current.pitch)*arm+1,current.z+Math.cos(current.yaw)*h);
    camera.lookAt(current.x,1,current.z);
    renderer.render(scene,camera);
    // The pins remain native controls and follow their world coordinates.
    const margin=width<740?42:69;
    const safeTop=width<740?151:164;
    const safeBottom=height-(width<740?122:110);
    landmarks.forEach((point,i)=>{
      vector.set(point.x,point.y,point.z).project(camera);
      const x=(vector.x+1)*width/2,y=(1-vector.y)*height/2;
      const visible=x>margin&&x<width-margin&&y>safeTop&&y<safeBottom&&vector.z>=-1&&vector.z<=1;
      pins[i].hidden=!visible;
      if(visible){
        pins[i].style.left=x.toFixed(1)+'px';pins[i].style.top=y.toFixed(1)+'px';
      }
    });
    compass.style.setProperty('--bearing',(-current.yaw*180/Math.PI).toFixed(1)+'deg');
    if(ongoing)schedule();
  }
  function rotate(dx,dy){
    goal.yaw-=dx*.008;
    goal.pitch=clamp(goal.pitch+dy*.005,.40,1.32);
  }
  function pan(dx,dy){
    const scale=goal.span/Math.max(1,height), cos=Math.cos(goal.yaw),sin=Math.sin(goal.yaw);
    const across=dx*scale,depth=dy*scale/Math.max(.40,Math.sin(goal.pitch));
    goal.x=clamp(goal.x-across*cos-depth*sin,-300,320);
    goal.z=clamp(goal.z+across*sin-depth*cos,-195,220);
  }
  function zoom(ratio){goal.span=clamp(goal.span*ratio,worldMin,worldMax);}
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button>2)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button>0||e.shiftKey});
  });
  canvas.addEventListener('pointermove',e=>{
    const prior=pointers.get(e.pointerId);if(!prior)return;
    const next={x:e.clientX,y:e.clientY,pan:prior.pan};
    const other=[...pointers].find(([key])=>key!==e.pointerId)?.[1];
    if(other){
      const before=midpoint(prior,other), after=midpoint(next,other);
      const d0=spread(prior,other),d1=spread(next,other);
      if(d0>8&&d1>8)zoom(d0/d1);
      pan(after.x-before.x,after.y-before.y);
    } else if(prior.pan||e.shiftKey)pan(next.x-prior.x,next.y-prior.y);
    else rotate(next.x-prior.x,next.y-prior.y);
    pointers.set(e.pointerId,next);
    schedule();
  });
  const release=e=>pointers.delete(e.pointerId);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?height:1);
    zoom(Math.exp(clamp(delta,-250,250)*.0023));schedule();
  },{passive:false});
  canvas.addEventListener('keydown',e=>{
    const directions={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]};
    const direction=directions[e.key];
    if(direction)(e.shiftKey?pan:rotate)(...direction);
    else if(e.key==='+'||e.key==='=')zoom(.82);
    else if(e.key==='-')zoom(1.22);
    else if(e.key==='Home')goal=start();
    else return;
    e.preventDefault();schedule();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(frame)cancelAnimationFrame(frame);frame=0;});
  canvas.addEventListener('webglcontextrestored',()=>{if(hardware)renderer.shadowMap.needsUpdate=true;schedule();});
  new ResizeObserver(viewBounds).observe(canvas);
  viewBounds();
  return {
    home(){goal=start();schedule();},
    focus(i){
      const item=landmarks[i];
      goal={...goal,x:item.x+15,z:item.z+18,pitch:.77,span:width<740?149:181};
      schedule();
    }
  };
}
