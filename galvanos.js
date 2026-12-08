import {CART_KEY,loadCart,mutateCart,summary,totalItems} from "./carrito.js?v=7";
import {submitOrder,downloadOrder} from "./envio-pedido.js?v=12";
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const $ = id => document.getElementById(id);
const view = $('g-view');
let sending = false;
const fields = ['rank','name','message','sign','font','ink'];
const fonts = { serif:'Georgia, serif', sans:'Arial, sans-serif' };
let model = 'escudo';
const read = () => ({...Object.fromEntries(fields.map(k => [k, $('g-'+k).value])), model, institution:model==='pdi' ? $('g-institution').value : ''});

const W=718, H=789, S=115;

function shape(){
  const s=new THREE.Shape(), p=(x,y)=>[(x-W/2)/S,(H/2-y)/S];
  s.moveTo(...p(367,781));
  const b=(...a)=>s.bezierCurveTo(...p(a[0],a[1]),...p(a[2],a[3]),...p(a[4],a[5]));
  b(301,707,257,724,177,707); b(70,686,13,607,11,527); b(4,420,60,357,67,295); b(76,244,17,182,29,145);
  b(37,125,88,96,116,61); b(135,36,154,63,204,66); b(258,68,290,22,345,21); b(414,15,447,59,489,63);
  b(542,68,563,32,582,55); b(618,99,650,123,668,139); b(683,166,644,221,644,281); b(635,338,682,389,698,458);
  b(719,547,694,615,637,668); b(569,728,446,690,367,781); s.closePath(); return s;
}

function pdiShape(){
  // Front silhouette traced from the latest 560 x 785 reference.
  const s=new THREE.Shape(), p=(x,y)=>[(x-280)/76,(315-y)/76];
  s.moveTo(...p(292,9));
  const b=(...a)=>s.bezierCurveTo(...p(a[0],a[1]),...p(a[2],a[3]),...p(a[4],a[5]));
  b(247,49,187,67,114,62); b(93,131,76,177,33,217);
  b(36,268,34,323,10,363); b(37,411,43,452,46,490);
  b(84,525,107,570,130,616); b(212,622,350,624,424,619);
  b(446,573,478,529,502,496); b(511,447,523,404,553,365);
  b(532,323,530,270,536,235); b(500,189,479,138,464,75);
  b(395,75,341,56,292,9); s.closePath();return s;
}

const canvas = document.createElement('canvas');
canvas.width = W*3;
canvas.height = H*3;
const ctx = canvas.getContext('2d');
const woodRef = new Image(); woodRef.src = 'assets/galvano-madera.jpg';
const grainP=new Image(); grainP.src='assets/pdi-frente-v16.jpg';
const emblemP = new Image(); emblemP.src = 'assets/pdi-emblema.png';
const emblemC = new Image(); emblemC.src = 'assets/arbol-emblema.png';

let renderer, scene, camera, controls, texture, ready=false, cart=[], product;

const names = {escudo:'Escudo clásico', cristal:'Circular cristal', pdi:'Escudo PDI'};
const defaults = {
  escudo:{rank:$('g-rank').value,name:$('g-name').value,message:$('g-message').value,sign:$('g-sign').value,font:'serif',ink:'#493522'},
  pdi:{rank:'Al Agente Policial',name:'Nelson CASTILLO ARRIAGADA',message:'En agradecimiento por el tiempo, dedicación y entrega brindados a esta Brigada Especializada. Gracias por su compromiso, cariño y sentido del humor demostrado siempre en cada uno de nosotros.\nLe deseamos el mayor de los éxitos en su nueva destinación.',sign:'BRITRAP 2026',font:'serif',ink:'#4b2e1d',institution:'POLICÍA DE INVESTIGACIONES DE CHILE\nBrigada Investigadora de Trata de Personas Arica'},
  cristal:{rank:'En agradecimiento a:',name:'HECTOR AGUIRRE ARANIBAR',message:'Por su invaluable labor, guía y compromiso a lo largo de estos años.\nSu visión y liderazgo fueron pilares fundamentales para el éxito de este equipo.\nCon el sincero aprecio de su equipo de Operaciones.',sign:'Arica, Noviembre 2026',font:'serif',ink:'#ffffff'}
};
const drafts = {};

