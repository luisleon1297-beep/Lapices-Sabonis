// Shared cart for both pages, scoped to this browser and origin.
export const CART_KEY='sabonis-pedido-unificado-v7';
export const MAX_DESIGNS=10;
const legacy=['sabonis-pedido-v5','sabonis-galvanos-v1'];
const valid=i=>i && Number.isInteger(i.quantity)&&i.quantity>=1&&i.quantity<=999&&typeof i.imageSnapshot==='string'&&i.imageSnapshot.startsWith('data:image/png;base64,')&&(i.type==='galvano'?['rank','name','message','sign','font','ink'].every(k=>typeof i[k]==='string')&&i.name.trim()&&['serif','sans','script'].includes(i.font)&&/^#[a-f0-9]{6}$/i.test(i.ink):i.type==='lapiz'&&typeof i.text==='string'&&i.text.trim()&&['golden','glossy','matte','slim'].includes(i.model)&&['script','serif','sans','mono'].includes(i.font)&&['black','blue','red','white'].includes(i.color));
function parse(key){const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[];}
export function loadCart(){
 const stored=localStorage.getItem(CART_KEY);
 if(stored!==null)return parse(CART_KEY).filter(valid);
 const items=[...parse(legacy[0]).map(i=>({...i,type:'lapiz'})),...parse(legacy[1]).map(i=>({...i,type:'galvano',imageSnapshot:i.image}))].map(({image,...i})=>i).filter(valid);
 if(items.length){ // Free legacy space before copying; restore originals if the write fails.
  const backups=legacy.map(k=>localStorage.getItem(k));
  try{legacy.forEach(k=>localStorage.removeItem(k));localStorage.setItem(CART_KEY,JSON.stringify(items));}
  catch(e){legacy.forEach((k,n)=>{if(backups[n]!==null)try{localStorage.setItem(k,backups[n]);}catch{}});throw e;}
 }
 return items;
}
export function saveCart(items){
 if(!items.every(valid))throw Error('Hay un diseño inválido en el pedido.');
 try{localStorage.setItem(CART_KEY,JSON.stringify(items));}catch{throw Error('No hay espacio para guardar el carrito. Elimina un diseño y vuelve a intentar.');}
 return items;
}
export function totalItems(items){return items.reduce((n,i)=>n+i.quantity,0);}
export function summary(items){const p=totalItems(items.filter(i=>i.type==='lapiz')),g=totalItems(items.filter(i=>i.type==='galvano'));return `${p} ${p===1?'lápiz':'lápices'} · ${g} ${g===1?'galvano':'galvanos'} · ${items.length} ${items.length===1?'diseño':'diseños'}`;}
export function mutateCart(fn){const items=loadCart();fn(items);return saveCart(items);}
