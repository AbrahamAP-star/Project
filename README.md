# Project Punks

Colección NFT generativa (ERC-721 + ERC721Enumerable) en Ethereum. Cada punk
tiene una "DNA" pseudoaleatoria calculada on-chain al mintear, que determina
sus atributos visuales (renderizados vía [avataaars.io](https://avataaars.io)).

Monorepo con dos paquetes independientes:

```
Project/
├── backend/   Contratos Solidity (Hardhat 3 + viem)
└── frontend/  dApp en React 19 + Vite + wagmi + RainbowKit
```

## Puesta en marcha rápida

### Backend

```bash
cd backend
npm install
npx hardhat compile
npx hardhat test
```

Para desplegar en Sepolia necesitas configurar `SEPOLIA_RPC_URL` y
`SEPOLIA_PRIVATE_KEY` (ver `backend/README.md`). Tras desplegar, exporta la
ABI + dirección al frontend con:

```bash
npx hardhat run scripts/export-contract-to-frontend.ts
```

Esto sobreescribe `frontend/src/lib/contracts/ProjectPunks.ts` automáticamente.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Estado actual (ver `docs/` para el detalle completo)

- Contrato desplegado en **Sepolia**: `0xE20ede17a13BFE29135a57975c64Ecdc03a846B8`
- El frontend puede **leer** punks (galería, atributos, balance) pero **no
  tiene todavía un botón de mint conectado al contrato** — es el siguiente
  paso natural de desarrollo.
- Carpeta `docs/` contiene el contexto completo del proyecto, pensado para
  subir a los "Project files" de Claude y seguir trabajando desde ahí.

## Historial de esta versión

Este repo es el resultado de fusionar un backend de Hardhat ya maduro con un
frontend nuevo (React + wagmi + RainbowKit, con shadcn/ui) que reemplaza a un
frontend anterior descartado por estar incompleto y desconectado del
contrato real. Detalles de la migración en `docs/04-migracion.md`.