function woodPaint(){
  const g = ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#f6ebcd'); g.addColorStop(.28,'#ead5a8'); g.addColorStop(.58,'#d6b987'); g.addColorStop(1,'#efe0b6');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(let i=0;i<440;i++){
    const x=(i*83.71)%W;
    ctx.strokeStyle = i%3 ? 'rgba(121,79,36,.07)' : 'rgba(255,255,255,.15)';
    ctx.lineWidth = .9 + i%5;
    ctx.beginPath();
    ctx.moveTo(x,-10);
    ctx.bezierCurveTo(x+20,210,x-42,470,x+18,H);
    ctx.stroke();
  }
  const sheen=ctx.createLinearGradient(0,0,W*1.1,H*.25);
  sheen.addColorStop(0,'rgba(255,255,255,.16)');
  sheen.addColorStop(.45,'rgba(255,255,255,.03)');
  sheen.addColorStop(1,'rgba(0,0,0,.07)');
  ctx.fillStyle = sheen; ctx.fillRect(0,0,W,H);
}

function platePath(){
  ctx.beginPath();
  ctx.moveTo(355,52);
  ctx.bezierCurveTo(320,72,274,78,232,88);
  ctx.bezierCurveTo(182,103,171,117,146,155);
  ctx.bezierCurveTo(118,195,102,224,78,266);
  ctx.bezierCurveTo(96,308,72,340,76,382);
  ctx.bezierCurveTo(85,423,111,454,126,491);
  ctx.bezierCurveTo(146,537,178,556,213,582);
  ctx.bezierCurveTo(256,609,302,622,355,692);
  ctx.bezierCurveTo(416,629,459,611,507,579);
  ctx.bezierCurveTo(543,556,573,538,594,488);
  ctx.bezierCurveTo(613,444,634,414,641,375);
  ctx.bezierCurveTo(642,332,623,306,638,267);
  ctx.bezierCurveTo(612,229,598,196,570,156);
  ctx.bezierCurveTo(545,122,529,102,480,88);
  ctx.bezierCurveTo(433,78,397,72,355,52);
  ctx.closePath();
}

function faceGeometry(outline,scaleX,scaleY){
  const geo=new THREE.ShapeGeometry(outline,model==='escudo'?40:80),pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++) uv.setXY(i,pos.getX(i)/scaleX+.5,pos.getY(i)/scaleY+.5);
  uv.needsUpdate=true; return geo;
}

function material(color, roughness=.48){
  return new THREE.MeshStandardMaterial({color, roughness, metalness:.03});
}

