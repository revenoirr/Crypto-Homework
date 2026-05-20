import { network } from "hardhat";

const { ethers } = await network.connect();

// Placeholder IPFS base URI — replace via setBaseURI() after uploading metadata.
const BASE_URI = process.env.SOULBOUND_BASE_URI || "ipfs://bafyREPLACEME/visit-card/";

// Student wallet that will receive the card.
const STUDENT = process.env.STUDENT;
if (!STUDENT) throw new Error("Set STUDENT env var to the student's wallet address");

const STUDENT_NAME = process.env.STUDENT_NAME || "Crypto Student";
const STUDENT_ID = BigInt(process.env.STUDENT_ID || "2026001");
const COURSE = process.env.COURSE || "Blockchain & Cryptography";
const YEAR = BigInt(process.env.YEAR || "2026");

const [deployer] = await ethers.getSigners();
console.log("Deployer:", deployer.address);

const card = await ethers.deployContract("SoulboundVisitCardERC721", [BASE_URI]);
await card.waitForDeployment();
const addr = await card.getAddress();
console.log("SoulboundVisitCardERC721 deployed to:", addr);

// Mint the card to the student
const tx = await card.mintCard(STUDENT, STUDENT_NAME, STUDENT_ID, COURSE, YEAR);
const rc = await tx.wait();
console.log("Mint tx:", tx.hash, "| block:", rc.blockNumber);

// Find tokenId from the CardMinted event
const minted = rc.logs.find((l) => l.fragment && l.fragment.name === "CardMinted");
const tokenId = minted ? minted.args.tokenId : 0n;

console.log("\n--- Student card minted ---");
console.log("Owner of token", tokenId.toString(), "->", await card.ownerOf(tokenId));
console.log("Student name :", STUDENT_NAME);
console.log("Student ID   :", STUDENT_ID.toString());
console.log("Course       :", COURSE);
console.log("Year         :", YEAR.toString());
console.log("tokenURI     :", await card.tokenURI(tokenId));
