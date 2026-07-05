# Project Punks — Visión general

> Este archivo (y los demás en `docs/`) están escritos para que Claude (u otro
> asistente) entienda el proyecto completo sin necesidad de leer todo el
> código fuente. Súbelos a "Project files" en Claude Projects y trabaja desde
> ahí.

## Qué es

Project Punks es una colección NFT generativa en Ethereum:

- Es un **ERC-721 + ERC721Enumerable** (OpenZeppelin 5.x) con `maxSupply = 100`.
- Al llamar a `mint()`, el contrato calcula una **DNA pseudoaleatoria**
  (`uint256`, derivada de `keccak256(tokenId + minter)`) y la guarda por
  token.
- Esa DNA se decodifica en atributos (tipo de ojos, ropa, cabello, etc.) que
  se usan para construir una URL de imagen en `https://avataaars.io`.
- `tokenURI()` devuelve metadata JSON en Base64 (`data:application/json;base64,...`)
  con `name`, `description` e `image`, **100% on-chain**, sin servidor ni IPFS.

## Stack

| Capa      | Tecnología |
|-----------|------------|
| Contratos | Solidity 0.8.28, Hardhat 3 (`@nomicfoundation/hardhat-toolbox-viem`), OpenZeppelin 5.6 |
| Tests     | `node:test` + `viem` (TypeScript, no Foundry aunque hay soporte instalado) |
| Deploy    | Hardhat Ignition, red Sepolia |
| Frontend  | React 19 + Vite 8 + TypeScript, wagmi 2 + viem + RainbowKit 2, TanStack Query, Zustand, Tailwind 4 + shadcn/ui (estilo "base-nova"), react-router-dom |

## Estructura del monorepo

```
Project/
├── backend/     Hardhat: contratos, tests, scripts de deploy y export de ABI
├── frontend/    dApp Vite/React que consume el contrato
└── docs/        Este contexto (para Claude Projects)
```

Son dos paquetes npm **independientes** (cada uno con su propio
`package.json`/`node_modules`), no un monorepo con workspaces. Se instalan y
corren por separado (`cd backend && npm install`, `cd frontend && npm install`).

## Dirección desplegada

- **Red:** Sepolia (chainId 11155111)
- **Contrato `ProjectPunks`:** `0xE20ede17a13BFE29135a57975c64Ecdc03a846B8`
- No está desplegado en Mainnet todavía (el frontend ya contempla esa red,
  pero con `contractAddress: null` — ver `docs/02-frontend.md`).

## Flujo end-to-end (cómo encajan las piezas)

1. `backend/contracts/ProjectPunks.sol` (+ `ProjectPunksADN.sol`) definen el
   contrato.
2. Se compila y despliega con Hardhat Ignition
   (`backend/ignition/modules/ProjectPunks.ts`).
3. `backend/scripts/export-contract-to-frontend.ts` lee la ABI compilada
   (`backend/artifacts/...`) y la dirección desplegada
   (`backend/ignition/deployments/chain-11155111/deployed_addresses.json`),
   y genera automáticamente
   `frontend/src/lib/contracts/ProjectPunks.ts` con `PROJECT_PUNKS_ADDRESS`
   y `ProjectPunksAbi`.
4. El frontend usa esa ABI vía wagmi (`useReadContract`/`useReadContracts`)
   para leer punks, balance y atributos. **Importante: hoy el frontend solo
   lee. No hay todavía un flujo de mint (`useWriteContract`) conectado en la
   UI** — ver "Próximos pasos" más abajo y `docs/02-frontend.md`.

## Estado actual / qué funciona

✅ Contrato compilado, testeado y desplegado en Sepolia.
✅ Frontend conecta wallet (RainbowKit), detecta red, muestra alertas si la
   red no es soportada o el contrato no está desplegado ahí.
✅ Galería: lee los punks que posee la wallet conectada (`balanceOf` →
   `tokenOfOwnerByIndex` → `tokenURI` + `_tokenDNA` en batch con
   `useReadContracts`) y muestra sus atributos individuales bajo demanda.
✅ Home: genera un "punk de muestra" 100% client-side (sin contrato, sin
   wallet) para dar una vista previa atractiva antes de conectar.

## Próximos pasos (lo más obvio a construir)

1. **Mint UI real**: un botón "Mint" que llame a `mint()` vía
   `useWriteContract` de wagmi, maneje el estado de la transacción
   (pendiente/confirmada/error) y refresque la galería al confirmar.
2. **Manejo de `maxSupply` agotado**: deshabilitar el botón de mint y avisar
   cuando `totalSupply() >= maxSupply()`.
3. Decidir qué hacer con `getFacialHairType`, `getHairColor` y `getHatColor`
   del contrato: existen y son legibles, pero **no se usan** en
   `paramsURI()` (la imagen no los incluye) ni en el frontend. O se integran
   a la imagen/atributos, o se documentan como reservados para el futuro.
4. Posible: página de detalle de un punk por `tokenId` (deep link,
   compartible), aparte de la tarjeta expandible en la galería.
5. Mainnet: cuando se despliegue ahí, solo hay que correr el script de
   export apuntando al deployment de mainnet y actualizar
   `frontend/src/config/networks.ts`.

Ver `docs/01-backend.md` para el detalle de contratos y `docs/02-frontend.md`
para la arquitectura del frontend.