function build(){
  if(product){
    scene.remove(product);
    product.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) for(const m of (Array.isArray(o.material)?o.material:[o.material])) { if(m.map && m.map!==texture) m.map.dispose(); m.dispose(); } });
  }
  product=new THREE.Group(); scene.add(product);
  const add=(geo,mat,z=0,x=0,y=0)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); product.add(m); return m; };
  const extr=(s,d,b=.04)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:88});

  view.classList.toggle('glass-view',model==='cristal');
  if(model==='cristal'){
    // Contour traced in photo coordinates, with the glass disk centered at the origin.
    const r=2.48, k=r/187, p=(x,y)=>[(x-286)*k,(250-y)*k];
    const cres=new THREE.Shape();
    cres.moveTo(...p(139,15));
    cres.bezierCurveTo(...p(55,73),...p(8,156),...p(15,250));
    cres.bezierCurveTo(...p(13,365),...p(100,469),...p(193,506));
    cres.bezierCurveTo(...p(295,550),...p(447,507),...p(518,398));
    cres.lineTo(...p(423,383));
    cres.absarc(0,0,r,-.79,-3.96,true);
    cres.lineTo(...p(139,15)); cres.closePath();
    const loader=new THREE.TextureLoader();
    function timber(url,base=false){
      const t=loader.load(url); t.colorSpace=THREE.SRGBColorSpace;
      t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping; t.anisotropy=8;
      t.repeat.set(base?1:.22,base?1:.145);
      return new THREE.MeshStandardMaterial({map:t,color:0xc6b49e,roughness:.55,metalness:0});
    }
    const wood=timber('assets/cristal-veta.jpg');
    const side=timber('assets/cristal-veta.jpg');side.color.setHex(0x927354);
    const geo=extr(cres,.45,.035);
    add(geo,[wood,side],-.225);
    const baseMat=timber('assets/cristal-base-veta.jpg',true);
    const baseShape=new THREE.Shape();const bw=5.05,bh=.83,br=.055;
    baseShape.moveTo(-bw/2+br,-bh/2);baseShape.lineTo(bw/2-br,-bh/2);baseShape.quadraticCurveTo(bw/2,-bh/2,bw/2,-bh/2+br);baseShape.lineTo(bw/2,bh/2-br);baseShape.quadraticCurveTo(bw/2,bh/2,bw/2-br,bh/2);baseShape.lineTo(-bw/2+br,bh/2);baseShape.quadraticCurveTo(-bw/2,bh/2,-bw/2,bh/2-br);baseShape.lineTo(-bw/2,-bh/2+br);baseShape.quadraticCurveTo(-bw/2,-bh/2,-bw/2+br,-bh/2);
    const bg=extr(baseShape,1.22,.045), bp=bg.attributes.position, bu=bg.attributes.uv;
    for(let i=0;i<bp.count;i++)bu.setXY(i,bp.getX(i)/bw+.5,bp.getY(i)/bh+.5);
    add(bg,[baseMat,side],-.61,0,-3.93);
    const disk=new THREE.CylinderGeometry(r,r,.065,192); disk.rotateX(Math.PI/2);
    const glass=add(disk,new THREE.MeshPhysicalMaterial({color:0xc9e5e8,transparent:true,opacity:.10,roughness:.06,metalness:0,depthWrite:false}),0);glass.renderOrder=1;
    const rim=add(new THREE.RingGeometry(r-.014,r,192),new THREE.MeshBasicMaterial({color:0xcce4e6,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),.038);rim.renderOrder=2;
    const engraving=add(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,alphaTest:.015}),.047);engraving.renderOrder=3;
  } else if(model==='pdi'){
    const outline=pdiShape();
    const loader=new THREE.TextureLoader();
    const timber=()=>{const t=loader.load('assets/pdi-base-v16.jpg');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,color:0xc8b2aa,roughness:.52});};
    const side=timber();
    const geo=extr(outline,.34,.018), pos=geo.attributes.position, uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/(560/76)+.5,pos.getY(i)/(630/76)+.5);
    uv.needsUpdate=true;
    add(geo,side,-.17);
    // Photo-aligned opaque face placed in front of the bevel (max z=.188).
    add(faceGeometry(outline,560/76,630/76),new THREE.MeshBasicMaterial({map:texture}),.194);
    // Trapezoidal solid pedestal matching the real wooden base.
    const bs=new THREE.Shape();bs.moveTo(-2.94,-.88);bs.lineTo(2.94,-.88);bs.lineTo(2.61,.88);bs.lineTo(-2.61,.88);bs.closePath();
    const bg=extr(bs,1.35,.035),bp=bg.attributes.position,bu=bg.attributes.uv;
    for(let i=0;i<bp.count;i++)bu.setXY(i,bp.getX(i)/5.88+.5,bp.getY(i)/1.76+.5);
    bu.needsUpdate=true;add(bg,timber(),-.675,0,-4.87);
  } else {
    const outline=shape();
    add(new THREE.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:true,bevelThickness:.065,bevelSize:.055,bevelSegments:5,curveSegments:30}),new THREE.MeshStandardMaterial({color:0x34291e,roughness:.6}),-.15);
    add(faceGeometry(outline,W/S,H/S), new THREE.MeshBasicMaterial({map:texture}), .197);
    add(faceGeometry(outline,W/S,H/S),new THREE.MeshStandardMaterial({color:0x786044,roughness:.85,side:THREE.BackSide}),-.217);
  }
}

function refresh(){ try{ cart=loadCart(); } catch(e){ $('g-status').textContent=e.message; } }
function changeCart(fn){ try{ cart=mutateCart(fn); render(); return true; } catch(e){ $('g-status').textContent=e.message; return false; } }
refresh();
window.addEventListener('storage',e=>{ if(e.key===CART_KEY||e.key===null){ refresh(); render(); }});
window.addEventListener('pageshow',()=>{ refresh(); render(); });

