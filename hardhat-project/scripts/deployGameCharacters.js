import { network } from "hardhat";

const { ethers } = await network.connect();

const BASE_URI = process.env.GAME_BASE_URI || "ipfs://bafyREPLACEME/game-characters/";

// Student wallet that receives 1-2 characters.
const STUDENT = process.env.STUDENT;
if (!STUDENT) throw new Error("Set STUDENT env var to the student's wallet address");

const [deployer] = await ethers.getSigners();
console.log("Deployer:", deployer.address);
console.log("Student :", STUDENT);

// 1) Deploy collection
const collection = await ethers.deployContract("GameCharacterCollectionERC1155", [BASE_URI]);
await collection.waitForDeployment();
const addr = await collection.getAddress();
console.log("GameCharacterCollectionERC1155 deployed to:", addr);

// 2) Batch-mint the whole collection (1 of each of the 10 characters) to deployer
const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const amounts = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const mintTx = await collection.mintBatch(deployer.address, ids, amounts);
const mintRc = await mintTx.wait();
console.log("\nmintBatch tx:", mintTx.hash, "| block:", mintRc.blockNumber);

// 3) Batch-transfer 2 characters (#1 and #2) to the student
const xferTx = await collection.safeBatchTransferFrom(
  deployer.address,
  STUDENT,
  [1, 2],
  [1, 1],
  "0x"
);
const xferRc = await xferTx.wait();
console.log("safeBatchTransferFrom tx:", xferTx.hash, "| block:", xferRc.blockNumber);

// 4) Print final balances
console.log("\n--- Balances ---");
const deployerBalances = await collection.balanceOfBatch(Array(10).fill(deployer.address), ids);
const studentBalances = await collection.balanceOfBatch(Array(10).fill(STUDENT), ids);
for (let i = 0; i < 10; i++) {
  const id = ids[i];
  const ch = await collection.getCharacter(id);
  console.log(
    `#${id} ${ch.color.padEnd(7)} (rarity ${ch.rarity}) -> deployer: ${deployerBalances[i]} | student: ${studentBalances[i]} | uri: ${await collection.uri(id)}`
  );
}
