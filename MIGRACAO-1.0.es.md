# Migrar de la 0.7 a la 1.0

[Português](MIGRACAO-1.0.md) · [English](MIGRACAO-1.0.en.md)

La 1.0 pasa la API de `@celke/kole-react` al inglés: componentes, props,
valores de prop, clases CSS, tokens, claves de los textos y la clave guardada
en el navegador. El comportamiento es el mismo; la lista completa está en el
[CHANGELOG](CHANGELOG.es.md#100).

El cambio lo hace `kole-migrate`, que viene en el paquete. Lee el código de la
app con los tipos de la 0.7 para saber qué es de kole: el `rotulo` de un
`<Botao>` pasa a `label`, pero un campo `rotulo` de los datos de la propia app
queda como está.

Tiempo estimado: unos minutos para el script y de minutos a una hora para lo
que lista para revisar a mano, según el tamaño de la app.

## Antes de empezar

- La app debe estar en la **0.7** (`npm install @celke/kole-react@0.7`),
  funcionando, con typecheck y build pasando. Si viene de una versión más
  antigua, suba primero a la 0.7 y siga su CHANGELOG.
- Una rama solo para la migración, sin cambios pendientes: el script reescribe
  los archivos en su lugar, y el `git diff` es la revisión.
- Node 18 o más reciente.
- **App que también usa `kole-laravel`** (Inertia + Blade): migre los dos
  juntos, con kole-react 1.0.1 o más nueva (la primera con los nombres de
  `kole-laravel` en la tabla) y `kole-laravel` 1.0. La misma ejecución de
  `kole-migrate` cambia React y las vistas Blade; después, actualice los dos
  paquetes. kole-laravel 0.x sigue con las clases `lp-` y la clave
  `lp-preferencias`: con él, las pantallas Blade perderían el estilo y el
  tema elegido. Lo que cambia en el lado Blade está en el CHANGELOG de
  `kole-laravel`.
- El script usa el TypeScript de la propia app. En una app solo con
  JavaScript, incluya TypeScript en el `npx`:
  `npx -p @celke/kole-react@1 -p typescript kole-migrate`.

## Paso a paso

En la raíz de la app (donde está el `package.json`):

```sh
# 1. simulación: lista cada cambio, archivo por archivo, sin grabar nada
npx -p @celke/kole-react@1 kole-migrate

# 2. aplica (con informe en JSON, útil en una app grande)
npx -p @celke/kole-react@1 kole-migrate --write --report kole-migrate.json

# 3. solo ahora cambia la versión instalada
npm install @celke/kole-react@1

# 4. segunda pasada, ya con la 1.0: lo que la app arma por su cuenta
npx kole-migrate --types --write

# 5. TypeScript señala lo que quedó
npx tsc --noEmit
npm run build
```

1. **Simulación.** Lea el resumen del final (`N change(s) in M file(s)`) y la
   lista **To check by hand**. Si aparece `could not resolve
   @celke/kole-react`, la 0.7 no está instalada en la app: instálela y ejecute
   de nuevo (sin ella el script solo cambia clases, tokens e imports).
2. **Aplicar.** Ejecute con `--write`. Revise el `git diff` como si fuera un PR.
3. **Revisar a mano** los elementos listados (vea la tabla de abajo).
4. **Instalar la 1.0** solo después del paso 2: el script necesita los tipos
   de la 0.7.
5. **Segunda pasada.** Con los tipos de la 1.0, `kole-migrate --types` lee los
   errores del typecheck y cambia, según la tabla, lo que la app arma por su
   cuenta y entrega a kole después: claves de listas y objetos sin tipo (también
   dentro de `.map` y de funciones de la app), las lecturas de esas claves
   (`o.valor` → `o.value`), valores de texto y los tipos propios de la app
   (`type Tono = 'ok' | 'err'`). Ejecútela sin `--write` para ver antes. También
   lista lo que necesita una decisión suya (vea la tabla de abajo).
6. **Typecheck y build.** Lo que quede es un cambio que ninguna de las pasadas
   alcanzó. El nombre nuevo está en la tabla
   `node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json`.
7. **Abrir las pantallas.** Mire sobre todo:
   - páginas de `Form` y de `Tabs` con `page`: el encabezado pasó a ser la
     misma tarjeta del `PageHeader` de los listados;
   - el tema, la densidad y el idioma elegidos antes se mantienen (la 1.0
     convierte la clave antigua `lp-preferencias` en `kl-preferences`);
   - el CSS de la propia app que apunta a clases o tokens de kole.

Opciones de `kole-migrate`:

| Opción | Qué hace |
| --- | --- |
| `[carpetas…]` | Dónde buscar (por defecto: la carpeta actual). En un monorepo, pase la carpeta de la app. |
| `--write` | Graba los cambios. Sin ella, es solo una simulación. |
| `--report archivo.json` | Guarda en JSON los cambios (`files`: línea, tipo, de → a) y lo que hay que revisar (`toCheck`). |
| `--table archivo.json` | Usa otra tabla de nombres. |
| `--types` | Segunda pasada, con la 1.0 instalada (paso 5). |
| `--quiet` | Muestra solo el resumen. |

El script recorre `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`,
`.scss`, `.sass`, `.less`, `.html` y `.blade.php`, e ignora `node_modules`,
`dist`, `build`, `vendor`, `coverage`, `.next`, `.nuxt`, `storage` y las
carpetas que empiezan con punto.

## Qué revisar a mano

| Mensaje del script | Qué hacer |
| --- | --- |
| `class built at runtime` | Clase armada en tiempo de ejecución (`'lp-btn--' + cor`). El script cambió la base; revise que los valores que completan la clase también cambiaron (`'kl-btn--' + color`, con `primary`, `secondary`…). |
| `class with the lp- prefix not found in the table` | Clase `lp-` que no existe en kole 1.0: es de la propia app (renómbrela si quiere) o fue eliminada. |
| `dataset key of a kole attribute` | `el.dataset.cor` en un elemento de kole pasa a `el.dataset.color`. Si el elemento es de la app, déjelo como está. |
| `inline theme script` | El script del `<head>` que evita el parpadeo del tema: genérelo de nuevo con `initialThemeScript()` de la 1.0 (vea el README, "Tema sem piscar ao abrir"). |
| `saved preferences key` | Código de la app que lee `lp-preferencias` directamente del `localStorage`: pase a leer `kl-preferences`, con valores en inglés (`{ theme: 'dark', density: 'compact', language }`). |
| `string with escapes` | Texto con escapes que el script no reescribe con seguridad: cámbielo a mano. |
| `the app's type X changed` | (`--types`) Un tipo de la app (`type Tono = 'ok' \| 'err'`) pasó a usar los valores de kole. Confirme que esos valores no vienen de un backend o base de datos; si vienen, deshaga y convierta donde el valor llega a kole. |
| `value typed outside a named union of the app` | (`--types`) Un valor con el tipo escrito en el propio campo o que viene de fuera, quizás del backend (un estado `'concluida'` usado como `state` del `Message`). Conviértalo en la app: `state: m.state === 'erro' ? 'error' : 'done'`. |
| `type error left` | (`--types`) Error de tipo que la segunda pasada no resolvió. |
| `Blade component not in the table: check the kole-laravel 1.0 name` | Solo en apps Laravel: un `<x-kole::…>` que no existe en `kole-laravel` (error de escritura o componente de la propia app con el prefijo `kole`). Revise el nombre en el README de `kole-laravel`. |

Casos que el script no señala, pero que el typecheck o el uso revelan:

- **`onChange` nativo junto con `aoMudar`** en un `CampoTexto` o
  `CampoTextarea`: tras el cambio, los dos pasan a ser `onChange`. Deje solo
  uno; en la 1.0 el `onChange` recibe el valor.
- **react-hook-form con `register`** en `TextField`, `TextareaField` o
  `CheckboxField`: use `Controller`, porque el `onChange` nativo dejó de
  aceptarse.
- **`key` como prop**: `Table` usa `getRowKey`, `SearchField` y `CardList`
  usan `getKey`, `AmountsProvider` usa `storageKey`.
- **Textos de la biblioteca (`messages`)** armados fuera del objeto que se pasa
  al proveedor y entregados después: las claves y los marcadores (`{nome}` →
  `{name}`) cambiaron.
- **Objetos que la app recibe de fuera ya armados** (una respuesta de la API
  pasada directo como `options`): las claves vienen del backend, así que
  convierta en la app (`docs.map((d) => ({ value: d.id, label: d.nome }))`).

## Con un asistente de IA

Después del paso 5, si quedan pendientes o errores de typecheck, pegue este
pedido en un asistente que tenga acceso al código de la app:

```text
Estoy migrando esta app de @celke/kole-react 0.7 a 1.0 (API en inglés).
kole-migrate ya se ejecutó con --write y con --types --write; el informe está en kole-migrate.json
(pendientes en el campo toCheck) y la tabla de nombres en
node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json.

Para cada pendiente del informe y cada error de `npx tsc --noEmit`:
1. Busca el nombre antiguo en la tabla (exports, campos, literais, classes,
   tokens, mensagens, placeholders, estados) y usa el nombre nuevo.
2. Cambia solo lo que es de kole: props, valores de prop, clases `lp-` y tokens
   de kole, y claves de `messages`. No renombres datos, variables ni textos de
   la app.
3. En TextField/TextareaField/CheckboxField con react-hook-form `register`,
   pasa a `Controller`.
4. No cambies el comportamiento ni los textos mostrados.
Al final, ejecuta `npx tsc --noEmit` y el build, y lista lo que quedó para que
yo decida.
```

## Si algo sale mal

El script no toca nada fuera de los archivos de la app y solo graba con
`--write`: `git checkout .` deshace todo. Los problemas con la tabla o el
script se pueden reportar en las issues del repositorio, con el fragmento de
código y la línea del informe.
