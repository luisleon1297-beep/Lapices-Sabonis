import {createPenPreview} from "./pen-preview.js?v=5.1";
import {submitOrder,downloadOrder} from "./envio-pedido.js?v=12";
import {CART_KEY,loadCart,summary,mutateCart} from "./carrito.js?v=7";
"use strict";

// Correo que recibe los pedidos mediante EmailJS; no requiere credenciales SMTP.
// No coloques contraseñas de correo ni claves privadas en JavaScript.
const CONFIG = Object.freeze({ maxCantidad: 999, correoPedidos: "luis_leonleon@hotmail.com" });
const MODELS = Object.freeze({
  golden: {name:"Clásico dorado"},
  glossy: {name:"Brillante con detalles negros"},
  matte: {name:"Mate con detalles negros"},
  slim: {name:"Delgado con detalles plateados"}
});
const COLORS = Object.freeze({
  black: { name: "Negro", body: "#101213", ink: "#eadba5" },
  blue: { name: "Azul", body: "#163c79", ink: "#f4e4bd" },
  red: { name: "Rojo", body: "#9e2030", ink: "#f4e4bd" },
  white: { name: "Blanco", body: "#eeeae2", ink: "#35332e" }
});
const FONTS = Object.freeze({
  script: { name: "Cursiva elegante", family: '"Segoe Script", "Sabonis Manuscrita", cursive', style: "italic" },
  serif: { name: "Clásica serif", family: 'Georgia, "Times New Roman", serif', style: "normal" },
  sans: { name: "Moderna sans serif", family: 'Arial, Helvetica, sans-serif', style: "normal" },
  mono: { name: "Máquina de escribir", family: '"Courier New", monospace', style: "normal" }
});
const $ = (id) => document.getElementById(id);
const preview = createPenPreview($("canvas3d"));
const textInput = $("engraving-input");
const fontSelect = $("font-select");
const quantityInput = $("quantity");
const designForm = $("design-form");
const orderForm = $("order-form");
let cart = [];
let sending = false;
let capturing = false;
let toastTimer;
function refresh(){try{cart=loadCart();}catch(e){notify('No se pudo abrir el carrito: '+e.message);}}
function changeCart(fn){try{cart=mutateCart(fn);clearStatus();renderCart();return true;}catch(e){notify(e.message);return false;}}
refresh();
window.addEventListener('storage',e=>{if(e.key===CART_KEY||e.key===null){refresh();renderCart();}});
window.addEventListener('pageshow',()=>{refresh();renderCart();});
function getDesign() {
  return { model: designForm.elements.modelo.value, text: textInput.value.trim(), font: fontSelect.value, color: designForm.elements.color.value, quantity: Number(quantityInput.value) };
}
function notify(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, 3500);
}
function updatePreview() {
  const design = getDesign();
  const color = COLORS[design.color];
  const font = FONTS[design.font];
  preview.update({...design, body:color.body, ink:color.ink});
  $("font-sample").style.fontFamily = font.family;
  $("font-sample").style.fontStyle = font.style;
  $("font-sample").textContent = design.text || "El arte de escribir";
  $("font-label").textContent = font.name;
  $("color-label").textContent = color.name;
  $("model-label").textContent = MODELS[design.model].name;
  $("char-count").textContent = `${textInput.value.length} / 32`;
  textInput.setCustomValidity(textInput.value && !design.text ? "Escribe un nombre o mensaje; no solo espacios." : "");
}
function clearStatus() { $("order-status").hidden = true; }
function renderCart() {
  const container = $("cart-items");
  container.replaceChildren();
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("cart-count").textContent = total;
  $("order-total").textContent = summary(cart);
  $("send-order").disabled = cart.length === 0 || sending;
  if (!cart.length) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.append("Aún no tienes diseños.", document.createElement("br"));
    const link = document.createElement("a");
    link.href = "#personalizar";
    link.textContent = "Personaliza tu primer lápiz";
    empty.append(link, " y agrégalo aquí.");
    container.append(empty);
    return;
  }
  cart.forEach((item, index) => {
    const article = document.createElement("article");
    article.className = "cart-item";
    if(item.type==='galvano'){
      const img=document.createElement('img');img.src=item.imageSnapshot;img.alt='Galvano personalizado';img.className='mixed-thumb';
      const details=document.createElement('div');details.className='item-details';
      const title=document.createElement('p');title.className='item-title';title.textContent=item.name;
      const meta=document.createElement('p');meta.className='item-meta';meta.textContent='Galvano '+({escudo:'Escudo clásico',cristal:'Circular cristal',pdi:'Escudo PDI'}[item.model]||'Escudo clásico')+' · '+item.rank;
      const actions=document.createElement('div');actions.className='item-actions';
      const q=document.createElement('input');q.type='number';q.min=1;q.max=999;q.value=item.quantity;q.className='cart-quantity';q.setAttribute('aria-label','Cantidad de galvano');q.onchange=()=>{const v=Number(q.value);if(!Number.isInteger(v)||v<1||v>999){q.value=item.quantity;return;}changeCart(a=>{a[index].quantity=v;});};
      const edit=document.createElement('a');edit.className='text-button';edit.href='galvanos.html';edit.textContent='Ir a Galvanos';
      const remove=document.createElement('button');remove.type='button';remove.className='text-button remove-button';remove.textContent='Eliminar';remove.onclick=()=>changeCart(a=>a.splice(index,1));
      actions.append(q,edit,remove);details.append(title,meta,actions);article.append(img,details);container.append(article);return;
    }
    const marker = document.createElement("span");
    marker.className = "item-color";
    marker.style.setProperty("--item-color", COLORS[item.color].body);
    marker.setAttribute("aria-hidden", "true");
    const details = document.createElement("div");
    details.className = "item-details";
    const title = document.createElement("p");
    title.className = "item-title";
    title.textContent = item.text;
    title.style.fontFamily = FONTS[item.font].family;
    title.style.fontStyle = FONTS[item.font].style;
    const meta = document.createElement("p");
    meta.className = "item-meta";
    meta.textContent = `${MODELS[item.model].name} · ${COLORS[item.color].name} · ${FONTS[item.font].name}`;
    const actions = document.createElement("div");
    actions.className = "item-actions";
    const label = document.createElement("label");
    label.htmlFor = `cart-quantity-${index}`;
    label.textContent = "Cantidad";
    const quantity = document.createElement("input");
    quantity.id = label.htmlFor;
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = String(CONFIG.maxCantidad);
    quantity.value = item.quantity;
    quantity.required = true;
    quantity.className = "cart-quantity";
    quantity.disabled = sending;
    quantity.addEventListener("change", () => {
      const value = Number(quantity.value);
      if (!Number.isInteger(value) || value < 1 || value > CONFIG.maxCantidad) {
        quantity.value = item.quantity;
        notify(`La cantidad debe ser un entero entre 1 y ${CONFIG.maxCantidad}.`);
        return;
      }
      changeCart(a=>{a[index].quantity=value;});
    });
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "text-button";
    edit.textContent = "Usar este diseño";
    edit.disabled = sending;
    edit.setAttribute("aria-label", `Usar el diseño ${item.text} en el personalizador`);
    edit.addEventListener("click", () => {
      designForm.elements.modelo.value=item.model;
      textInput.value = item.text; fontSelect.value = item.font; quantityInput.value = item.quantity;
      designForm.elements.color.value = item.color;
      updatePreview(); $("personalizar").scrollIntoView({behavior:"smooth"});
      notify("Diseño cargado. Personalízalo y agrégalo como otro diseño.");
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button remove-button";
    remove.textContent = "Eliminar";
    remove.disabled = sending;
    remove.setAttribute("aria-label", `Eliminar el diseño ${item.text}`);
    remove.addEventListener("click", () => { if(changeCart(a=>a.splice(index,1)))notify("Diseño eliminado."); });
    actions.append(label, quantity, edit, remove);
    details.append(title, meta, actions);
    article.append(marker, details);
    container.append(article);
  });
}

designForm.addEventListener("input", updatePreview);
designForm.addEventListener("change", updatePreview);
$("qty-minus").addEventListener("click", () => { quantityInput.value = Math.max(1, (Number(quantityInput.value) || 1) - 1); });
$("qty-plus").addEventListener("click", () => { quantityInput.value = Math.min(CONFIG.maxCantidad, (Number(quantityInput.value) || 1) + 1); });
$("open-cart").addEventListener("click", () => { $("pedido").scrollIntoView({behavior:"smooth"}); });
designForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || capturing) return;
  updatePreview();
  if (!designForm.reportValidity()) return;
  const design = getDesign();
  if (!design.text || !Number.isInteger(design.quantity) || design.quantity < 1 || design.quantity > CONFIG.maxCantidad) return;
  capturing = true;
  const fields = [...designForm.elements];
  fields.forEach(field => field.disabled = true);
  try { design.imageSnapshot = await preview.capture(); }
  catch { notify("No se pudo capturar el diseño. Vuelve a intentarlo."); return; }
  finally { capturing = false; fields.forEach(field => field.disabled = false); }
  design.type='lapiz';
  if(!changeCart(items=>{
    const existing=items.find(item=>item.type==='lapiz'&&item.model===design.model&&item.text===design.text&&item.font===design.font&&item.color===design.color);
    if(existing){if(existing.quantity+design.quantity>999)throw Error('Máximo 999 unidades por diseño.');existing.quantity+=design.quantity;existing.imageSnapshot=design.imageSnapshot;}
    else{if(items.length>=10)throw Error('Máximo 10 diseños por pedido.');items.push(design);}
  }))return;
  notify(`${design.quantity === 1 ? "Lápiz añadido" : `${design.quantity} lápices añadidos`}. Puedes agregar otro diseño o revisar tu pedido.`);
});