function wrap(text,max){
  const lines=[];
  for(const para of text.split('\n')){
    let line='';
    for(const word of para.split(/\s+/).filter(Boolean)){
      if(ctx.measureText(word).width>max){
        if(line){ lines.push(line); line=''; }
        let fragment='';
        for(const ch of word){
          if(fragment&&ctx.measureText(fragment+ch).width>max){ lines.push(fragment); fragment=''; }
          fragment+=ch;
        }
        line=fragment; continue;
      }
      const next=line?line+' '+word:word;
      if(line&&ctx.measureText(next).width>max){ lines.push(line); line=word; }
      else line=next;
    }
    lines.push(line);
  }
  return lines;
}

function drawTextLine(text,x,y,max,fill,stroke='',lineWidth=2,shadow='rgba(0,0,0,.25)'){
  ctx.save();
  ctx.lineJoin='round'; ctx.lineCap='round';
  if(stroke){
    ctx.strokeStyle=stroke; ctx.lineWidth=lineWidth;
    ctx.shadowColor=shadow; ctx.shadowBlur=3.5; ctx.shadowOffsetY=1.2;
    ctx.strokeText(text,x,y,max);
  }
  ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.fillStyle=fill;
  ctx.fillText(text,x,y,max);
  ctx.restore();
}

function block(text,y,height,width,maxSize,family,ink,opt={}){
  if(!text.trim()) return;
  let size=maxSize, lines;
  const lineHeight=opt.lineHeight||1.19;
  do{
    ctx.font=`${opt.weight||700} ${size}px ${family}`;
    lines=wrap(text,width);
    if(lines.length*size*lineHeight<=height) break;
    size-=.5;
  }while(size>5);
  const step=size*lineHeight;
  ctx.save();
  ctx.textAlign=opt.align||'center';
  ctx.textBaseline='middle';
  ctx.font=`${opt.weight||700} ${size}px ${family}`;
  ctx.beginPath();
  ctx.rect((W-width)/2,y,width,height);
  ctx.clip();
  lines.forEach((l,i)=>{
    const yy = y + (height-lines.length*step)/2 + step*(i+.5);
    drawTextLine(l, opt.x||W/2, yy, width, ink, opt.stroke||'', opt.lineWidth||2, opt.shadow||'rgba(0,0,0,.22)');
  });
  ctx.restore();
}

function classicBlock(text,y,height,width,maxSize,family,ink){if(!text.trim())return;let size=maxSize,lines;do{ctx.font=`bold ${size}px ${family}`;lines=wrap(text,width);if(lines.length*size*1.19<=height)break;size-=.5;}while(size>5);ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.save();ctx.beginPath();ctx.rect((W-width)/2,y,width,height);ctx.clip();const step=size*1.19;lines.forEach((l,i)=>ctx.fillText(l,W/2,y+(height-lines.length*step)/2+step*(i+.5),width));ctx.restore();}

function paint(){
  if(!ready) return;
  const d=read();
  ctx.setTransform(3,0,0,3,0,0);
  ctx.clearRect(0,0,W,H);
  const family=fonts[d.font]||fonts.serif;

  if(model==='escudo'){
    ctx.drawImage(woodRef,0,0,W,H);classicBlock(d.rank+'\n'+d.name,293,70,495,26,family,d.ink);classicBlock(d.message,369,244,590,25,family,d.ink);classicBlock(d.sign,616,49,480,24,family,d.ink);
  } else if(model==='pdi'){
    // The actual photograph supplies the engraved emblem, scalloped plate and grain.
    if(grainP.naturalWidth)ctx.drawImage(grainP,0,0,W,H);else woodPaint();
    const ink=d.ink;
    block(d.institution,346,82,553,28,family,ink,{weight:700,lineHeight:1.16});
    block(d.rank+'\n'+d.name,437,81,535,32,family,ink,{weight:700,lineHeight:1.18});
    block(d.message,522,202,510,28,family,ink,{weight:700,lineHeight:1.14});
    block(d.sign,730,38,340,28,family,ink,{weight:700});
  } else {
    ctx.save();ctx.beginPath();ctx.ellipse(W/2,H/2,W/2-3,H/2-3,0,0,Math.PI*2);ctx.clip();
    if(emblemC.complete&&emblemC.naturalWidth) ctx.drawImage(emblemC,233,68,252,252);
    block(d.rank,321,39,440,30,family,d.ink,{weight:800,stroke:'rgba(30,30,30,.35)',lineWidth:1.6,shadow:'rgba(0,0,0,.2)'});
    block(d.name,360,53,540,39,family,d.ink,{weight:900,stroke:'rgba(30,30,30,.45)',lineWidth:1.9,shadow:'rgba(0,0,0,.22)'});
    block(d.message,414,182,550,32,family,d.ink,{weight:800,lineHeight:1.15,stroke:'rgba(30,30,30,.30)',lineWidth:1.3,shadow:'rgba(0,0,0,.18)'});
    block(d.sign,615,42,380,26,family,d.ink,{weight:800,stroke:'rgba(30,30,30,.28)',lineWidth:1.1,shadow:'rgba(0,0,0,.16)'});
    ctx.restore();
  }
  texture.needsUpdate=true;
}

