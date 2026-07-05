# Backend — Contratos y Hardhat

## Ubicación

`backend/` — proyecto Hardhat 3 independiente (su propio `package.json`).

```
backend/
├── contracts/
│   ├── ProjectPunks.sol       Contrato principal (ERC721 + Enumerable)
│   └── ProjectPunksADN.sol    Lógica de DNA y catálogos de atributos
├── test/ProjectPunks.ts       Tests de integración (node:test + viem)
├── ignition/
│   ├── modules/ProjectPunks.ts
│   └── deployments/chain-11155111/   Estado de despliegue en Sepolia
├── scripts/
│   ├── deploy.ts                     Deploy simple con viem (red de ejemplo)
│   └── export-contract-to-frontend.ts  Genera el archivo de contrato del frontend
├── hardhat.config.ts
├── Flattened.sol               Contrato "aplanado" (útil para verificar en Etherscan)
├── CLAUDE.md / AGENTS.md       Instrucciones para agentes de código (skills de Hardhat)
└── .claude/ , .agents/         Skills locales de Hardhat/viem para Claude Code
```

## `ProjectPunks.sol`

```solidity
contract ProjectPunks is ERC721, ERC721Enumerable, ProjectPunksADN {
    uint256 public maxSupply = 100;
    mapping(uint256 => uint256) public _tokenDNA;   // getter público: _tokenDNA(tokenId)

    function mint() external {
        require(_currentId < maxSupply, "Max supply reached");
        uint256 tokenId = _currentId++;
        _tokenDNA[tokenId] = PseudoRandom(tokenId, msg.sender);
        _safeMint(msg.sender, tokenId);
    }

    function imageByDNA(uint256 _dna) public view returns (string memory);
    function tokenURI(uint256 tokenId) public view override returns (string memory);
}
```

Puntos clave:

- **`mint()` es gratuito y sin límite por wallet** — cualquiera puede mintear
  hasta que se agoten los 100 tokens. No hay `payable`, no hay allowlist.
- `_tokenDNA` es un **mapping público**: Solidity genera automáticamente un
  getter llamado **`_tokenDNA(uint256) → uint256`** (con el guion bajo
  incluido, porque el nombre del getter es idéntico al nombre de la
  variable). Esto es fácil de olvidar — el frontend anterior lo tenía mal
  escrito como `tokenDNA` (sin guion bajo) y ya está corregido.
- `tokenURI()` arma el JSON de metadata a mano con `abi.encodePacked` y lo
  codifica en Base64 — todo on-chain, sin llamadas externas.
- `_baseURI()` devuelve `"https://avataaars.io/"`; `imageByDNA()` arma la URL
  final concatenando los query params de cada atributo.

## `ProjectPunksADN.sol` — cómo se decodifica la DNA

La DNA es un `uint256` (hash keccak256). Se parte en "secciones" de 2 dígitos
decimales cada una, leídas con `_getDNASection(dna, section)`, y cada
sección se usa como índice (con `% length`) sobre un array de strings
predefinido:

| Getter                | Sección | Catálogo (`_xxx.length`) |
|------------------------|---------|---------------------------|
| `getAccessoriesType`   | 0       | 7 accesorios |
| `getClotheColor`       | 2       | 15 colores |
| `getClotheType`        | 4       | 9 tipos |
| `getEyeType`            | 6       | 12 tipos |
| `getEyeBrowType`        | 8       | 12 tipos — **ojo: "EyeBrow" con B mayúscula**, no `getEyebrowType` |
| `getFacialHairColor`    | 10      | 8 colores |
| `getFacialHairType`     | 12      | 6 tipos — **no se usa en `paramsURI()` ni en el frontend actualmente** |
| `getHairColor`          | 14      | 10 colores — **tampoco se usa hoy** |
| `getHatColor`           | 16      | 15 colores — **tampoco se usa hoy** |
| `getGraphicType`        | 18      | 11 gráficos |
| `getMouthType`          | 20      | 12 tipos |
| `getSkinColor`          | 22      | 7 tonos |
| `getTopType`            | 24      | 34 peinados/sombreros |

`paramsURI()` (la función que arma la imagen) solo usa 10 de estos 13
getters: `accessoriesType, clotheColor, clotheType, eyeType, eyebrowType,
facialHairColor, graphicType, mouthType, skinColor, topType`. Los otros tres
(`facialHairType`, `hairColor`, `hatColor`) existen y son legibles on-chain,
pero no afectan la imagen ni se muestran en la UI — es un detalle a decidir
en el roadmap (ver `docs/00-overview.md`).

`PseudoRandom(tokenId, minter)` es **determinista y explícitamente marcada
como "no apta para producción real"** en un comentario del propio contrato
(no usa una fuente de aleatoriedad segura tipo VRF). Vale la pena tenerlo en
cuenta si en algún momento importa la impredecibilidad real del rasgo.

## ABI real (compilada)

La ABI completa y correcta (48 entradas: funciones, eventos, errores custom
de OpenZeppelin) ya está embebida y sincronizada en
`frontend/src/lib/contracts/ProjectPunks.ts`. Si modificas los contratos,
regenera ese archivo así:

```bash
cd backend
npx hardhat compile
npx hardhat run scripts/export-contract-to-frontend.ts
```

(el script asume que `frontend/` es un hermano de `backend/`, lo cual es
cierto en este repo).

## Tests

`backend/test/ProjectPunks.ts` cubre: `maxSupply == 100`, mint asigna
ownership correctamente, revert al superar el supply, y que `tokenURI`
devuelve JSON válido con `name`/`description`/`image`. Correr con:

```bash
npx hardhat test
```

## Deploy

- **Módulo Ignition:** `ignition/modules/ProjectPunks.ts` (deploy simple, sin
  argumentos de constructor).
- **Red configurada:** `sepolia` en `hardhat.config.ts`, usando
  `SEPOLIA_RPC_URL` y `SEPOLIA_PRIVATE_KEY` como configuration variables
  (usar `npx hardhat keystore set SEPOLIA_PRIVATE_KEY` o variables de
  entorno).
- **Último deploy conocido:** `0xE20ede17a13BFE29135a57975c64Ecdc03a846B8` en
  Sepolia (ver `ignition/deployments/chain-11155111/deployed_addresses.json`).

```bash
npx hardhat ignition deploy --network sepolia ignition/modules/ProjectPunks.ts
```
