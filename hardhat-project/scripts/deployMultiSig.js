import { network } from "hardhat";

const { ethers } = await network.connect();

// Owners and threshold for the multi-sig.
// Default: 2-of-3, where the first owner is the deployer (from PRIVATE_KEY).
// Provide OWNER2 / OWNER3 env vars on Sepolia to use real Metamask accounts.
const [deployer] = await ethers.getSigners();

const owner1 = deployer.address;
const owner2 = process.env.OWNER2;
const owner3 = process.env.OWNER3;
if (!owner2 || !owner3) {
  throw new Error("Set OWNER2 and OWNER3 env vars to two extra owner addresses");
}
const owners = [owner1, owner2, owner3];
const required = 2;

console.log("Deployer / owner1:", owner1);
console.log("Owner2          :", owner2);
console.log("Owner3          :", owner3);
console.log("Required        :", required, "of", owners.length);

const wallet = await ethers.deployContract("MultiSigWallet", [owners, required]);
await wallet.waitForDeployment();
const addr = await wallet.getAddress();
console.log("\nMultiSigWallet deployed to:", addr);

const onChainOwners = await wallet.getOwners();
console.log("On-chain owners:", onChainOwners);
console.log("On-chain required:", await wallet.required());
