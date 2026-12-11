# Nimbus Vault

**Sistema de gestión para planificar, implementar y documentar una infraestructura segura en la nube.**

Caso: **Pink Tape**, tienda de discos (vinilos, cassettes y CDs) que necesita un sistema web seguro en la nube para registrar clientes y pedidos.

<img src="docs/captura.jpg" alt="Panel de resumen de Nimbus Vault" width="860">

| | |
|---|---|
| **Autora** | Taís Cruz · N° de lista 09 |
| **Asignatura** | TI3062 · Gestión de Seguridad de la Información · INACAP |
| **Sistema publicado** | https://ti3062-09-tcruz.pages.dev |
| **Repositorio** | https://github.com/iboooop/ti3062-09 |

---

## Contenido

1. [Qué hace el sistema](#qué-hace-el-sistema)
2. [Secciones](#secciones)
3. [Cómo usarlo](#cómo-usarlo)
4. [Infraestructura del caso](#infraestructura-del-caso)
5. [Estructura del repositorio](#estructura-del-repositorio)
6. [Seguridad y uso responsable](#seguridad-y-uso-responsable)
7. [Créditos](#créditos)

---

## Qué hace el sistema

```mermaid
flowchart LR
    A["Nimbus Vault<br/>sistema de gestión"] -->|"exporta / importa"| B["data/proyecto-09.json"]
    A -->|"genera"| C["Documento técnico PDF"]
    A -->|"publicado en"| D["Cloudflare Pages"]
    A -.->|"documenta"| F
    subgraph F["AWS · VPC-09 10.9.0.0/16"]
        direction LR
        G["web-09<br/>subred pública 10.9.1.0/24"] -->|"3306 solo desde sg-web-09"| H["bd-09<br/>subred privada 10.9.2.0/24"]
    end
```

- **Registra** todo el proyecto: plan de trabajo, problemática, requerimientos, análisis de proveedores cloud, controles NIST SP 800-53 Rev. 5, bitácora de implementación, evidencias, pruebas y evaluación final.
- **Guarda** automáticamente en el navegador y permite exportar o importar los datos como `data/proyecto-09.json`. Al abrir el sitio publicado por primera vez, carga ese archivo.
- **Genera** el documento técnico en PDF a partir de los datos, con una huella SHA-256 para verificar que no cambió.
- **Revisa** el proyecto: avisa qué falta en cada sección, detecta reglas de red inseguras, valida IPs y detecta secretos al pegar salidas de terminal.

---

## Secciones

| # | Sección | Qué contiene |
|---|---|---|
| 1 | Resumen | Avance, controles, pruebas, días para la puesta en marcha y estado del documento |
| 2 | Proyecto | Datos del documento e infraestructura (nombres, IPs, subredes) |
| 3 | Planificación | Hitos y tareas con responsable, fechas, dependencias y estado (carta Gantt) |
| 4 | Problemática | Contexto, impacto, actores, procesos, necesidades y dependencias |
| 5 | Requerimientos | Funcionales y no funcionales |
| 6 | Análisis cloud | Costos por proveedor, matriz de decisión y justificación |
| 7 | Controles NIST | Catálogo SP 800-53 Rev. 5: dónde se aplica cada control, ventajas, advertencias y prueba |
| 8 | Implementación | Topología editable, Security Groups, disponibilidad, respaldo y bitácora |
| 9 | Evidencias | Capturas vinculadas a cada control y prueba |
| 10 | Validación | Pruebas P1–P8 con resultado y hallazgos |
| 11 | Evaluación final | Análisis CIA, riesgos residuales, Gobierno TI y mejoras |
| 12 | Documento y datos | Vista previa del PDF, exportar e importar JSON |

---

## Cómo usarlo

1. Entra a https://ti3062-09-tcruz.pages.dev o abre `sistema-gestion/index.html` en el navegador.
2. Recorre las secciones en orden con el menú lateral. Los cambios se guardan solos.
   - Al trabajar en el propio computador (Chrome o Edge), en **Documento y datos → Carpeta del repositorio** se puede conectar `sistema-gestion/data`: desde ahí `proyecto-09.json` se actualiza solo y basta con hacer commit y push.
3. En **Documento y datos**:
   - **Exportar** descarga `proyecto-09.json` (respaldo del proyecto).
   - **Importar** carga un JSON exportado antes.
   - **Descargar PDF** abre la impresión del documento técnico: en el destino elige "Guardar como PDF".

---

## Infraestructura del caso

| Recurso | Valor |
|---|---|
| VPC | `VPC-09` · `10.9.0.0/16` |
| Subred pública | `10.9.1.0/24` · ruta `0.0.0.0/0` → `IGW-09` |
| Subred privada | `10.9.2.0/24` · solo ruta local, sin IP pública |
| Instancia web | `web-09` · Ubuntu Server · PHP + Apache |
| Instancia base de datos | `bd-09` · Ubuntu Server · MariaDB |
| `sg-web-09` | 80/443 desde Internet · 22 solo desde la IP de administración |
| `sg-bd-09` | 3306 y 22 solo desde `sg-web-09` |

El detalle de la implementación, las pruebas y las evidencias está en el sistema y en el documento técnico.

---

## Estructura del repositorio

```
ti3062-09/
├── sistema-gestion/              → sitio publicado en Cloudflare Pages
│   ├── index.html                → pantalla de inicio
│   ├── escritorio.html           → sistema de gestión
│   ├── css/
│   │   ├── fuentes.css           → fuentes alojadas en el sitio
│   │   ├── temas-base.css        → paletas base
│   │   ├── base.css              → estructura: barra, menú, tarjetas, tablas, formularios
│   │   ├── boveda.css            → panel de resumen, cápsulas y costos
│   │   ├── mosaicos.css          → indicadores y barras de progreso
│   │   ├── rendimiento.css       → optimización, matriz de decisión y catálogo NIST
│   │   ├── secciones.css         → secciones del documento técnico
│   │   ├── topologia.css         → temas, pie y topología editable
│   │   ├── paletas.css           → las 5 paletas del sistema
│   │   ├── escena.css            → fondo animado
│   │   ├── documento.css         → diseño del documento técnico e impresión en A4
│   │   ├── ayuda.css             → globos de ayuda "?"
│   │   └── inicio.css            → pantalla de inicio
│   ├── js/
│   │   ├── datos.js              → datos de ejemplo iniciales
│   │   ├── nucleo.js             → navegación, resumen, planificación y Gantt
│   │   ├── automatiza.js         → plan desde plantilla, tarea rápida, terminal y costos
│   │   ├── visual.js             → colores por tarjeta y progreso
│   │   ├── cloud-nist.js         → análisis cloud y catálogo NIST SP 800-53 Rev. 5
│   │   ├── secciones.js          → secciones 2–12, guardado, JSON, PDF y SHA-256
│   │   ├── topologia.js          → topología editable con análisis en vivo
│   │   ├── carga.js              → carga el proyecto publicado en data/
│   │   ├── documento.js          → arma el documento técnico desde los datos y lo imprime en PDF
│   │   ├── ayuda.js              → ayudas "?" y matriz de prioridad impacto × urgencia
│   │   ├── textos-documento.js   → textos del PDF guardados como datos
│   │   ├── carpeta-repo.js       → escribe proyecto-09.json en la carpeta del repo (Chrome/Edge, local)
│   │   ├── recomendados.js       → controles recomendados por requerimiento y vista NIST por requerimiento
│   │   ├── arranque.js           → router de secciones e inicio
│   │   ├── inicio-tema.js        → aplica el tema guardado en la pantalla de inicio
│   │   ├── inicio.js             → selector de paletas y paso al sistema
│   │   └── inicio.bundle.js      → escena 3D de la pantalla de inicio (incluye three.js, MIT)
│   ├── fonts/                    → archivos .woff2 (SIL Open Font License)
│   └── data/
│       └── proyecto-09.json      → datos del proyecto (exportados desde el sistema)
├── docs/
│   └── captura.jpg               → captura para este README
├── .gitignore                    → excluye credenciales y respaldos
├── .gitattributes
└── README.md
```

Las fuentes se alojan en el propio sitio, así la página no depende de servicios externos.


---

## Seguridad y uso responsable

- El repositorio **no contiene** llaves privadas, contraseñas, secretos MFA ni credenciales de la base de datos. El `.gitignore` excluye `config.php`, llaves y respaldos.
- Las credenciales de la aplicación de la tienda se guardan fuera del código publicado.
- Las evidencias no muestran llaves privadas, códigos QR, secretos TOTP ni códigos de emergencia, y las IPs públicas se ocultan parcialmente.
- El sistema funciona solo en el navegador: no envía los datos del proyecto a ningún servidor.
- Los textos de ejemplo se reemplazan por el contenido real del proyecto a medida que avanza.

---

## Créditos

- Marco de controles: NIST SP 800-53 Rev. 5.
- Biblioteca three.js (licencia MIT) para la escena 3D de la pantalla de inicio.
- Cursor animado "i agree line smiley" de [Cursors-4U.com](https://www.cursors-4u.com/cursor/i-agree-line-smiley), alojado en `sistema-gestion/img/cursor/`.
- Fuentes Mystery Quest, Henny Penny, DotGothic16, Doto, VT323 y Nunito, bajo licencia SIL Open Font License.
