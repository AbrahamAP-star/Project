import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("ProjectPunksModule", (m) => {
  const ProjectPunks = m.contract("ProjectPunks");

  return { ProjectPunks };
});
