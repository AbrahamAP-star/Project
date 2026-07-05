// backend/scripts/export-contract-to-frontend.ts

import fs from "fs";
import path from "path";

const PROJECT_ROOT = path.resolve();
const FRONTEND_CONTRACT_PATH = path.resolve(
  PROJECT_ROOT,
  "../frontend/src/lib/contracts/ProjectPunks.ts"
);

const DEPLOYMENTS_PATH = path.resolve(
  PROJECT_ROOT,
  "ignition/deployments/chain-11155111/deployed_addresses.json"
);

const ARTIFACT_PATH = path.resolve(
  PROJECT_ROOT,
  "artifacts/contracts/ProjectPunks.sol/ProjectPunks.json"
);

function readJSON(filePath: string) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function generateFrontendFile(abi: any, address: string) {
  return `// AUTO-GENERATED FILE. DO NOT EDIT MANUALLY.

export const PROJECT_PUNKS_ADDRESS = "${address}" as const;

export const ProjectPunksAbi = ${JSON.stringify(abi, null, 2)} as const;
`;
}

async function main() {
  const deployments = readJSON(DEPLOYMENTS_PATH);

  // ignition structure: { "ContractName#0": "0x..." }
  const address =
    deployments["ProjectPunks"] ||
    Object.values(deployments)[0];

  if (!address) {
    throw new Error("Contract address not found in deployed_addresses.json");
  }

  const artifact = readJSON(ARTIFACT_PATH);
  const abi = artifact.abi;

  if (!abi) {
    throw new Error("ABI not found in artifact file");
  }

  ensureDir(FRONTEND_CONTRACT_PATH);

  fs.writeFileSync(
    FRONTEND_CONTRACT_PATH,
    generateFrontendFile(abi, address),
    "utf-8"
  );

  console.log("Frontend contract file updated successfully:");
  console.log(FRONTEND_CONTRACT_PATH);
  console.log("Address:", address);
}

main().catch((err) => {
  console.error("Export failed:", err);
  process.exit(1);
});