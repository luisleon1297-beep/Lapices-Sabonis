# SABONIS V10 — EmailJS

Abre la carpeta extraída en VS Code y ejecuta `npx.cmd --yes http-server . -p 5500 -c-1` o Live Server. Abre http://localhost:5500/index.html. No necesita package.json. Para GitHub Pages sube todos los archivos.

El carrito conserva la clave de V7 y se comparte entre páginas del mismo origen. Modelos, estilos y zoom no cambiaron. El envío utiliza la API oficial de EmailJS y los tres identificadores públicos de la cuenta, en envio-pedido.js. El destinatario se fija en la plantilla de EmailJS, no en el navegador. No se utiliza clave privada.

La plantilla debe incluir numero_pedido, fecha, nombre_cliente, correo_cliente, telefono_cliente, total_lapices, total_galvanos, total_unidades, detalle_pedido y observaciones. Para mantener saltos de línea, usa un bloque con white-space: pre-wrap alrededor de {{detalle_pedido}} en el editor HTML si está disponible. Mantén To Email fijo en tu Hotmail y Reply To en {{correo_cliente}}. El plan gratuito no envía PNG adjuntos: el botón Descargar diseños del pedido crea un HTML local con las imágenes PNG y sus datos, que se puede abrir o compartir manualmente. No se suben imágenes a servicios externos.

Prueba: agrega ambos tipos de productos, completa datos propios y escribe PRUEBA en observaciones. Envía desde cualquiera de las páginas. Si EmailJS acepta el envío, revisa Email History y tu bandeja de Hotmail, incluido spam. Después de una respuesta exitosa de EmailJS, se eliminan las cantidades enviadas del carrito compartido. Si falla el envío, se conserva el carrito. Descarga el respaldo de diseños antes de enviar. Galvanos ofrece únicamente tipografía clásica y moderna; los diseños manuscritos previamente guardados se conservan para no alterar pedidos existentes. Si hay error, revisa los identificadores y las restricciones de origen en EmailJS. No reenvíes sin verificar el buzón. Antes de publicar, configura protección antispam y orígenes permitidos según las opciones de tu cuenta; no habilites CAPTCHA sin integrarlo al formulario.

La prueba automatizada simula la API; no se envió un correo real desde este entorno.

V10: Galvanos usa el mismo formulario de cliente que Lápices (estructura, etiquetas, campos, validación y estados). Se conserva el carrito compartido y la configuración EmailJS.


## V16 – Escudo PDI
Frente fotográfico con grabado editable, contorno trazado y base de madera texturizada. Solo se modifica el modelo PDI. Prueba visual WebGL pendiente (navegador de pruebas bloqueó la navegación local).
