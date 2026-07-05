# Frontend — Arquitectura

## Ubicación

`frontend/` — proyecto Vite + React 19 + TypeScript independiente.

Este es el frontend **nuevo** (reemplazó a uno anterior descartado — ver
`docs/04-migracion.md`).

## Stack

- **Vite 8** + `@vitejs/plugin-react`, alias `@` → `src/`.
- **wagmi 2 + viem** para leer el contrato; **RainbowKit 2** para conectar
  wallet (tema oscuro personalizado, acento naranja `#E07A5F`).
- **TanStack Query** (requerido por wagmi para cachear las lecturas).
- **react-router-dom 7**, dos rutas: `/` (Home) y `/gallery` (Gallery).
- **Zustand** para estado de UI local (sin persistencia).
- **Tailwind CSS 4** (config inline vía `@theme` en `src/index.css`, sin
  archivo `tailwind.config.js` separado) + componentes **shadcn/ui** (estilo
  `base-nova`) ya generados a mano en `src/components/ui/`.

## Estructura

```
frontend/src/
├── App.tsx              Router + layout (TopBar + <main> + footer)
├── main.tsx              Entry point
├── providers.tsx          WagmiProvider + QueryClientProvider + RainbowKitProvider
├── index.css              Tailwind + variables de tema (dark por defecto)
├── config/
│   ├── wagmi.ts            getDefaultConfig de RainbowKit (Sepolia + Mainnet)
│   └── networks.ts         Fuente única de verdad: qué redes soporta la UI
│                            y en cuáles hay contrato desplegado
├── lib/
│   ├── contracts/ProjectPunks.ts   ABI real + dirección desplegada (auto-generado)
│   ├── avataaars.ts          Generador 100% client-side de un "punk de muestra"
│   │                         (para Home, sin contrato ni wallet)
│   ├── token-uri.ts          Decodifica el tokenURI base64 del contrato
│   └── utils.ts              cn() (clsx+tailwind-merge) + shortenAddress()
├── hooks/
│   ├── use-owned-punks.ts    Lee los punks que posee la wallet conectada
│   └── use-punk-traits.ts    Lee los atributos individuales de una DNA dada
├── store/
│   └── ui-store.ts           seed del punk de muestra en Home + tokenId expandido en Gallery
├── components/
│   ├── layout/top-bar.tsx     Logo, nav, resumen de wallet, ConnectButton
│   ├── guards/network-guard.tsx  Decide qué mostrar según red conectada
│   ├── punk/                  PunkImage, PunkAttributes, PunkCard, OwnedPunksGrid, DemoPunk
│   └── ui/                    Componentes shadcn/ui (button, card, badge, alert, tooltip, skeleton)
└── pages/
    ├── home-page.tsx           Hero + punk de muestra generado client-side
    └── gallery-page.tsx        Galería real (o demo si no hay wallet/contrato)
```

## Flujo de datos: Galería

1. `GalleryPage` envuelve el contenido en `NetworkGuard`.
2. `NetworkGuard` (en `components/guards/network-guard.tsx`) decide:
   - Sin wallet conectada → renderiza children con `contractAddress = null`.
   - Wallet en red no soportada → alerta "Red no soportada".
   - Wallet en red soportada pero sin contrato desplegado ahí (ej. Mainnet
     hoy) → alerta "Contrato no disponible en {red}".
   - Wallet en red soportada **con** contrato → pasa la dirección real.
3. Si no hay `contractAddress` → se muestra `<DemoPunk />` (un punk fijo,
   solo lectura, generado client-side, seed `424242`).
4. Si hay `contractAddress` → `<OwnedPunksGrid contractAddress={...} />` usa
   el hook `useOwnedPunks`:
   1. `balanceOf(address)` → cuántos punks tiene.
   2. `tokenOfOwnerByIndex(address, i)` por cada índice → tokenIds (batch con
      `useReadContracts`).
   3. Por cada tokenId, batch de `tokenURI(tokenId)` + `_tokenDNA(tokenId)` →
      metadata (nombre/imagen) + DNA.
5. Cada `<PunkCard>` es clicable: al expandirse, llama a `usePunkTraits`
   (lazy — solo pide los `get*Type(dna)` on-chain cuando la tarjeta está
   abierta) para mostrar los atributos individuales.

## Flujo de datos: Home

Totalmente client-side, sin contrato ni wallet: `traitsFromSeed(seed)` genera
un set de atributos pseudoaleatorios (PRNG `mulberry32`, **distinto y más
simple que la lógica on-chain** — es solo para dar una vista previa vistosa,
no pretende replicar el algoritmo del contrato) y `avataaarsUrl(traits)`
arma la URL de imagen. El botón "Generar otro" solo cambia la seed en
Zustand.

## ⚠️ Lo que falta: no hay mint conectado

Ni la página Home ni Gallery tienen un botón que llame a `mint()` en el
contrato (`useWriteContract`). El proyecto anterior tampoco lo tenía (era un
`console.log` de mentira). **Esto es el hueco funcional más importante a
día de hoy** — ver `docs/00-overview.md` → "Próximos pasos".

## Convenciones a mantener

- Todo texto de la interfaz visible al usuario está en **español**; los
  comentarios de código y nombres de variables están en **inglés**. Sigue
  ese mismo patrón al añadir código nuevo.
- Los hooks que golpean el contrato siempre reciben `contractAddress` como
  parámetro explícito (nunca lo leen ellos mismos de un store global) — así
  quedan agnósticos a la red activa; quien los llama (normalmente un
  componente bajo `NetworkGuard`) decide la dirección.
- Las lecturas batched usan `useReadContracts` de wagmi (una sola ronda de
  RPC en vez de N hooks `useReadContract` sueltos).
