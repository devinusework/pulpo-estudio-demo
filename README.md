# Pulpo Estudio Serigrafía · demo y propuesta

Prototipo **no oficial** de un taller en Xalapa. La demo y la propuesta comercial son páginas separadas. No hay backend, órdenes reales, pagos ni almacenamiento de imágenes personales.

- [Demo del taller](index.html) · [Propuesta comercial](propuesta.html) · [Propuesta en texto](PROPUESTA.md)

## Investigación y decisiones

- [Facebook compartido](https://www.facebook.com/share/1FDnWDciX8/?mibextid=wwXIfr) redirige a [Pulpo Estudio y Taller](https://www.facebook.com/pulpoestudioserigrafia/) en Xalapa. La descripción pública de [Instagram](https://www.instagram.com/pulpo_estudio_serigrafia/) indica serigrafía, sublimación, vinil textil y decorativo, estampado textil y objetos rígidos; también muestra playeras y bolsas en historias destacadas. No se reutilizaron fotos, textos promocionales, logotipo ni reseñas de sus perfiles.
- [Ficha de Pulpo Estudio Serigrafía y Diseño Gráfico](https://exa.ai/library/place/x57y7d2cwkj), [directorio de serigrafía](https://serigrafiaybordados.com.mx/veracruz/serigrafia-y-diseno-grafico/) y [ficha de Estudio y Taller](https://www.marketers1.com/MX/Xalapa/133071680187360/Pulpo-Estudio-y-Taller) respaldan el nombre, la zona, la serigrafía, el corte de vinil y el diseño gráfico. El teléfono +52 228 149 8873 aparece en dos fichas; **no se verificó que reciba WhatsApp**. Otras fichas discrepan en horarios y una registra el número exterior 42 A: confirmar ambos datos.
- Marca visual, muestras, condiciones del cotizador y folios se crearon para la demo. Las prendas del cotizador son opciones ilustrativas, no inventario. No se afirma que Pulpo ofrezca DTF o bordado, ni que tenga clientes, precios o tiempos específicos. No se inventaron testimonios o empresas.

| Referente | Qué problema aborda | Qué facilita aquí | Por qué aporta a la propuesta |
| --- | --- | --- | --- |
| [Lleve la Playera](https://llevelaplayera.com.mx/cotizar/) (México) | El cliente no sabe qué datos mandar. | Servicios y FAQ previas a la cotización. | Reduce consultas básicas y orienta hacia la técnica correcta. |
| [Custom Ink](https://www.customink.com/ndx/) | Es difícil describir cómo se verá el arte. | Vista de playera con logo, color y colocación. | Da una referencia visual antes de autorizar y no exige cuenta. |
| [Printful](https://www.printful.com/design-maker) | No todos tienen software para visualizar su diseño. | Vista previa en el navegador sin compartir el archivo. | El taller sigue aprobando el arte final sin recibir adjuntos inesperados. |
| [RushOrderTees](https://www.rushordertees.com/) | Cantidad y fecha influyen en el presupuesto. | Ahorro por tramo, precio por pieza y prioridad visible. | Ayuda a comparar escenarios sin prometer plazos. |
| Proceso, enlaces de ubicación y folio de muestra | Preguntas repetidas sobre próximos pasos y recolección. | Ver el flujo, abrir Maps y probar un folio sin datos reales. | Se puede medir el interés antes de invertir en seguimiento operativo. |

Referencias de nivel de precio, no cotizaciones comparables punto por punto: [EspiralCreative en Xalapa](https://espiralcreative.com/) publica landing desde $5,900 MXN y sitio profesional desde $12,900 MXN; [OuttaBox en Xalapa](https://outtaboxco.com/servicios/sitios-web/) publicita sitios desde $6,000 MXN. Los precios de la propuesta son orientativos y agregan alcance para cotizador, visualizador o tienda según el plan.

## Verificación y ejecución

Se requiere Node.js 24, Chrome y Python 3 para las comprobaciones. Las páginas no necesitan Node para publicarse.

```sh
npm ci
python3 -m http.server 8000 --bind 127.0.0.1
```

En otra terminal:

```sh
npm test
npm run audit
```

Pruebas en 375 y 1440 px con Chrome real; la navegación al enlace de WhatsApp se intercepta para no contactar al taller. `SCREENSHOT_DIR=.verificacion/capturas npm test` guarda capturas. El auditor escribe cuatro reportes JSON y falla si alguna categoría queda por debajo de 95.

## GitHub Pages

Publicar desde la raíz de `main`. La base del sitio es relativa; al cambiar propietario o nombre del repositorio, actualizar la URL absoluta de `og:image` en las dos páginas. Después, repetir con `SITE_URL=https://<usuario>.github.io/<repo>/ npm test` y `SITE_URL=https://<usuario>.github.io/<repo>/ npm run audit`.

Antes de enviar una versión oficial, sustituir la identidad y las fotografías con autorización, confirmar contacto y ubicación, ajustar tarifas y condiciones, y validar el flujo de pedidos con el taller.
