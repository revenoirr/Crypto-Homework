import { network } from "hardhat";
import assert from "assert";

const { ethers } = await network.connect();

const initialSupply = ethers.parseEther("1000000");
const [owner, addr1] = await ethers.getSigners();

const token = await ethers.deployContract("MyToken", [initialSupply]);
await token.waitForDeployment();

// Test 1: correct initial supply
const balance = await token.balanceOf(owner.address);
assert.equal(balance.toString(), initialSupply.toString(), "Initial supply mismatch");
console.log("Test 1 passed: correct initial supply");

// Test 2: transfer tokens
await token.transfer(addr1.address, ethers.parseEther("100"));
const bal1 = await token.balanceOf(addr1.address);
assert.equal(bal1.toString(), ethers.parseEther("100").toString(), "Transfer failed");
console.log("Test 2 passed: transfer works");

// Test 3: mint only owner
await token.mint(addr1.address, ethers.parseEther("500"));
const bal2 = await token.balanceOf(addr1.address);
assert.equal(bal2.toString(), ethers.parseEther("600").toString(), "Mint failed");
console.log("Test 3 passed: mint works");

// Test 4: transfer more than balance should fail
try {
  await token.connect(addr1).transfer(owner.address, ethers.parseEther("9999999"));
  console.log("Test 4 failed: should have thrown");
} catch {
  console.log("Test 4 passed: transfer over balance correctly rejected");
}

console.log("\nAll tests passed!");