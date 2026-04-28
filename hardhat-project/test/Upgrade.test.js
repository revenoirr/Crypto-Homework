import { network } from "hardhat";
import assert from "assert";

const { ethers } = await network.connect();

const initialSupply = ethers.parseEther("1000000");
const [owner, addr1] = await ethers.getSigners();

const v1 = await ethers.deployContract("MyTokenV1");
await v1.waitForDeployment();
const v1Address = await v1.getAddress();

// Deploy proxy with initialize(initialSupply)
const initData = v1.interface.encodeFunctionData("initialize", [initialSupply]);
const proxy = await ethers.deployContract("MyTokenProxy", [v1Address, initData]);
await proxy.waitForDeployment();
const proxyAddress = await proxy.getAddress();
console.log("V1 impl:", v1Address);
console.log("Proxy  :", proxyAddress);

const tokenV1 = await ethers.getContractAt("MyTokenV1", proxyAddress);

// Test 1: initial supply minted to owner via proxy
const ownerBal0 = await tokenV1.balanceOf(owner.address);
assert.equal(ownerBal0.toString(), initialSupply.toString(), "Initial supply mismatch");
console.log("Test 1 passed: initial supply correct via proxy");

// Test 2: mint and transfer via proxy
await tokenV1.mint(owner.address, ethers.parseEther("500"));
await tokenV1.transfer(addr1.address, ethers.parseEther("100"));
const addr1Bal = await tokenV1.balanceOf(addr1.address);
assert.equal(addr1Bal.toString(), ethers.parseEther("100").toString(), "Transfer failed");
console.log("Test 2 passed: mint + transfer through proxy");

// Capture state before upgrade
const ownerBalBefore = await tokenV1.balanceOf(owner.address);
const addr1BalBefore = await tokenV1.balanceOf(addr1.address);
const totalBefore = await tokenV1.totalSupply();

// Test 3: upgrade to V2
const v2 = await ethers.deployContract("MyTokenV2");
await v2.waitForDeployment();
const v2Address = await v2.getAddress();
const tx = await tokenV1.upgradeToAndCall(v2Address, "0x");
await tx.wait();
console.log("Test 3 passed: upgradeToAndCall executed, V2 impl:", v2Address);

// Test 4: state preserved
const tokenV2 = await ethers.getContractAt("MyTokenV2", proxyAddress);
const ownerBalAfter = await tokenV2.balanceOf(owner.address);
const addr1BalAfter = await tokenV2.balanceOf(addr1.address);
const totalAfter = await tokenV2.totalSupply();
assert.equal(ownerBalAfter.toString(), ownerBalBefore.toString(), "Owner balance changed");
assert.equal(addr1BalAfter.toString(), addr1BalBefore.toString(), "addr1 balance changed");
assert.equal(totalAfter.toString(), totalBefore.toString(), "Total supply changed");
console.log("Test 4 passed: balances and total supply preserved across upgrade");

// Test 5: new V2 function available
const v = await tokenV2.version();
assert.equal(v, "V2", "version() should return V2");
console.log("Test 5 passed: version() returns 'V2'");

// Test 6: only owner can upgrade
try {
  await tokenV2.connect(addr1).upgradeToAndCall(v2Address, "0x");
  console.log("Test 6 FAILED: non-owner upgrade should revert");
  process.exit(1);
} catch {
  console.log("Test 6 passed: non-owner upgrade rejected");
}

console.log("\nAll upgrade tests passed!");
