import { network } from "hardhat";

const { ethers } = await network.connect();

const initialSupply = ethers.parseEther("1000000");
const token = await ethers.deployContract("MyToken", [initialSupply]);

await token.waitForDeployment();
console.log("MyToken deployed to:", await token.getAddress());