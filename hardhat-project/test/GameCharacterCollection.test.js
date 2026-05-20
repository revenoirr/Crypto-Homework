import { network } from "hardhat";
import assert from "assert";

const { ethers } = await network.connect();

const [owner, student, attacker] = await ethers.getSigners();
const BASE_URI = "ipfs://bafyREPLACEME/game-characters/";

async function deploy() {
  const c = await ethers.deployContract("GameCharacterCollectionERC1155", [BASE_URI]);
  await c.waitForDeployment();
  return c;
}

// 1) Deployment + character data initialized
{
  const c = await deploy();
  assert.equal(await c.owner(), owner.address);
  assert.equal(await c.TOTAL_CHARACTERS(), 10n);
  const gold = await c.getCharacter(10);
  assert.equal(gold.color, "Gold");
  assert.equal(gold.speed, 100n);
  assert.equal(gold.strength, 100n);
  assert.equal(gold.rarity, 4n);
  const red = await c.getCharacter(1);
  assert.equal(red.color, "Red");
  console.log("Test 1 passed: deploys with 10 characters configured");
}

// 2) URI returns baseURI + id + .json for valid IDs; reverts for invalid
{
  const c = await deploy();
  assert.equal(await c.uri(1), BASE_URI + "1.json");
  assert.equal(await c.uri(10), BASE_URI + "10.json");
  await assert.rejects(c.uri(0), /InvalidCharacterId/);
  await assert.rejects(c.uri(11), /InvalidCharacterId/);
  console.log("Test 2 passed: uri() correct for valid ids, reverts for invalid");
}

// 3) Only owner can mint; rejects invalid ids
{
  const c = await deploy();
  await assert.rejects(c.connect(attacker).mint(student.address, 1, 1), /OwnableUnauthorizedAccount/);
  await assert.rejects(c.mint(student.address, 0, 1), /InvalidCharacterId/);
  await assert.rejects(c.mint(student.address, 11, 1), /InvalidCharacterId/);
  await c.mint(student.address, 1, 1);
  assert.equal(await c.balanceOf(student.address, 1), 1n);
  console.log("Test 3 passed: owner-only mint with id validation");
}

// 4) Batch mint 10 characters in one tx (1 of each)
{
  const c = await deploy();
  const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const amounts = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  await c.mintBatch(owner.address, ids, amounts);
  const balances = await c.balanceOfBatch(
    Array(10).fill(owner.address),
    ids
  );
  for (const b of balances) assert.equal(b, 1n);
  console.log("Test 4 passed: mintBatch creates 10 different tokens in one tx");
}

// 5) Batch mint length mismatch and invalid id rejected
{
  const c = await deploy();
  await assert.rejects(c.mintBatch(owner.address, [1, 2], [1]), /LengthMismatch/);
  await assert.rejects(c.mintBatch(owner.address, [1, 11], [1, 1]), /InvalidCharacterId/);
  console.log("Test 5 passed: mintBatch validates inputs");
}

// 6) Batch transfer from owner to student demonstrating ERC1155 batch efficiency
{
  const c = await deploy();
  const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const amounts = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  await c.mintBatch(owner.address, ids, amounts);

  // Send characters #1 and #2 to student in one batch tx
  await c.safeBatchTransferFrom(owner.address, student.address, [1, 2], [1, 1], "0x");
  assert.equal(await c.balanceOf(student.address, 1), 1n);
  assert.equal(await c.balanceOf(student.address, 2), 1n);
  assert.equal(await c.balanceOf(owner.address, 1), 0n);
  assert.equal(await c.balanceOf(owner.address, 2), 0n);
  // Owner still has the rest
  for (let i = 3; i <= 10; i++) {
    assert.equal(await c.balanceOf(owner.address, i), 1n);
  }
  console.log("Test 6 passed: safeBatchTransferFrom moves multiple tokens at once");
}

// 7) Standard ERC1155 approval flow works (not disabled like ERC721 soulbound)
{
  const c = await deploy();
  await c.mint(student.address, 1, 1);
  await c.connect(student).setApprovalForAll(attacker.address, true);
  assert.equal(await c.isApprovedForAll(student.address, attacker.address), true);
  await c.connect(attacker).safeTransferFrom(student.address, owner.address, 1, 1, "0x");
  assert.equal(await c.balanceOf(owner.address, 1), 1n);
  console.log("Test 7 passed: approval-based transfer works");
}

// 8) Only owner can update base URI
{
  const c = await deploy();
  await assert.rejects(c.connect(attacker).setBaseURI("ipfs://new/"), /OwnableUnauthorizedAccount/);
  await c.setBaseURI("ipfs://new/");
  assert.equal(await c.uri(5), "ipfs://new/5.json");
  console.log("Test 8 passed: setBaseURI owner-gated");
}

console.log("\nAll GameCharacterCollection tests passed!");
