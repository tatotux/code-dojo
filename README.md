# code-dojo · Práctica de código de tatotux.dev

Ejercicios gratis para aprender a programar desde cero, en JavaScript y Python
(y más lenguajes después). Es un sitio estático: **no hay servidor que ejecute
código, no hay base de datos y no hay cuentas.** El código de cada persona corre
en su propio navegador y su progreso queda en ese navegador.

## Cómo funciona

- **Ejercicios:** archivos en `site/exercises/`, en este repositorio público.
  Agregar un ejercicio es abrir un pull request.
- **JavaScript:** corre en un Web Worker nuevo por cada intento. Si se pasa de
  3 segundos (por ejemplo, un ciclo infinito), la página lo termina.
- **Python:** corre con [Pyodide](https://pyodide.org) (Python compilado a
  WebAssembly) dentro de un Web Worker. Se carga una sola vez (unos 12 MB) y se
  reutiliza. Si un intento se pasa de 5 segundos, se interrumpe.
- **Resultados amables:** cada prueba dice qué se esperaba, qué devolvió el
  código, en qué línea estuvo el error y una explicación sencilla (por ejemplo,
  "¿usaste print en vez de return?").
- **Progreso:** en `localStorage` del navegador. Sin correo, sin contraseña.
- **Idiomas:** la interfaz y los enunciados están en español e inglés.

## Probarlo en tu computadora

Necesitas Node 20 o más nuevo.

```bash
npm run setup      # descarga Pyodide desde npm a site/vendor/pyodide (una vez)
npm run dev        # http://localhost:8788 con las mismas cabeceras que en producción
npm run validate   # revisa todos los ejercicios y corre las soluciones
npm test           # prueba el arnés con errores típicos de principiantes
```

## Estructura

```
site/                    ← lo que se publica (carpeta de salida en Cloudflare Pages)
  index.html, app.js     ← la página
  i18n.js                ← textos y explicaciones de errores (es/en)
  md.js                  ← Markdown → DOM, sin HTML (no se puede inyectar código)
  runner.js              ← crea los workers, mide el tiempo y corta
  runner/                ← los workers y los arneses de pruebas
  exercises/             ← los ejercicios
  vendor/pyodide/        ← Pyodide (se descarga con npm run setup, no va en git)
  _headers               ← cabeceras de seguridad para Cloudflare Pages
solutions/               ← soluciones de referencia (no se publican)
scripts/                 ← validar, probar, servidor local, descargar Pyodide
```

## Formato de un ejercicio

Cada ejercicio es una carpeta `site/exercises/NNN-nombre/`:

| Archivo | Qué tiene |
|---|---|
| `exercise.json` | Nivel, títulos, nombre de la función por lenguaje y las pruebas |
| `README.es.md`, `README.en.md` | El enunciado en español e inglés |
| `starter.js`, `starter.py` | El código con el que empieza la persona |
| `solutions/NNN-nombre/solution.js`, `.py` | La solución (fuera de `site/`, no se publica) |

Ejemplo de `exercise.json` para un ejercicio con función:

```json
{
  "id": "003-es-par",
  "level": 1,
  "title": { "es": "¿Es par?", "en": "Is it even?" },
  "languages": ["javascript", "python"],
  "kind": "function",
  "function": { "javascript": "esPar", "python": "es_par" },
  "tests": [
    { "args": [4], "expected": true },
    { "args": [0], "expected": true, "hint": { "es": "El cero también es par.", "en": "Zero is even too." } }
  ]
}
```

Para los primeros ejercicios, donde se aprende a mostrar texto, se usa
`"kind": "stdout"` y cada prueba dice qué texto debe mostrarse:
`{ "stdout": "Hola, mundo" }`.

- `level`: 1 Primeros pasos, 2 Básico, 3 Intermedio, 4 Avanzado, 5 Experto.
- `args` y `expected` son JSON, así sirven igual para todos los lenguajes.
- `hint` es opcional y aparece cuando esa prueba falla.
- Los enunciados aceptan Markdown sencillo: títulos, listas, citas, código y
  enlaces `https`. Nunca HTML.

### Agregar un ejercicio

1. Copia una carpeta parecida y cambia el número y el nombre.
2. Escribe el enunciado, el código inicial y la solución en cada lenguaje.
3. Corre `npm run index` y `npm run validate`.
4. Abre un pull request. GitHub Actions valida todo de nuevo.

## Seguridad

La idea central: **no hay nada en un servidor que se pueda atacar.** Son
archivos estáticos en Cloudflare, y el único código que corre es el de cada
persona, en su propio navegador.

Qué se hizo:

- **Sin backend, sin base de datos, sin cuentas, sin secretos.** No hay
  contraseñas que robar ni datos de usuarios que filtrar.
- **El código de la persona corre en un Web Worker**, que no tiene acceso a la
  página, las cookies ni el `localStorage`. Además, la política de seguridad de
  los workers (`connect-src 'self'`) no les deja enviar datos a otros sitios.
- **Política de seguridad de contenido (CSP) estricta en la página:** solo
  scripts de este mismo sitio, nada de `eval`, nada de iframes, y no se puede
  incrustar la página en otro sitio (`frame-ancestors 'none'`).
