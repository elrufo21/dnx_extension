# SGO DXN Capture

Extension Chrome/Edge para enviar una venta visible en DXN OBS al formulario web de SGO.

## Instalar

1. Abrir `chrome://extensions`.
2. Activar `Developer mode`.
3. Clic en `Load unpacked`.
4. Seleccionar esta carpeta: `C:\Users\User\Desktop\desarrollo_dnx\sgo_dnx_extension`.

## Uso

1. Abrir el comprobante/venta en `https://obs6.dxn2u.com`.
2. Clic en `Enviar a SGO`.
3. La extension enfoca una pestaña SGO abierta y carga los productos.
4. Si no hay una pestaña SGO abierta, abre `http://localhost:5173/sales/html_capture/new`.

Si el front usa otro puerto, cambiar `SGO_URL` en `background.js`.
