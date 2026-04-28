import { network } from "hardhat";

const { ethers } = await network.connect();

const PROXY_ADDRESS = process.env.PROXY_ADDRESS;
const RECIPIENT = process.env.RECIPIENT; 
if (!PROXY_ADDRESS) throw new Error("Set PROXY_ADDRESS env var");
if (!RECIPIENT) throw new Error("Set RECIPIENT env var (a second address to transfer to)");

const token = await ethers.getContractAt("MyTokenV1", PROXY_ADDRESS);
const [owner] = await ethers.getSigners();

console.log("Proxy   :", PROXY_ADDRESS);
console.log("Owner   :", owner.address);
console.log("Recipient:", RECIPIENT);
console.log("Owner balance before:", ethers.formatEther(await token.balanceOf(owner.address)), "MTK");

const mintAmount = ethers.parseEther("500");
const mintTx = await token.mint(owner.address, mintAmount);
console.log("\nmint() tx:", mintTx.hash);
await mintTx.wait();
console.log("Owner balance after mint :", ethers.formatEther(await token.balanceOf(owner.address)), "MTK");

const transferAmount = ethers.parseEther("100");
const transferTx = await token.transfer(RECIPIENT, transferAmount);
console.log("\ntransfer() tx:", transferTx.hash);
await transferTx.wait();
console.log("Owner balance after xfer :", ethers.formatEther(await token.balanceOf(owner.address)), "MTK");
console.log("Recipient balance        :", ethers.formatEther(await token.balanceOf(RECIPIENT)), "MTK");
console.log("Total supply             :", ethers.formatEther(await token.totalSupply()), "MTK");