- **Trusted Types:** el navegador bloquea cualquier intento de meter HTML con
  `innerHTML`, y solo se pueden crear workers desde las dos URLs de `runner/`.
- **Los enunciados nunca se convierten en HTML.** `md.js` crea los elementos con
  `textContent`, así que un `<script>` en un enunciado se ve como texto.
- **Nadie ve el código de otra persona.** No hay enlaces para compartir código,
  así que nadie puede preparar un enlace que haga correr algo en el navegador
  de otra persona.
- **Pyodide se sirve desde el mismo sitio**, con versión fija y descargado del
  registro oficial de npm (que verifica la integridad del paquete). No depende
  de un CDN de terceros.
- **Aislamiento entre orígenes (COOP/COEP)** para poder interrumpir Python sin
  recargarlo, y cabeceras como `nosniff`, `no-referrer` y `Permissions-Policy`
  que apaga cámara, micrófono y ubicación.
- **Límites:** tiempo por intento y tamaño máximo de la salida, para que un
  ciclo infinito o un `print` sin fin no congelen la pestaña.

Qué **no** puede hacer un atacante:

- Entrar a un servidor o a una base de datos: no existen.
- Robar cuentas o datos de usuarios: no hay.
- Usar la página para correr código en el navegador de otra persona.
- Inyectar scripts con un enunciado o un título.

Qué **sí** podría pasar, y cómo cuidarse:

- **Que alguien tome tu cuenta de GitHub o de Cloudflare.** Es el riesgo más
  real. Usa llaves de acceso (passkeys) o 2FA en ambas.
- **Que se acepte un pull request malicioso.** Protege la rama `main` (pull
  request obligatorio, revisión tuya y validación en verde) y revisa cada cambio
  a `site/*.js`, `site/runner/` y `site/_headers` con más cuidado que un
  ejercicio nuevo.
- **Que alguien haga trampa con su progreso.** Puede, pero solo se engaña a sí
  mismo: no hay ranking ni premios.
- **Ataques de tráfico (DDoS).** Los absorbe Cloudflare; un sitio estático no
  tiene servidor que se caiga.

Si algún día se agregan rankings, cuentas o compartir código, esto cambia y
hay que volver a revisar la seguridad.

## Agregar más lenguajes

Cada lenguaje necesita: un worker en `site/runner/`, un arnés que reciba el
código y el `exercise.json` y mande los mismos mensajes (`test_start`,
`test_result`, `done`, etc.), su extensión en `app.js` y `scripts/validate.mjs`,
y los archivos `starter.*` y `solution.*` de cada ejercicio.

Opciones que corren en el navegador (WebAssembly), de más fácil a más difícil:

| Lenguaje | Cómo | Peso aprox. | Comentario |
|---|---|---|---|
| TypeScript | Transpilar a JS (sucrase o esbuild-wasm) y usar el worker de JS | 0,2–10 MB | El más fácil |
| SQL | sql.js o SQLite oficial en WebAssembly | 1 MB | Excelente para principiantes |
| Lua | wasmoon | 0,3 MB | Liviano |
| Ruby | ruby.wasm | 25–40 MB | Funciona bien, pesado |
| PHP | php-wasm | 10–20 MB | Funciona, pesado |
| C / C++ | clang compilado a WebAssembly | 30+ MB | Lento la primera vez |
| Java, Go, Rust, C# | Compiladores en WebAssembly (CheerpJ, TinyGo, etc.) | Muy pesados | Mejor con un runner externo |

**Runner externo (Judge0, Piston, etc.):** soporta cualquier lenguaje, pero
significa tener un servidor que ejecuta código de desconocidos. Eso trae lo
que querías evitar: aislar cada ejecución (contenedores con gVisor o
Firecracker), límites de CPU y memoria, límites por persona (por ejemplo con
Turnstile), costos mensuales y vigilar abusos como minería de criptomonedas.
Recomiendo quedarse en el navegador mientras se pueda, y si un lenguaje lo
exige, ponerlo en un dominio aparte y sin ningún secreto.

## Publicar en Cloudflare Pages

Recomiendo un subdominio, por ejemplo `practica.tatotux.dev`: queda separado
del sitio principal, así nada de la práctica puede tocar lo de tatotux.dev.

1. En Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** y elige
   `tatotux/code-dojo`.
2. Build command: `npm run build`. Output directory: `site`. Variable de
   entorno `NODE_VERSION` = `22`.
3. En el proyecto: **Custom domains → Set up a custom domain** →
   `practica.tatotux.dev`. Como el dominio ya está en Cloudflare, el registro
   DNS se crea solo.
4. Cada cambio en `main` se publica solo, y cada pull request tiene su propia
   URL de vista previa para revisarlo antes.
5. Revisa las cabeceras en producción con
   `curl -sI https://practica.tatotux.dev/ | grep -i content-security`.

Si prefieres una ruta como `tatotux.dev/practica`, la página usa rutas
relativas y funciona bajo una subcarpeta, pero hay que copiar `site/` dentro
del proyecto del sitio principal (y unir los `_headers`) o poner un Worker que
redirija esa ruta. El subdominio es más simple y más seguro.

## Licencia

MIT. Ver `LICENSE`.