function fit(front=true,zoom=false){
  const aspect=view.clientWidth/Math.max(view.clientHeight,1);
  const base=model==='pdi'?11.1:(model==='cristal'?8.0:8.1);
  const dist=Math.max(base,7.6/aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
  const target = zoom
    ? (model==='cristal' ? new THREE.Vector3(0,-.92,.1) : model==='pdi' ? new THREE.Vector3(0,-1.45,.194) : new THREE.Vector3(0,-.65,.21))
    : (model==='cristal' ? new THREE.Vector3(0,-.55,0) : model==='pdi' ? new THREE.Vector3(0,-.8,0) : new THREE.Vector3(0,0,0));
  controls.target.copy(target);
  camera.position.copy(target).add(new THREE.Vector3(0,0,dist*(zoom?.62:1)));
  controls.update();
}

async function init(){
  try{
    await woodRef.decode();
    await Promise.allSettled([emblemP.decode(), emblemC.decode(), grainP.decode()]);
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(32,1,.1,100);
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    view.append(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff,0x514033,2.1));
    const light=new THREE.DirectionalLight(0xffffff,2.2); light.position.set(-4,6,8); scene.add(light);
    const edge=new THREE.DirectionalLight(0xeedbc5,1.5); edge.position.set(4,1,-4); scene.add(edge);
    texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    build();
    controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true; controls.enablePan=false; controls.minDistance=4.4; controls.maxDistance=55;
    let first=true;
    function resize(){
      const w=view.clientWidth,h=view.clientHeight;
      if(!w||!h) return;
      renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
      if(first){ fit(); first=false; }
    }
    new ResizeObserver(resize).observe(view); resize();
    ready=true; paint(); $('g-add').disabled=false;
    renderer.setAnimationLoop(()=>{ controls.update(); renderer.render(scene,camera); });
  }catch(e){
    $('g-error').hidden=false;
    $('g-error').textContent='No se pudo iniciar el modelo 3D. Comprueba que WebGL esté habilitado y abre la página con Live Server. '+e.message;
  }
}

function snapshot(){
  const oldPos=camera.position.clone(), oldTarget=controls.target.clone(), oldQuat=camera.quaternion.clone();
  fit(); renderer.render(scene,camera);
  const output=document.createElement('canvas'); const src=renderer.domElement;
  const ratio=Math.min(1,1000/Math.max(src.width,src.height));
  output.width=Math.round(src.width*ratio); output.height=Math.round(src.height*ratio);
  const c=output.getContext('2d'); c.fillStyle=model==='cristal'?'#52605f':'#e9eee6'; c.fillRect(0,0,output.width,output.height); c.drawImage(src,0,0,output.width,output.height);
  camera.position.copy(oldPos); controls.target.copy(oldTarget); camera.quaternion.copy(oldQuat); controls.update();
  return output.toDataURL('image/png');
}

