import { network } from "hardhat";

const { ethers } = await network.connect();

const initialSupply = ethers.parseEther("1000000");

const v1 = await ethers.deployContract("MyTokenV1");
await v1.waitForDeployment();
const v1Address = await v1.getAddress();
console.log("MyTokenV1 (implementation) deployed to:", v1Address);

const initData = v1.interface.encodeFunctionData("initialize", [initialSupply]);

const proxy = await ethers.deployContract("MyTokenProxy", [v1Address, initData]);
await proxy.waitForDeployment();
const proxyAddress = await proxy.getAddress();
console.log("MyTokenProxy deployed to:", proxyAddress);

const token = await ethers.getContractAt("MyTokenV1", proxyAddress);
const [owner] = await ethers.getSigners();
const balance = await token.balanceOf(owner.address);
console.log("Owner balance via proxy:", ethers.formatEther(balance), "MTK");
console.log("Token name:", await token.name(), "| symbol:", await token.symbol());

console.log("\nSave these for the upgrade step:");
console.log("PROXY_ADDRESS=", proxyAddress);
console.log("V1_IMPLEMENTATION=", v1Address);
