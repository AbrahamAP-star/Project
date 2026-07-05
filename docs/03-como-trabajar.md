# Cómo trabajar en este proyecto

## Instalación

```bash
# Backend
cd backend
npm install

# Frontend (en otra terminal / después)
cd frontend
npm install
```

No hay workspaces de npm/pnpm compartidos: son dos `node_modules`
independientes.

## Comandos frecuentes

### Backend (`backend/`)

| Comando | Qué hace |
|---|---|
| `npx hardhat compile` | Compila los contratos |
| `npx hardhat test` | Corre los tests (`node:test` + viem) |
| `npx hardhat ignition deploy --network sepolia ignition/modules/ProjectPunks.ts` | Despliega en Sepolia |
| `npx hardhat run scripts/export-contract-to-frontend.ts` | Regenera `frontend/src/lib/contracts/ProjectPunks.ts` con la ABI + dirección actuales |

### Frontend (`frontend/`)

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `http://localhost:3000` |
| `npm run build` | Type-check (`tsc -b`) + build de producción con Vite |
| `npm run preview` | Sirve el build de producción localmente |

## Cuándo regenerar la ABI del frontend

Cualquier cambio en `backend/contracts/*.sol` (nueva función, cambio de
firma, etc.) requiere:

```bash
cd backend
npx hardhat compile
npx hardhat run scripts/export-contract-to-frontend.ts
```

antes de que el frontend pueda usar esos cambios — el archivo
`frontend/src/lib/contracts/ProjectPunks.ts` **no se actualiza solo**.

## Variables de entorno

- **Backend:** `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY` (configuration
  variables de Hardhat — no van en un `.env` plano por defecto, usa
  `npx hardhat keystore set <NOMBRE>` o expórtalas como env vars).
- **Frontend:** `VITE_WALLETCONNECT_PROJECT_ID` (opcional — sin ella usa un
  placeholder `"PROJECT_PUNKS_DEMO"` que funciona para desarrollo local pero
  conviene reemplazar antes de producción real, con un projectId propio de
  [WalletConnect Cloud](https://cloud.reown.com)).

## Al pedirle ayuda a Claude en este proyecto

Con los archivos de `docs/` como contexto, puedes pedir cosas como:

- "Implementa el botón de mint en la página Home, conectado al contrato."
- "Añade una página de detalle para un punk por tokenId."
- "El getter se llama `_tokenDNA`, no lo vuelvas a escribir sin el guion bajo."
- "Decide qué hacer con `hairColor`/`hatColor`/`facialHairType`: ¿los
  integramos a la imagen o los descartamos del contrato en la próxima
  versión?"

Y Claude ya sabrá, sin tener que releer todo el código:
- Que el mint no está conectado en la UI todavía.
- Los nombres exactos de las funciones del contrato (incluyendo las trampas
  como `_tokenDNA` y `getEyeBrowType`).
- Que `NetworkGuard` es el punto central para decidir qué mostrar según red.
- Que Home es 100% client-side y Gallery es 100% on-chain.
