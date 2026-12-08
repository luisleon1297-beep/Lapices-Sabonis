import {totalItems,mutateCart} from './carrito.js?v=7';
export const EMAILJS = Object.freeze({service_id:'service_ahn8jq7',template_id:'template_12en6dx',user_id:'r1qww1dADIURI6YkW'});
const models={golden:'Clásico dorado',glossy:'Brillante con detalles negros',matte:'Mate con detalles negros',slim:'Delgado con detalles plateados'};
const colors={black:['Negro','#eadba5'],blue:['Azul','#f4e4bd'],red:['Rojo','#f4e4bd'],white:['Blanco','#35332e']};
const fonts={script:'Cursiva elegante / Manuscrita',serif:'Clásica serif',sans:'Moderna sans serif',mono:'Máquina de escribir'};
export function describe(i,n){
 const lines=[`Diseño ${n+1} — ${i.type==='galvano'?('Galvano '+({escudo:'Escudo clásico',cristal:'Circular cristal',pdi:'Escudo PDI'}[i.model]||'Escudo clásico')):'Bolígrafo personalizado'}`,`Cantidad: ${i.quantity}`];
 if(i.type==='galvano')lines.push(`Institución: ${i.institution||"—"}`,`Cargo o grado: ${i.rank}`,`Nombre: ${i.name}`,`Dedicatoria: ${i.message}`,`Firma: ${i.sign}`,`Tipografía: ${fonts[i.font]}`,`Color del grabado: ${i.ink}`);
 else lines.push(`Modelo: ${models[i.model]}`,`Texto exacto: ${i.text}`,`Tipografía: ${fonts[i.font]}`,`Color: ${colors[i.color][0]}`,`Color del grabado: ${colors[i.color][1]}`,'Cara del grabado: Frontal bajo el clip');
 return lines.join('\n');
}
export function makeParams(order,customer,reference){
 if(!order.length)throw Error('El carrito está vacío.');
 if(!customer.name.trim()||!customer.phone.trim()||!customer.email.trim())throw Error('Completa los datos del cliente.');
 const detail=order.map(describe).join('\n\n');
 return {numero_pedido:reference,fecha:new Date().toLocaleString('es-CL',{timeZone:'America/Santiago'}),nombre_cliente:customer.name,correo_cliente:customer.email,telefono_cliente:customer.phone,total_lapices:totalItems(order.filter(i=>i.type==='lapiz')),total_galvanos:totalItems(order.filter(i=>i.type==='galvano')),total_unidades:totalItems(order),detalle_pedido:detail,observaciones:customer.note||'Sin comentarios',name:customer.name,time:new Date().toLocaleString('es-CL'),message:detail};
}
let busy=false;
export async function submitOrder(order,customer){
 if(busy)throw Error('Ya hay un envío en curso.');
 const reference=`SB-${Date.now().toString(36).toUpperCase()}`;
 const sent=order.map(i=>({...i}));
 const params=makeParams(sent,customer,reference);busy=true;
 try{
 const response=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...EMAILJS,template_params:params})});
 if(!response.ok)throw Error(`EmailJS (${response.status}): ${(await response.text()).slice(0,250)}. El carrito se conserva.`);
 // Remove only quantities included in the accepted request, retaining newly added designs.
 const identity=i=>JSON.stringify([i.type,i.model,i.institution,i.text,i.color,i.rank,i.name,i.message,i.sign,i.font,i.ink,i.imageSnapshot]);
 try{mutateCart(items=>{for(const item of sent){let remaining=item.quantity;const key=identity(item);for(let n=0;n<items.length&&remaining>0;){if(identity(items[n])!==key){n++;continue;}const count=Math.min(remaining,items[n].quantity);items[n].quantity-=count;remaining-=count;if(!items[n].quantity)items.splice(n,1);else n++;}}});}
 catch{return `Pedido ${reference} aceptado por EmailJS, pero no se pudo actualizar el carrito. No reenvíes el pedido; revisa el correo y elimina manualmente los artículos enviados.`;}
 return `Pedido ${reference} enviado correctamente a través de EmailJS. Los productos enviados se eliminaron del carrito. ¡Gracias por tu pedido!`;
 }finally{busy=false;}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function downloadOrder(order){
 if(!order.length)throw Error('El carrito está vacío.');
 const html='<!doctype html><html lang="es"><meta charset="utf-8"><title>Diseños SABONIS</title><style>body{font:16px Arial;max-width:850px;margin:40px auto;padding:16px}article{border-bottom:1px solid #aaa;padding:20px 0;break-inside:avoid}img{max-width:100%;max-height:420px}pre{white-space:pre-wrap;font:inherit}</style><h1>SABONIS — Respaldo de diseños</h1>'+order.map((i,n)=>`<article><pre>${esc(describe(i,n))}</pre>${/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(i.imageSnapshot)?`<img alt="Diseño ${n+1}" src="${i.imageSnapshot}">`:''}</article>`).join('')+'</html>';
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='SABONIS-disenos.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
