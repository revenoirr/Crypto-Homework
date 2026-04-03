import { network } from "hardhat";

const { ethers } = await network.connect();

const unlockTime = Math.floor(Date.now() / 1000) + 60 * 60;
const lock = await ethers.deployContract("Lock", [unlockTime], {
  value: ethers.parseEther("0.001"),
});

await lock.waitForDeployment();
console.log("Lock deployed to:", await lock.getAddress());