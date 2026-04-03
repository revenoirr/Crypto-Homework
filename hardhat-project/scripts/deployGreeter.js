import { network } from "hardhat";

const { ethers } = await network.connect();

const greeter = await ethers.deployContract("Greeter", ["Alice"]);
await greeter.waitForDeployment();

console.log("Greeter deployed to:", await greeter.getAddress());

const message = await greeter.greet();
console.log("greet() returns:", message);