function setStatus(message, type) {
  const status = $("order-status");
  status.textContent = message;
  status.className = `status-${type}`;
  status.hidden = false;
}
orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || !orderForm.reportValidity()) return;
  if (!cart.length) { setStatus("Agrega al menos un diseño antes de enviar tu pedido.", "error"); return; }
  const customer={name:$("customer-name").value.trim(),email:$("customer-email").value.trim(),phone:$("customer-phone").value.trim(),note:$("customer-note").value.trim()};
  if (!customer.name || !customer.phone) { setStatus("Completa tu nombre y teléfono.", "error"); return; }
  if ($("website").value) return;
  if (location.protocol === "file:") { setStatus("Abre la página publicada en GitHub Pages o usa un servidor local.", "error"); return; }
  sending=true; renderCart(); setStatus("Enviando pedido…", "info");
  try { refresh(); setStatus(await submitOrder(cart,customer), "success"); }
  catch(error){setStatus(`No se pudo confirmar el envío: ${error.message}. Revisa el correo antes de reintentar.`, "error");}
  finally{sending=false;refresh();renderCart();}
});

$("download-order").onclick=()=>{try{refresh();downloadOrder(cart);}catch(e){setStatus(e.message,"error");}};
updatePreview(); renderCart();
if (document.fonts) document.fonts.ready.then(updatePreview);
