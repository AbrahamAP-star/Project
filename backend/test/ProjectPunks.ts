import { describe, it } from "node:test";
import assert from "node:assert";
import hre from "hardhat";

const { viem } = await hre.network.create();

/**
 * Helper para desplegar el contrato y obtener cuentas
 */
async function setup() {
  const contract = await viem.deployContract("ProjectPunks", []);
  const [owner, other] = await viem.getWalletClients();

  return {
    contract,
    owner,
    other,
  };
}

describe("ProjectPunks", () => {

  it("debería tener un maxSupply de 100", async () => {
    const { contract } = await setup();

    const maxSupply = await contract.read.maxSupply();

    assert.strictEqual(
      Number(maxSupply),
      100,
      "maxSupply debería ser 100"
    );
  });

  it("debería mintear un NFT y asignarlo al owner", async () => {
    const { contract, owner } = await setup();

    await contract.write.mint({ account: owner.account.address });

    const tokenId = 0n;
    const ownerOf0 = await contract.read.ownerOf([tokenId]);

    assert.strictEqual(
      ownerOf0.toLowerCase(),
      owner.account.address.toLowerCase(),
      "El token 0 debería pertenecer al owner"
    );
  });

  it("debería respetar el límite de minting", async () => {
    const { contract, owner } = await setup();

    // maxSupply = 100 → probamos solo 2 para no hacer 100 transacciones
    await contract.write.mint({ account: owner.account.address });
    await contract.write.mint({ account: owner.account.address });

    let error = null;

    try {
      // Forzamos el límite manualmente
      for (let i = 2; i < 101; i++) {
        await contract.write.mint({ account: owner.account.address });
      }
    } catch (err: any) {
      error = err;
    }

    assert.ok(
      error?.message.includes("Max supply reached"),
      "Debería revertir con 'Max supply reached'"
    );
  });

  describe("tokenURI", () => {
    it("debería retornar metadata válida", async () => {
      const { contract, owner } = await setup();

      await contract.write.mint({ account: owner.account.address });

      const tokenId = 0n;
      const tokenURI = await contract.read.tokenURI([tokenId]);

      const [prefix, base64JSON] = tokenURI.split("base64,");
      const json = Buffer.from(base64JSON, "base64").toString("utf8");
      const metadata = JSON.parse(json);

      assert.ok(metadata.name, "metadata debe tener name");
      assert.ok(metadata.description, "metadata debe tener description");
      assert.ok(metadata.image, "metadata debe tener image");
    });
  });

});