document.querySelectorAll('[name=g-model]').forEach(el=>el.addEventListener('change',()=>{
  drafts[model]=read(); model=el.value;
  const d=drafts[model]||defaults[model];
  fields.forEach(k=>$('g-'+k).value=d[k]);
  $('g-institution').value=d.institution||'';
  $('g-institution-wrap').hidden=model!=='pdi';
  $('g-model-label').textContent=names[model];
  if(ready){ build(); paint(); fit(); }
}));
// Clear only untouched sample text, once per field and model.
const editedFields = new Map();
function editedForModel(){
  if(!editedFields.has(model)) editedFields.set(model,new Set());
  return editedFields.get(model);
}
for(const key of ['rank','name','message','sign','institution']){
  const field=$('g-'+key);
  field.addEventListener('focus',()=>{
    const edited=editedForModel();
    if(edited.has(key)) return;
    edited.add(key);
    if(field.value===(defaults[model][key]||'')){
      field.value='';
      paint();
    }
  });
  field.addEventListener('input',()=>editedForModel().add(key));
}
$('g-institution').addEventListener('input',paint);
fields.forEach(k=>$('g-'+k).addEventListener('input',paint));
$('g-reset').onclick=()=>{ if(ready) fit(); };
$('g-zoom').onclick=()=>{ if(ready) fit(true,true); };
$('g-download').onclick=()=>{ if(!ready) return; const a=document.createElement('a'); a.href=snapshot(); a.download='SABONIS-galvano.png'; a.click(); };

function render(){
  const list=$('g-items'); list.replaceChildren(); $('g-count').textContent=totalItems(cart); $('g-total').textContent=summary(cart); $('g-send').disabled=!cart.length||sending;
  if(!cart.length){ list.textContent='Aún no tienes productos en tu pedido.'; return; }
  cart.forEach((item,index)=>{
    const row=document.createElement('div'); row.className='g-item';
    const img=document.createElement('img'); img.src=item.imageSnapshot; img.alt='Vista previa del diseño';
    const detail=document.createElement('div');
    const title=document.createElement('strong'); title.textContent=item.type==='galvano'?item.name:item.text;
    const p=document.createElement('p');
    p.textContent=item.type==='galvano' ? 'Galvano '+(names[item.model]||names.escudo)+' · '+item.rank : 'Lápiz · '+({golden:'Dorado',glossy:'Brillante',matte:'Mate',slim:'Delgado'}[item.model])+' · '+({black:'Negro',blue:'Azul',red:'Rojo',white:'Blanco'}[item.color]);
    const q=document.createElement('input'); q.type='number'; q.min=1; q.max=999; q.value=item.quantity; q.setAttribute('aria-label','Cantidad del diseño '+(index+1));
    q.onchange=()=>{ const v=Number(q.value); if(!Number.isInteger(v)||v<1||v>999){ q.value=item.quantity; return; } changeCart(a=>{ a[index].quantity=v; }); };
    detail.append(title,p,q);
    const remove=document.createElement('button'); remove.type='button'; remove.textContent='Eliminar'; remove.onclick=()=>changeCart(a=>a.splice(index,1));
    row.append(img,detail,remove); list.append(row);
  });
}

$('g-design').onsubmit=e=>{
  e.preventDefault(); if(!ready) return;
  const item={...read(),type:'galvano',quantity:Number($('g-qty').value),imageSnapshot:snapshot()};
  if(!item.name.trim()) return;
  if(changeCart(a=>{ if(a.length>=10) throw Error('Máximo 10 diseños por pedido.'); a.push(item); })) $('g-status').textContent='Galvano añadido al carrito compartido.';
};

function setOrderStatus(message,type){ const el=$('g-order-status'); el.textContent=message; el.className=`status-${type}`; el.hidden=false; }
$('g-download-order').onclick=()=>{ try{ refresh(); downloadOrder(cart); } catch(e){ setOrderStatus(e.message,'error'); } };
$('g-order').onsubmit=async e=>{
  e.preventDefault();
  if(sending||!e.target.reportValidity()) return;
  const customer={name:$('g-client').value.trim(),email:$('g-email').value.trim(),phone:$('g-phone').value.trim(),note:$('g-note').value.trim()};
  if(!customer.name||!customer.phone){ setOrderStatus('Completa tu nombre y teléfono.','error'); return; }
  if($('g-website').value) return;
  if(location.protocol==='file:'){ setOrderStatus('Abre la página publicada en GitHub Pages o usa un servidor local.','error'); return; }
  sending=true; render(); setOrderStatus('Enviando pedido…','info');
  try{ refresh(); setOrderStatus(await submitOrder(cart,customer),'success'); }
  catch(err){ setOrderStatus('No se pudo confirmar el envío: '+err.message+' Revisa el correo antes de reintentar.','error'); }
  finally{ sending=false; refresh(); render(); }
};

render();
init();
