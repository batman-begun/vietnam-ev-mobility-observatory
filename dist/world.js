import * as T from './vendor/three.module.min.js';

export const landmarks = [
  {id:'market', x:-130, z:-98, y:44, symbol:'⌂', color:'#ffe2a0'},
  {id:'vehicles', x:-56, z:20, y:28, symbol:'ϟ', color:'#b8eea6'},
  {id:'forecast', x:138, z:-26, y:49, symbol:'⌁', color:'#aee9f9'},
  {id:'economics', x:-197, z:85, y:36, symbol:'₫', color:'#ffc9ac'},
  {id:'sources', x:124, z:119, y:34, symbol:'≡', color:'#d9c9ff'}
];

const palettes = {
  walls:[0xe3cfad,0xc69b76,0xd9d1be,0xcdad94,0xa0a995,0xc3b99c,0xac856d,0xe5dbc0],
  roofs:[0xac6650,0x9d6858,0x778987,0x9f9d86,0x6f7772,0x5c7373,0xbb8769],
  dark:[0x354b49,0x4d6562,0x607d72,0x809693,0x93a79e],
  tree:[0x456f47,0x5f8250,0x5a855e,0x739656,0x376746,0x8ca461],
  vehicles:[0xe9ded0,0x4c706e,0x8daca4,0xbd6a54,0xe6ba71,0xe0e7d5,0x456c82]
};
const left = [-257,-190,-123,-56], right = [109,176,243,310], rows=[-180,-113,-46,21,88,155,222];
const shore = new T.Color(0xbfb69b);

function prng(seed) {
  return () => {seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296;};
}

