# Notas de la migración (frontend viejo → frontend nuevo)

Este documento resume qué se hizo al fusionar `Project.zip` (backend +
frontend viejo) y `project-punks.zip` (frontend nuevo) en este único repo.

## Qué se eliminó y por qué

- **`frontend/` viejo completo** (el que venía dentro de `Project.zip`):
  usaba imágenes de Dicebear en vez del contrato real, el botón "mint" era
  un `console.log` de mentira, y el propio usuario lo describió como
  "deprecado, lleno de errores". Se sustituyó por completo por el frontend
  de `project-punks.zip`.
- **`app/`, `components/` y `lib/` en la raíz de `project-punks.zip`**:
  eran restos de scaffolding de v0.dev/Next.js (un `app/globals.css` con un
  tema distinto al que realmente usa la app, y una copia duplicada de
  `Button` y `utils.ts`). Ni `index.html` ni `vite.config.ts` los
  referencian — el build real solo usa `src/`. Se confirmó corriendo
  `tsc -b` y `vite build`: compilan limpio sin esos archivos.
- **`pnpm-lock.yaml`**: el resto del proyecto (backend) usa npm, así que se
  regeneró `package-lock.json` con npm para mantener un único gestor de
  paquetes en todo el repo. También se quitó del `package.json` del
  frontend un bloque `"pnpm": { "overrides": {...} }` que no tiene efecto
  fuera de pnpm.
- **`frontend/src/store/punk-ownership.ts`**: un store de Zustand que
  simulaba ownership de punks localmente, pero que ningún componente
  importaba — código muerto que quedó de una iteración anterior del
  frontend nuevo.
- **`artifacts/`, `cache/`, `node_modules/` de ambos proyectos**: son
  siempre regenerables (`npm install`, `npx hardhat compile`), no aportan
  nada versionados y solo pesan.

## Qué se corrigió (bugs reales encontrados)

El `frontend/src/lib/contracts/ProjectPunks.ts` de `project-punks.zip` traía
una ABI **escrita a mano**, con dos nombres de función equivocados respecto
al contrato real:

| En el frontend nuevo (incorrecto) | Nombre real en el contrato |
|---|---|
| `tokenDNA` | **`_tokenDNA`** (el getter de un mapping público conserva el guion bajo del nombre de la variable) |
| `getEyebrowType` | **`getEyeBrowType`** (con B mayúscula) |

Se detectó compilando el contrato real (`ProjectPunks.sol` +
`ProjectPunksADN.sol`) con `solc` y comparando la ABI generada contra la
que traía el frontend. Con los nombres viejos, esas dos llamadas al
contrato habrían fallado en tiempo de ejecución (revert por función
inexistente) — es decir, la galería no habría podido mostrar ni la DNA ni
la ceja de ningún punk.

Se corrigió en:
- `frontend/src/lib/contracts/ProjectPunks.ts` — **reemplazado por la ABI
  real compilada** (48 entradas: funciones + eventos + errores custom de
  OpenZeppelin), en vez de la versión escrita a mano.
- `frontend/src/hooks/use-owned-punks.ts` — llamada a `_tokenDNA` en vez de
  `tokenDNA`.
- `frontend/src/hooks/use-punk-traits.ts` — mapeo a `getEyeBrowType` en vez
  de `getEyebrowType`.

También se completó `PROJECT_PUNKS_ADDRESS`, que en `project-punks.zip`
venía como placeholder (`0x0000000000000000000000000000000000000000`), con
la dirección real del último despliegue en Sepolia encontrada en
`backend/ignition/deployments/chain-11155111/deployed_addresses.json`:
`0xE20ede17a13BFE29135a57975c64Ecdc03a846B8`.

## Qué se dejó igual (a propósito)

- Toda la lógica de los contratos Solidity — **no se tocó nada** del
  backend más allá de limpiar carpetas regenerables.
- La arquitectura del frontend nuevo (rutas, hooks, componentes,
  `NetworkGuard`, Zustand) — se respetó tal cual, solo se corrigieron los
  dos nombres de función y se quitó el store muerto.
- `backend/scripts/export-contract-to-frontend.ts` sigue apuntando a
  `../frontend/src/lib/contracts/ProjectPunks.ts` — como en este repo
  `backend/` y `frontend/` son carpetas hermanas, esa ruta relativa sigue
  siendo válida sin cambios.

## Validación hecha antes de entregar

- Se compiló `ProjectPunks.sol` + `ProjectPunksADN.sol` con `solc` 0.8.28
  standalone para extraer la ABI real y confirmar los nombres de función.
- Se corrió `npm install` en `frontend/` y luego `npx tsc -b --noEmit`:
  **sin errores de tipos**.
- Se corrió `npx vite build`: **build de producción exitoso** (los únicos
  warnings son de anotaciones `/*#__PURE__*/` en dependencias de terceros —
  RainbowKit/Reown —, no relacionados con el código propio del proyecto).
- No se pudo correr `npx hardhat compile` en este entorno porque el
  sandbox donde se hizo la migración bloquea la descarga del binario de
  `solc` que hace Hardhat (no es un problema del código); en tu máquina con
  internet normal debería compilar sin problema — es exactamente el mismo
  contrato que ya se validó por fuera.
