import { network } from "hardhat";

const { viem, networkName } = await network.create();
const client = await viem.getPublicClient();

console.log(`Deploying ProjectPunks to ${networkName}...`);

const ProjectPunks = await viem.deployContract("ProjectPunks");

console.log("ProjectPunks address:", ProjectPunks.address);

console.log("Deployment successful!");