export function makeCity(scene, dense) {
  const rand=prng(20261204);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const batch=new Map();
  const geometries={
    box:new T.BoxGeometry(1,1,1),
    tree:new T.IcosahedronGeometry(1,1),
    round:new T.CylinderGeometry(.5,.5,1,10),
    roof:new T.ConeGeometry(.7071,1,4,1,false,Math.PI/4)
  };
  const neutral=new T.MeshStandardMaterial({roughness:.82});
  const glass=new T.MeshStandardMaterial({roughness:.34,metalness:.16});
  const surface=(shape,material,x,y,z,sx,sy,sz,color,rotation=0)=>{
    const key=shape+':'+material;
    if(!batch.has(key))batch.set(key,[]);
    batch.get(key).push([x,y,z,sx,sy,sz,color,rotation]);
  };
  const box=(x,y,z,sx,sy,sz,color,rotation=0)=>surface('box','stone',x,y,z,sx,sy,sz,color,rotation);
  const windowGlass=(x,y,z,sx,sy,sz,color)=>surface('box','glass',x,y,z,sx,sy,sz,color);

  function grass(x,z,w,d){
    box(x,.36,z,w,.38,d,pick([0x6f925d,0x789863,0x91a66a,0x7b996b,0x78956e]));
    for(let i=0;i<(dense?8:4);i++){
      const xpos=x+(rand()-.5)*(w-3),zpos=z+(rand()-.5)*(d-3);
      box(xpos,.567,zpos,1+rand()*3,.027,1+rand()*3,pick([0x87a671,0x678957,0x879c65,0xa2b17d]));
    }
  }
  function tree(x,z,s=1) {
    surface('round','stone',x,1.55*s,z,.57*s,3.05*s,.57*s,0x725643);
    surface('tree','stone',x,3.2*s,z,1.72*s,2.36*s,1.68*s,pick(palettes.tree),rand()*6);
    surface('tree','stone',x+.65*s,3.65*s,z+.28*s,1.41*s,1.81*s,1.34*s,pick(palettes.tree));
    surface('tree','stone',x-.7*s,3.5*s,z-.4*s,1.34*s,1.63*s,1.37*s,pick(palettes.tree));
    if(dense)surface('tree','stone',x+.02*s,4.62*s,z-.28*s,1.12*s,1.26*s,1.05*s,pick(palettes.tree));
  }
  function lamp(x,z) {
    box(x,2.45,z,.20,4.6,.20,0x354340);
    box(x+.48,4.63,z,1.13,.13,.13,0x354340);
    box(x+.93,4.56,z,.52,.12,.36,0xf4d18c);
  }
  function car(x,z,rotation=0,color=pick(palettes.vehicles),type='car') {
    const l=type==='van'?4.4:3.55;
    const cos=Math.cos(rotation),sin=Math.sin(rotation);
    const part=(dx,y,dz,w,h,d,col)=>box(x+dx*cos+dz*sin,y,z-dx*sin+dz*cos,w,h,d,col,rotation);
    part(0,.6,0,1.66,.68,l,color);part(0,1.08,-.22,1.42,.47,l*.56,0x496360);
    part(0,1.38,-.23,1.34,.16,l*.40,color);
    for(const a of [-.72,.72])for(const b of [-.94,.94])part(a,.34,b,.32,.54,.57,0x252e2e);
    for(const a of [-.54,.54]){part(a,.63,l/2,.27,.16,.08,0xfcdfa3);part(a,.63,-l/2,.27,.16,.08,0xb64e3a);}
  }
  function scooter(x,z,c) {
    box(x,.58,z,.72,.57,1.6,c);box(x,1.04,z,.6,.14,.66,0x2e3731);
    box(x,1.15,z+.63,.22,.50,.25,c);box(x,1.34,z+.63,.83,.12,.13,0x4b544c);
    for(const d of [-.58,.58])box(x,.25,z+d,.26,.5,.43,0x292e2b);
  }
  function planter(x,z,rotation=0) {
    box(x,.7,z,5.1,.64,1.8,0xb4ab93,rotation);
    box(x,1.13,z,4.85,.45,1.5,0x607e48,rotation);
  }
  function awning(x,z,width,color){
    box(x,2.8,z,width,.27,3.5,color);
    for(const side of [-1,1]){
      box(x+side*(width*.44),1.49,z-1.4,.13,2.51,.14,0x584b40);
      box(x+side*(width*.44),1.49,z+1.4,.13,2.51,.14,0x584b40);
    }
    box(x,.91,z,width*.66,.19,1.24,0x9d765c);
    for(let i=0;i<4;i++)box(x+(i-1.5)*width/5,1.13,z,.58,.25,.71,pick([0xcf8156,0x93a466,0xe1b676]));
  }
  function pedestrian(x,z) {
    const coat=pick([0xdabc72,0x547b7b,0xbc7161,0xe1d3b8,0x7a9977]);
    for(const dx of [-.12,.12])box(x+dx,.44,z,.19,.68,.23,0x454d45);
    box(x,.93,z,.49,.62,.29,coat);
    surface('tree','stone',x,1.36,z,.23,.24,.23,0xbe987c);
  }
  function facade(x,z,w,d,h,level,color,tower) {
    const step=tower?3.25:3.05,cols=Math.max(2,Math.floor(w/(tower?3.1:3.7)));
    const lines=Math.max(1,Math.floor((h-1)/step));
    for(let row=0;row<lines;row++){
      const y=level+1.6+row*step;
      for(let j=0;j<cols;j++){
        const fx=x-w/2+(j+.5)*w/cols;
        const shade=rand()>.90?0xcdbb88:pick(palettes.dark);
        for(const sign of [-1,1]){
          windowGlass(fx,y,z+sign*(d/2+.05),w/cols*.65,tower?1.83:1.37,.18,shade);
          if(dense||!tower)box(fx,y-.88,z+sign*(d/2+.11),w/cols*.72,.13,.32,0xd4c6ac);
        }
      }
      const side=Math.max(2,Math.floor(d/4.2));
      for(let j=0;j<side;j++){
        const fz=z-d/2+(j+.5)*d/side;
        for(const sign of [-1,1])windowGlass(x+sign*(w/2+.08),y,fz,.17,tower?1.82:1.42,d/side*.58,pick(palettes.dark));
      }
      if(tower&&row%3===0)box(x,level+row*step+.5,z,w+.35,.2,d+.35,color);
    }
  }
  function building(x,z,w,d,h,style='house') {
    const wall=pick(palettes.walls),top=pick(palettes.roofs);
    const plinth=.65;
    box(x,.5,z,w+.7,.53,d+.7,0xa8a99b);
    box(x,plinth+h/2,z,w,h,d,wall);
    facade(x,z,w,d,h,plinth,wall,style==='tower');
    box(x,plinth+h+.15,z,w+.52,.48,d+.5,top);
    if(style==='house'&&rand()<.47){
      surface('roof','stone',x,plinth+h+1.08,z,w*1.12,1.75,d*1.12,top);
    }else{
      box(x,plinth+h+.54,z,w*.43,.53,d*.32,0xb7b29b);
      for(const sign of [-1,1]){
        box(x+sign*(w/2-.20),plinth+h+.62,z,.33,.61,d,top);
        box(x,plinth+h+.62,z+sign*(d/2-.20),w,.61,.33,top);
      }
      if(dense&&w>13){
        for(let i=0;i<2;i++){
          box(x-w*.27+i*1.45,plinth+h+.60,z+d*.27,1.03,.42,.80,0xa1a794);
          for(let j=0;j<3;j++)box(x-w*.27+i*1.45-.32+j*.29,plinth+h+.84,z+d*.27,.09,.06,.71,0x5d6f69);
        }
      }
      box(x+w*.25,plinth+h+.55,z-d*.19,w*.19,.60,d*.14,0x91978a);
      if(style==='tower'){
        box(x,plinth+h+2,z,w*.24,3,d*.29,0x727c6f);
        box(x,plinth+h+4.6,z,.19,4.6,.19,0x535d53);
      }else if(style==='shop'){
        box(x,2.75,z+d/2+1,w*.90,.30,2.8,top);
        for(let i=0;i<4;i++)box(x-w*.38+w*.24*i,2.78,z+d/2+1,.37,.34,2.85,0xefdbc0);
        for(const s of [-1,1])box(x+s*w*.34,1.5,z+d/2+2,.16,2.6,.16,0x696251);
      }
    }
  }
  function block(x,z,ci,ri){
    const category = (ci===3&&ri===3)?'energy':(ci===4&&ri===2)?'research':(ci===1&&ri===4)?'hub':(ci===4&&ri===4)?'archive':(ci===2&&ri===1)?'market':'regular';
    box(x,.12,z,54,.51,54,0xc4bda6);
    if(category==='energy'){
      grass(x,z,52,52);box(x,.47,z+8,48,.24,32,0x81867c);
      building(x-11,z-13,22,13,10,'shop');
      for(let i=0;i<5;i++){
        box(x-12+i*5,2.5,z+6,3.2,4.3,2.3,0xf0e5bd);
        box(x-12+i*5,2.95,z+7.19,2.2,1.5,.14,0x588a73);
        scooter(x-12+i*5,z+10,pick(palettes.vehicles));
      }
      for(const i of [-1,1])for(const j of [-1,1])box(x+i*18,3.6,z+j*10+3,.38,5.9,.44,0x58766b);
      box(x,6.77,z+3,42,.62,24,0x637f6f);
      box(x,7.11,z+3,41,.14,23,0x82918a);
      for(let i=0;i<7;i++)for(let j=0;j<3;j++)box(x-15+i*5,7.30,z-3+j*5,4.3,.18,3.8,0x315f6f);
      return;
    }
    if(category==='market'||category==='archive'){
      grass(x,z,52,52);
      box(x,.54,z,16,.13,53,0xd2bd9f);
      box(x,.54,z,53,.13,12,0xd2bd9f);
      building(x,z-12,25,19,category==='market'?24:17,'shop');
      for(const i of [-1,1]){
        for(const j of [-1,1])tree(x+i*19,z+j*13,1.1);
        building(x+i*16,z+15,11,9,5.2,'shop');
      }
      surface('round','stone',x,.66,z+10,8,.34,8,0x929c8b);
      surface('round','stone',x,.86,z+10,6.6,.11,6.6,0x72a59a);
      for(const dx of [-22,22])planter(x+dx,z+3);
      if(category==='market'){
        for(let i=0;i<5;i++){
          awning(x-16+i*8,z+24,6.5,[0xc46550,0xe0b87d,0x719782,0xd9955b,0xb66957][i]);
          pedestrian(x-14+i*7,z+19);
        }
      }else{
        for(const i of [-1,1])box(x+i*3.3,1.08,z+10,2.8,.32,.28,0xc2d0b1);
        for(let i=0;i<4;i++)pedestrian(x-8+i*4,z+3);
      }
      return;
    }
    if(category==='hub'){
      grass(x,z,52,52);box(x,.50,z,47,.22,44,0x939991);
      building(x-3,z-12,34,18,15,'shop');
      for(let i=0;i<4;i++){
        const position=x-14+i*7;
        box(position,2.2,z-2.93,4,2.8,.22,0x60766e);
        box(position,3.75,z-2.74,4.8,.23,.76,0xd4975c);
        for(let slat=0;slat<5;slat++)box(position,1.1+slat*.52,z-2.8,3.7,.066,.12,0x83948b);
      }
      for(let i=0;i<4;i++)container(x-19+i*2.8,z-8,pick(palettes.roofs));
      for(let i=0;i<6;i++){
        box(x-18+i*7,.64,z+12,.16,.03,8,0xead5aa);
        if(i%4!==2)car(x-15+i*7,z+12,0,pick(palettes.vehicles),'van');
      }
      return;
    }
    if(category==='research'){
      grass(x,z,52,52);
      building(x-7,z-4,22,25,31,'tower');
      building(x+15,z+6,14,28,18,'tower');
      for(let i=0;i<5;i++)tree(x-21+i*10,z+20,.79);
      for(let i=0;i<4;i++){
        planter(x-17+i*10,z+11);
        box(x-18+i*10,1.08,z+15,3.3,.42,1.14,0xb69071);
      }
      box(x-2,8.15,z+6,13,1.3,3.8,0x8ca6a7);
      return;
    }
    if((ci+ri*3)%11===0){
      grass(x,z,53,53);
      box(x,.61,z,5,.06,53,0xb9b598);box(x,.61,z,53,.06,4,0xcabe9c);
      for(let i=0;i<12;i++)tree(x+(rand()-.5)*44,z+(rand()-.5)*44,.63+rand()*.6);
      return;
    }
    const tower=(ci*2+ri)%7===0;
    const industrial=ci>=5&&ri>=4;
    for(const dx of [-13,13])for(const dz of [-13,13]){
      if(industrial&&dx===13&&dz===13){for(let j=0;j<4;j++)container(x+13+j*2.5,z+12,pick(palettes.roofs));continue;}
      const h= tower&&dx===-13 ? 17+rand()*23 : 4.1+rand()*10.3;
      building(x+dx+(rand()-.5)*4,z+dz,10+rand()*10,11+rand()*9,h,tower&&dx===-13?'tower':dz===13?'shop':'house');
    }
    for(const dx of [-22,22]){if(rand()>.22)tree(x+dx,z+23,.55+rand()*.45);}
    if((ci*7+ri)%3===0){
      awning(x+13,z+24,4.7,pick(palettes.roofs));
      pedestrian(x+17,z+25);
    }else if((ci+ri)%2===0)pedestrian(x-4,z+24);
  }
  function container(x,z,c){
    box(x,1.7,z,2.4,2.7,8,c);
    for(let i=0;i<8;i++){
      box(x-1.22,1.67,z-3.6+i, .12,2.43,.09,c);
      box(x+1.22,1.67,z-3.6+i, .12,2.43,.09,c);
    }
    for(const i of [-1,1])box(x+i*.65,1.65,z+4.06,.12,2.3,.12,0x55635c);
  }
  function road(x,z,w,d,axis,bridge=false){
    const h=bridge?1.4:.15;
    box(x,h,z,w,bridge?.72:.18,d,0x535c5b);
    const length=axis==='x'?w:d;
    for(let a=-length/2+3;a<length/2-2;a+=7){
      if(axis==='x')box(x+a,h+.38,z,3,.031,.15,0xe5ba77);
      else box(x,h+.11,z+a,.15,.027,3,0xd7c594);
    }
    if(bridge){
      for(const i of [-1,1]){
        box(x,h+.38,z+i*(d/2-.9),w, .42,1.7,0xa8ac99);
        for(let a=-w/2+2;a<w/2;a+=4)box(x+a,h+1.39,z+i*(d/2-.4),.21,1.6,.22,0xa8ad9a);
        box(x,h+2,z+i*(d/2-.4),w,.19,.21,0xa2b3a4);
      }
      for(let a=-w/2+18;a<w/2-9;a+=34)box(x+a,-2,z,2.6,7,9,0x969d8e);
    }
  }
  function water(){
    const tex=document.createElement('canvas');tex.width=tex.height=256;
    const ctx=tex.getContext('2d'),r=prng(8590);
    ctx.fillStyle='#468478';ctx.fillRect(0,0,256,256);
    for(let i=0;i<2900;i++){
      ctx.strokeStyle=r()>.53?'#92b6a935':'#265f6464';
      const x=r()*256,y=r()*256;
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+4,y+1,x+8,y-1,x+9+r()*17,y+1+r()*3);ctx.stroke();
    }
    const image=new T.CanvasTexture(tex);image.colorSpace=T.SRGBColorSpace;image.wrapS=image.wrapT=T.RepeatWrapping;image.repeat.set(20,18);image.anisotropy=4;
    const mesh=new T.Mesh(new T.PlaneGeometry(1400,1320),new T.MeshStandardMaterial({map:image,roughness:.59,metalness:.07}));
    mesh.rotation.x=-Math.PI/2;mesh.position.set(15,-4,12);mesh.receiveShadow=true;scene.add(mesh);
  }
  if(scene)water();
  for(const [x,w] of [[-153,294],[214,278]]){
    box(x,-6,18,w+2,10,472,0x64786a);
    box(x,-1.39,18,w,2.76,470,shore);
    box(x,-.10,18,w,.15,467,0x8d927f);
  }
  for(const s of [-1,1]){
    const x=s===-1?-6:75;
    box(x,-.28,18,4.8,2.8,463,0xb6b399);
    box(x,1.18,18,4.5,.31,463,0xccba9c);
    for(let z=-206;z<243;z+=11){
      box(x,1.52,z,1.5,.7,.7,0x8e9584);
      if(z%3===0)lamp(x+s*1.55,z);
    }
    for(let z=-172;z<238;z+=78){
      box(x+s*4,-.04,z,11,.7,10,0xa5997f);
      for(let i=-1;i<=1;i++)box(x+s*8,-1,z+i*3,.5,4,.5,0x6f6453);
    }
  }
  [...left,...right].forEach((x,ci)=>{
    rows.forEach((z,ri)=>block(x,z,ci,ri));
    if(ci!==3&&ci!==7)road(x+33.5,21,12,466,'z');
    for(let j=0;j<rows.length-1;j++){
      const z=rows[j]+33.5;
      for(const off of [-1,1]){
        const roadx=x+33.5;
        if(ci===3||ci===7)continue;
        for(let k=0;k<5;k++)box(roadx-4.4+k*2.2,.27,z+off*5.7,.87,.027,1.3,0xd8d3c4);
      }
      if(rand()>.13)car(x-14,z+2.2,Math.PI/2);
      if(rand()>.40)car(x+15,z-2.2,-Math.PI/2);
      if(dense||j%2===0)lamp(x-22,z-7.5);
    }
  });
  for(let ri=0;ri<rows.length-1;ri++){
    const z=rows[ri]+33.5;
    road(-153,z,297,12,'x');road(214,z,278,12,'x');
    if([1,3,5].includes(ri))road(35,z,87,12,'x',true);
  }
  for(const [x,z] of [[41,-159],[25,145],[42,185]]){
    surface('roof','stone',x,-3.3,z,8,1.2,17,0xe5d6a9,.15);
    box(x,-2.95,z,5.1,1.48,12,0xc0a887,.15);
    box(x,-1.65,z-2.6,4.1,1.4,3.2,0x4e7777,.15);
  }
  for(const site of landmarks){
    const color=new T.Color(site.color);
    surface('round','stone',site.x,.67,site.z,13,.2,13,color);
    surface('round','stone',site.x,1.03,site.z,8,.6,8,0x527763);
  }
  if(!scene)return batch;
  const object=new T.Object3D(), tint=new T.Color();
  for(const [key,items] of batch){
    const [geo,mat]=key.split(':');
    const mesh=new T.InstancedMesh(geometries[geo],mat==='glass'?glass:neutral,items.length);
    items.forEach(([x,y,z,w,h,d,color,rotation],i)=>{
      object.position.set(x,y,z);object.scale.set(w,h,d);object.rotation.set(0,rotation,0);object.updateMatrix();
      mesh.setMatrixAt(i,object.matrix);
      tint.set(color).multiplyScalar(.94+rand()*.11);
      mesh.setColorAt(i,tint);
    });
    mesh.castShadow=mat!=='glass';
    mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
}
