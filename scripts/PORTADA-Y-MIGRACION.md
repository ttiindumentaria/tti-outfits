# Portada institucional y entrada de TTi Uno

Implementado únicamente en local. No se publicaron cambios ni se modificaron enlaces externos.

## Entradas

| Pantalla | Local | Producción, después de aprobar y publicar |
|---|---|---|
| Portada de marca | http://localhost:3001/ | https://outfits.tetelestai.com.ar/ |
| Inicio completo de TTi Uno | http://localhost:3001/tti-uno | https://outfits.tetelestai.com.ar/tti-uno |

Iniciar con `python scripts/servir-local.py --port 3001`. Este servidor resuelve las dos rutas de la misma forma que las reglas locales preparadas en vercel.json. No hace falta instalar paquetes.

## Archivos

- `index.html`: nueva portada blanca con sus cinco accesos y contenido aprobado.
- `tti-uno/index.html`: documento anterior conservado íntegramente; se añadió base `/` para mantener los recursos compartidos. Se actualizó la referencia inicial de la guía del modal, de un archivo inexistente a `img/remera.jpg`.
- `css/portada.css`, `js/portada.js`: estilos aislados, atribución y compatibilidad de anclas.
- `assets/brand/`: logos originales de TETELESTAI y TTi Uno e Inter regular/negrita, obtenidos de la referencia aprobada; no se redibujaron los logos ni se usa una tipografía de reemplazo para la marca.
- `vercel.json`: reglas de `/tti-uno` y `/tti-uno/`, manteniendo los encabezados existentes.
- `js/fiestas.js`, `css/ambiente.css`: se vuelve a permitir la rutina original de fuegos artificiales en Navidad dentro de TTi Uno. La nueva portada no carga estos estilos ni scripts.
- `scripts/servir-local.py`, `scripts/probar-portada.mjs`: vista local y verificación de rutas, recursos y atribución.

Los algoritmos de cálculo, los archivos de las prendas, las fotografías, los módulos del probador y las claves de guardado local no se cambiaron. El guardado sigue usando el mismo origen del navegador: cambiar la ruta no lo reinicia.

## Compatibilidad y atribución

La app previa no interpretaba parámetros de producto ni UTM. Su enlace profundo operativo era `/#outfit`. Ese enlace ahora conserva todos sus parámetros y ancla y pasa a `/tti-uno#outfit`. Se mantienen también otras anclas en el documento de la app. Los accesos nuevos sin ancla, incluso con parámetros de producto, abren siempre el inicio completo.

La tienda usa por defecto la atribución de la referencia: `utm_source=instagram&utm_medium=bio&utm_campaign=tti_bio`. Si llega una fuente explícita, se reemplaza la atribución con sus UTM, sin repetir claves ni conservar Instagram por error. El acceso interno a TTi Uno conserva los UTM y no introduce filtros por producto.

## Comprobaciones locales

- `node scripts/probar-portada.mjs`: rutas, cinco destinos, UTM, compatibilidad de anclas y existencia de recursos HTML/CSS/JS.
- `node scripts/probar-modelo-unico.mjs --assets`: 35 fotografías, 176 combinaciones de prendas y 4224 estados con accesorios.
- Prueba real en navegador de portada, clic a TTi Uno, ingreso directo y recarga, fuegos cargados, cuatro calculadoras, edición de prendas/accesorios, guardado tras recarga y regreso calculadora/probador.
- Resultados de muestra: clásica 54 cm → L; oversize 63 cm → L; jogger 46 cm → 42; bermuda 46 cm → 46.
- Revisadas las vistas de celular y escritorio. Los cinco destinos de la portada coinciden con los solicitados; no se enviaron mensajes ni se cambiaron perfiles externos.

## Publicación sin interrupciones (pendiente de aprobación)

1. Aprobar las dos vistas locales y los recorridos de compra/cálculo.
2. Publicar juntos la portada, `/tti-uno`, recursos y reglas de rutas. No cambiar aún enlaces en la tienda o redes.
3. Comprobar en el dominio real `/`, `/tti-uno`, recarga directa y `/#outfit`, además de imágenes, calculadores y guardado. El entorno local no sustituye esta validación en Vercel.
4. Actualizar primero un enlace de prueba en Tiendanube hacia `/tti-uno` y comprobar la llegada al inicio completo.
5. Después migrar las demás fichas (clásicas, manga larga, oversize, joggers, bermudas), packs, guías y banners al mismo `/tti-uno`, sin anclas ni calculadores específicos. Revisar también emails y campañas, solo tras autorización.
6. Cambiar la bio de Instagram y TikTok al dominio raíz institucional. Usar UTM propios por red; mantener los destinos reales de WhatsApp y redes.
7. Conservar la compatibilidad de anclas anteriores y revisar errores antes de retirar cualquier enlace histórico.

Hasta completar el punto 3 no se migra ningún enlace externo. Si la publicación presenta problemas, conservar los enlaces externos y volver al despliegue anterior completo.
