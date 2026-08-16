# Mi Carro 🚗

Aplicación web responsive, en español, para guardar la ubicación GPS donde
estacionaste tu carro y encontrar el camino de regreso usando Google Maps.
Es una **PWA (Progressive Web App)**: se puede instalar en el celular como
una app normal, con ícono en la pantalla de inicio y funcionamiento offline.

Hecha con **HTML, CSS y JavaScript puro** (sin frameworks ni dependencias).

## Funciones

- Guarda ubicación (latitud, longitud, precisión, fecha, hora y nota opcional).
- Muestra la última ubicación guardada en una tarjeta destacada.
- Botón **"Regresar a mi carro"** que abre Google Maps con la ruta (caminando o en carro).
- Historial completo, ordenado del más reciente al más antiguo, con opción de
  ver en el mapa, navegar hacia ese punto o eliminarlo.
- Botón para eliminar todo el historial (con confirmación).
- Manejo de errores de geolocalización (permiso denegado, tiempo agotado, no disponible).
- Todo se guarda localmente en el navegador (`localStorage`, clave `historialCarro`).
  No se envía ningún dato a servidores externos.
- **Instalable como app de celular** (PWA): ícono propio, pantalla completa
  (sin barra del navegador) y funciona sin conexión gracias a un service worker
  que cachea la app.

## Cómo ejecutarlo con Live Server (VS Code)

1. Abre la carpeta `mi-carro` en Visual Studio Code.
2. Instala la extensión **Live Server** (de Ritwick Dey) desde el
   Marketplace de VS Code, si no la tienes ya.
3. Haz clic derecho sobre `index.html` en el explorador de archivos y
   selecciona **"Open with Live Server"** (o usa el botón "Go Live" en la
   barra inferior).
4. Se abrirá automáticamente en tu navegador, normalmente en
   `http://127.0.0.1:5500`.
5. Acepta el permiso de ubicación cuando el navegador lo solicite.

> **Nota:** la geolocalización requiere un contexto seguro (`localhost` o
> `https`). Al usar Live Server desde `localhost`/`127.0.0.1` esto funciona
> sin problema. Si accedes desde el celular a través de la IP local de tu
> computadora, el navegador podría bloquear la geolocalización por no ser
> un origen seguro (`http://192.168.x.x`); en ese caso usa `localhost` en la
> misma computadora o despliega la app con HTTPS.

## Instalar la app en tu celular (PWA)

La PWA requiere que la app se sirva por `https://` o `localhost` (no funciona
abriendo el archivo directamente ni desde una IP local sin HTTPS). Para
probarla desde el celular, publícala en un hosting gratuito con HTTPS, por
ejemplo **GitHub Pages**, **Netlify** o **Vercel**, arrastrando la carpeta
`mi-carro`. También puedes usar Live Server en la compu y acceder desde el
celular vía un túnel HTTPS (por ejemplo con la extensión de VS Code
"Live Server" combinada con `ngrok`).

**Android (Chrome):**
1. Abre la URL de la app.
2. Aparecerá el botón **"Instalar app"** dentro de la aplicación, o puedes
   tocar el menú (⋮) de Chrome y elegir **"Instalar aplicación"** /
   **"Agregar a pantalla de inicio"**.
3. Confirma. Mi Carro quedará como un ícono más, y abrirá en pantalla completa.

**iPhone (Safari):**
1. Abre la URL de la app en Safari (iOS no soporta el botón automático de instalación).
2. Toca el ícono de **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **"Agregar a pantalla de inicio"** y confirma.

## Estructura del proyecto

```
mi-carro/
├── index.html   # Estructura de la aplicación
├── styles.css   # Estilos (diseño moderno, responsive y accesible)
├── app.js       # Lógica: geolocalización, localStorage, mapas, PWA
├── manifest.json # Metadatos de la PWA (nombre, íconos, colores)
├── sw.js        # Service worker: cachea la app para uso offline
├── icons/       # Íconos de la app en distintos tamaños
└── README.md
```
