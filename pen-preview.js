import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export function createPenPreview(container,{background='#e9eee6',compact=false}={}) {
const state={model:'slim',texto:'Tu nombre',fuente:'cursive',color:'#252a29',colorTexto:'#eadba5',diseno:'ninguno',cantidad:1};
const fontFamilies={Arial:'Arial, sans-serif',Georgia:'Georgia, serif',cursive:'\"Segoe Script\", \"Sabonis Manuscrita\", cursive',monospace:'\"Courier New\", monospace'};
let capturing=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(26,1,.1,150);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
container.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x4f514c,2));
const keyLight=new THREE.DirectionalLight(0xffffff,3.2);keyLight.position.set(-2,5,7);scene.add(keyLight);
const fillLight=new THREE.DirectionalLight(0xffffff,1.2);fillLight.position.set(4,1,-4);scene.add(fillLight);
// Paneles de iluminación reflejados en el metal pulido del modelo.
const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;
const ec=envCanvas.getContext('2d');ec.fillStyle='#353936';ec.fillRect(0,0,1024,512);
const light=ec.createLinearGradient(0,0,0,512);light.addColorStop(0,'#9ca19c');light.addColorStop(.48,'#eeeae2');light.addColorStop(1,'#626963');ec.fillStyle=light;ec.fillRect(80,60,170,380);ec.fillRect(590,120,100,280);
ec.fillStyle='#222523';ec.fillRect(370,0,70,512);ec.fillRect(870,0,100,512);
const environment=new THREE.CanvasTexture(envCanvas);environment.mapping=THREE.EquirectangularReflectionMapping;environment.colorSpace=THREE.SRGBColorSpace;scene.environment=environment;
// Modelo cerrado de la referencia: tapa corta, cuerpo largo y terminaciones doradas.
const gold=new THREE.MeshPhysicalMaterial({color:0xe5b84b,metalness:1,roughness:.17,envMapIntensity:1.25});
const material=new THREE.MeshPhysicalMaterial({color:state.color,roughness:.14,metalness:0,clearcoat:.8,clearcoatRoughness:.22});
const group=new THREE.Group();group.rotation.z=-Math.PI/2;scene.add(group);
function cylinder(top,bottom,height,y,mat=gold){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,96),mat);mesh.position.y=y;group.add(mesh);return mesh;}
function profile(points,mat){const geometry=new THREE.LatheGeometry(points.map(([radius,y])=>new THREE.Vector2(radius,y)),96);const mesh=new THREE.Mesh(geometry,mat);group.add(mesh);return mesh;}
const darkTrim=new THREE.MeshPhysicalMaterial({color:0x151719,metalness:.65,roughness:.2});
const silverTrim=new THREE.MeshPhysicalMaterial({color:0xcdd2d4,metalness:1,roughness:.16});
function addClip(trim,side=-1,slender=false){
 const shape=new THREE.Shape();
 const x=slender?-.30:-.39;
 shape.moveTo(x,side*3.64);shape.bezierCurveTo(x-.13,side*3.40,x-.14,side*2.70,x-.14,side*2.25);
 shape.bezierCurveTo(x-.14,side*1.65,x-.13,side*1.26,x-.08,side*1.12);
 shape.quadraticCurveTo(x-.02,side*.99,x+.02,side*1.13);
 shape.bezierCurveTo(x-.05,side*1.76,x-.05,side*2.73,x-.02,side*3.15);shape.quadraticCurveTo(x,side*3.43,x+.04,side*3.54);shape.closePath();
 const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.10,bevelEnabled:true,bevelThickness:.025,bevelSize:.018,bevelSegments:4,curveSegments:24}),trim);mesh.position.z=.08;group.add(mesh);
}
let label;
const labelMaterial=new THREE.MeshBasicMaterial({map:null,toneMapped:false,transparent:true,side:THREE.FrontSide,depthWrite:false});
function buildModel(model){
 for(const child of [...group.children]){group.remove(child);child.geometry?.dispose();}
 const trim=model==='golden'?gold:model==='slim'?silverTrim:darkTrim;
 material.roughness=model==='matte'?.76:.28;material.clearcoat=model==='matte'?.06:.8;material.metalness=0;
 let radius=.371,engravingY=-2.12,height=2.48;
 if(model==='golden'){
// Tapa a la izquierda; el clip y el grabado comparten la cara frontal visible.
profile([[0,-4.02],[.13,-4.01],[.25,-3.93],[.31,-3.78],[.35,-3.65],[.365,-3.38],[.365,-.62],[.352,-.49],[0,-.49]],material);
profile([[0,-4.18],[.12,-4.17],[.23,-4.09],[.28,-3.99],[.30,-3.83],[.29,-3.72],[0,-3.72]],gold);
for(const y of [-4.03,-3.97,-3.91,-3.85]) cylinder(.301,.301,.018,y,gold);
cylinder(.365,.365,.19,-.48,gold);
// Barril largo suavemente afinado, sin punta de escritura expuesta.
profile([[0,-.38],[.344,-.38],[.35,-.26],[.345,.2],[.332,1.25],[.305,2.45],[.267,3.45],[.237,3.84],[.22,3.94],[0,3.94]],material);
profile([[0,3.81],[.23,3.81],[.231,3.95],[.18,4.10],[.09,4.17],[0,4.18]],gold);
for(const y of [3.92,3.98,4.04]) cylinder(.226-(y-3.92)*.35,.226-(y-3.92)*.35,.018,y,gold);
// Clip ancho con arco bajo y punta redondeada, como el de la fotografía.
const clipShape=new THREE.Shape();
clipShape.moveTo(-.34,-3.60);clipShape.bezierCurveTo(-.47,-3.43,-.50,-3.13,-.50,-2.65);
clipShape.bezierCurveTo(-.50,-2.1,-.49,-1.46,-.43,-1.06);
clipShape.quadraticCurveTo(-.385,-.90,-.36,-1.06);
clipShape.bezierCurveTo(-.43,-1.82,-.43,-2.76,-.39,-3.20);clipShape.quadraticCurveTo(-.36,-3.43,-.30,-3.52);clipShape.closePath();
const clip=new THREE.Mesh(new THREE.ExtrudeGeometry(clipShape,{depth:.10,bevelEnabled:true,bevelThickness:.025,bevelSize:.018,bevelSegments:4,curveSegments:32}),gold);clip.position.z=.08;group.add(clip);

 } else if(model==='glossy'){
  // Perfil recto y brillante de la primera foto, con terminaciones negras.
  cylinder(.373,.373,3.16,-2.08,material);cylinder(.365,.365,.36,-3.84,trim);
  cylinder(.381,.381,.31,-.34,trim);cylinder(.38,.38,.024,-.52,trim);
  profile([[0,-.18],[.355,-.18],[.354,1.0],[.34,2.6],[.327,3.76],[0,3.76]],material);
  cylinder(.332,.332,.20,3.86,trim);addClip(trim);
  radius=.379;
 } else if(model==='matte'){
  // Tapa mate y barril más redondeado y afinado, con doble anillo oscuro.
  cylinder(.391,.391,2.91,-2.025,material);cylinder(.389,.389,.57,-3.77,trim);
  cylinder(.395,.395,.42,-.37,trim);cylinder(.405,.405,.055,-.62,trim);cylinder(.401,.401,.055,-.12,trim);
  profile([[0,-.12],[.38,-.12],[.385,.6],[.37,1.8],[.31,2.9],[.22,3.62],[.12,3.97],[0,4.04]],material);
  profile([[0,3.5],[.25,3.5],[.18,3.84],[.07,4.10],[0,4.13]],trim);addClip(trim);
  radius=.397;height=2.40;
 } else {
  // Modelo delgado: tapa y grabado a la izquierda, detalles cromados.
  profile([[0,.25],[.28,.25],[.265,2.5],[.235,3.36],[.16,3.72],[.06,4.04],[0,4.08]],material);
  profile([[0,3.72],[.17,3.72],[.13,3.91],[.055,4.15],[0,4.2]],trim);
  cylinder(.286,.286,.13,.17,trim);
  profile([[0,-3.99],[.23,-3.99],[.278,-3.91],[.287,-3.70],[.287,-.2],[.283,.10],[0,.10]],material);
  addClip(trim,-1,true);radius=.294;engravingY=-1.97;height=2.7;
 }
 label=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,128,1,true,-.82,1.64),labelMaterial);label.position.y=engravingY;group.add(label);
}
// Todos los modelos muestran el grabado en la cara frontal, bajo el clip.
const textCanvas=document.createElement('canvas');textCanvas.width=512;textCanvas.height=2048;
const ctx=textCanvas.getContext('2d');const texture=new THREE.CanvasTexture(textCanvas);texture.colorSpace=THREE.SRGBColorSpace;
labelMaterial.map=texture;
buildModel(state.model);
function draw(){
 ctx.clearRect(0,0,512,2048);ctx.save();ctx.translate(256,1024);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=state.colorTexto;
 let size=state.fuente==='cursive'?320:265;const text=state.thumbnail?'':state.texto.trim()||'Tu nombre';
 do{ctx.font=`${state.fuente==='cursive'?'italic ':''}${size}px ${fontFamilies[state.fuente]}`;if(ctx.measureText(text).width<=1880)break;size-=4;}while(size>36);
 ctx.fillText(text,0,state.diseno==='ninguno'?0:-29);
 const decoration={estrellas:'✦   ✦',corazones:'♥   ♥',flores:'✿   ✿',puntos:'•   •'}[state.diseno];
 if(decoration){ctx.font='52px serif';ctx.fillText(decoration,0,85);}ctx.restore();texture.needsUpdate=true;material.color.set(state.color);
 
}
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=compact?1:5.8;controls.maxDistance=80;controls.target.set(0,0,0);
renderer.setClearColor(background,1);
// Enfoque progresivo: al acercar, el centro de órbita pasa del lápiz al grabado.
let overviewDistance=1;
const engravingFocus=new THREE.Vector3(), nextTarget=new THREE.Vector3(), shift=new THREE.Vector3();
function focusEngraving(){
 if(compact)return;
 const distance=camera.position.distanceTo(controls.target);
 const progress=THREE.MathUtils.smoothstep((overviewDistance-distance)/Math.max(.001,overviewDistance-Math.max(controls.minDistance,overviewDistance*.65)),0,1);
 // El centro de la textura está sobre la cara frontal del cilindro.
 group.updateMatrixWorld(true);
 engravingFocus.set(0,label.position.y,label.geometry.parameters.radiusTop);
 group.localToWorld(engravingFocus);
 nextTarget.copy(engravingFocus).multiplyScalar(progress);
 shift.subVectors(nextTarget,controls.target);
 // Trasladar cámara y objetivo juntos conserva la distancia y el ángulo de giro.
 camera.position.add(shift);controls.target.copy(nextTarget);
}

function resize(){
 const box=container,w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight);camera.aspect=w/h;group.position.y=0;
 overviewDistance=Math.max(compact?1:10.5,4.55/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect));controls.target.set(0,0,0);camera.position.set(0,0,overviewDistance);camera.updateProjectionMatrix();renderer.setSize(w,h);controls.update();

}
new ResizeObserver(resize).observe(container);resize();
function animate(){requestAnimationFrame(animate);if(!capturing){controls.update();focusEngraving();}renderer.render(scene,camera);}animate();

return { update(design){state.thumbnail=!!design.thumbnail;if(state.model!==design.model){state.model=design.model;buildModel(state.model);controls.enableDamping=false;controls.reset();resize();controls.update();controls.enableDamping=true;}state.texto=design.text||'Tu nombre';state.fuente=({script:'cursive',serif:'Georgia',sans:'Arial',mono:'monospace'})[design.font];state.color=design.body;state.colorTexto=design.ink;draw();},async capture(){capturing=true;controls.enabled=false;try{if(document.fonts)await document.fonts.ready;draw();renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');}finally{capturing=false;controls.enabled=true;}} };
}
