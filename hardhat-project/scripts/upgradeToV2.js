import { network } from "hardhat";

const { ethers } = await network.connect();

const PROXY_ADDRESS = process.env.PROXY_ADDRESS;
if (!PROXY_ADDRESS) {
  throw new Error("Set PROXY_ADDRESS env var to the deployed proxy address");
}

const v2 = await ethers.deployContract("MyTokenV2");
await v2.waitForDeployment();
const v2Address = await v2.getAddress();
console.log("MyTokenV2 (implementation) deployed to:", v2Address);

const proxyAsV1 = await ethers.getContractAt("MyTokenV1", PROXY_ADDRESS);
const [owner] = await ethers.getSigners();
const balanceBefore = await proxyAsV1.balanceOf(owner.address);
const totalSupplyBefore = await proxyAsV1.totalSupply();
console.log("Owner balance BEFORE upgrade:", ethers.formatEther(balanceBefore));
console.log("Total supply BEFORE upgrade :", ethers.formatEther(totalSupplyBefore));

const tx = await proxyAsV1.upgradeToAndCall(v2Address, "0x");
const receipt = await tx.wait();
console.log("Upgrade tx mined in block:", receipt.blockNumber, "| hash:", tx.hash);

const proxyAsV2 = await ethers.getContractAt("MyTokenV2", PROXY_ADDRESS);
const balanceAfter = await proxyAsV2.balanceOf(owner.address);
const totalSupplyAfter = await proxyAsV2.totalSupply();
const v = await proxyAsV2.version();
console.log("Owner balance AFTER  upgrade:", ethers.formatEther(balanceAfter));
console.log("Total supply AFTER  upgrade :", ethers.formatEther(totalSupplyAfter));
console.log("version() returns           :", v);

if (balanceBefore !== balanceAfter) throw new Error("Balance changed after upgrade!");
if (totalSupplyBefore !== totalSupplyAfter) throw new Error("Total supply changed!");
if (v !== "V2") throw new Error("version() did not return V2");
console.log("\nUpgrade validated: storage preserved and V2 logic active.");
