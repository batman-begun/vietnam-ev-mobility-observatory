import {Matrix4,Color} from './vendor/three.module.min.js';
import {makeCity} from './world.js';

// Retain the same world coordinates and camera on devices without WebGL2.
export function canvasCity(canvas,dense){
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas 2D context unavailable');
  const matrix=new Matrix4(), color=new Color();
  const shapeList=[];
  const floorList=[];
  const paintColors=new Map();
  const batch=makeCity(null,dense);
  for(const [key,items] of batch){
    const kind=key.split(':')[0];
    for(const [x,y,z,w,h,d,raw,angle] of items){
      const rgb=typeof raw==='number'?raw:raw.getHex();
      const mesh={kind,x,y,z,w,h,d,rgb,cos:Math.cos(angle),sin:Math.sin(angle)};
      (w>95||d>95?floorList:shapeList).push(mesh);
    }
  }
  const planarCanvas=document.createElement('canvas');planarCanvas.width=planarCanvas.height=148;
  const tex=planarCanvas.getContext('2d');
  tex.fillStyle='#578a87';tex.fillRect(0,0,148,148);
  for(let i=0;i<187;i++){
    const x=(i*61.797)%148,y=(i*43.513)%148;
    tex.strokeStyle=i%3?'#93b3a82c':'#305e6b30';
    tex.beginPath();tex.moveTo(x,y);tex.lineTo(x+3+i%12,y-.4+i%3*.42);tex.stroke();
  }
  let width=0,height=0,pixelRatio=1;
  const water=ctx.createPattern(planarCanvas,'repeat');
  const localCorners=[[-1,-1],[1,-1],[1,1],[-1,1]];

  function paint(rgb,factor){
    const key=rgb*16+Math.round(factor*10);
    if(!paintColors.has(key))paintColors.set(key,'#'+color.setHex(rgb).multiplyScalar(factor).getHexString());
    return paintColors.get(key);
  }
  function polygon(points,ink){
    const [first,...rest]=points;
    ctx.beginPath();ctx.moveTo(first[0],first[1]);
    for(const point of rest)ctx.lineTo(point[0],point[1]);
    ctx.closePath();ctx.fillStyle=ink;ctx.fill();
  }
  function project(m,x,y,z){
    return [(m[0]*x+m[4]*y+m[8]*z+m[12])*width/2+width/2,
      height/2-(m[1]*x+m[5]*y+m[9]*z+m[13])*height/2];
  }
  function visible(items,m,span){
    const projectedScale=height/span;
    return items.filter(item=>{
      const radius=Math.max(item.w,item.h,item.d)*projectedScale;
      if(radius<1.35)return false;
      const p=project(m,item.x,item.y,item.z);
      return p[0]>-radius&&p[0]<width+radius&&p[1]>-radius&&p[1]<height+radius;
    });
  }
  function drawShape(item,camera,m) {
    const {kind,x,y,z,w,h,d,rgb,cos,sin}=item;
    const center=project(m,x,y,z);
    if(kind==='tree'){
      const rx=w*height/(camera.top-camera.bottom),ry=h*height/(camera.top-camera.bottom)*.84;
      const [cx,cy]=center;
      const crown=[[cx-rx,cy],[cx-.7*rx,cy-.72*ry],[cx,cy-ry],[cx+.76*rx,cy-.51*ry],[cx+rx,cy+.19*ry],[cx+.58*rx,cy+.72*ry],[cx-.35*rx,cy+.86*ry]];
      polygon(crown,paint(rgb,.88));
      polygon([crown[0],crown[1],crown[2],[cx+.22*rx,cy-.08*ry]],paint(rgb,1.20));
      polygon([crown[2],crown[3],crown[4],[cx+.22*rx,cy-.08*ry]],paint(rgb,1.02));
      return;
    }
    const corners=kind==='round'?Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]):localCorners;
    const outline=corners.map(([a,b])=>[x+a*w*cos/2+b*d*sin/2,z-a*w*sin/2+b*d*cos/2]);
    const roofY=kind==='roof'?y-h/2:y+h/2;
    const low=outline.map(([a,b])=>project(m,a,y-h/2,b));
    const high=outline.map(([a,b])=>project(m,a,roofY,b));
    const cap=kind==='roof'?project(m,x,y+h/2,z):null;
    for(let i=0;i<outline.length;i++){
      const next=(i+1)%outline.length;
      const a=low[i],b=low[next];
      const direction=(b[0]-a[0])*(high[i][1]-a[1]);
      if(kind==='roof'){
        const sign=(b[0]-a[0])*(cap[1]-a[1])-(b[1]-a[1])*(cap[0]-a[0]);
        if(sign>0)polygon([a,b,cap],paint(rgb,i%2?1.14:.83));
      }else if(direction>0)polygon([a,b,high[next],high[i]],paint(rgb,i%4===3?.69:i%2?.82:.91));
    }
    if(kind!=='roof')polygon(high,paint(rgb,1.11));
  }
  function depth(m,o){return m[2]*o.x+m[6]*o.y+m[10]*o.z;}
  return {
    setPixelRatio(ratio){pixelRatio=Math.min(ratio,1.3);},
    setSize(w,h){width=w;height=h;canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);},
    render(_,camera){
      camera.updateMatrixWorld();
      const span=camera.top-camera.bottom;
      const m=matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      ctx.fillStyle=water;ctx.fillRect(0,0,width,height);
      visible(floorList,m,span).sort((a,b)=>a.y-b.y).forEach(item=>drawShape(item,camera,m));
      const list=visible(shapeList,m,span);
      list.sort((a,b)=>depth(m,b)-depth(m,a));
      for(const item of list)drawShape(item,camera,m);
    }
  };
}
