import { network } from "hardhat";
import assert from "assert";

const { ethers } = await network.connect();

const [owner, student, attacker] = await ethers.getSigners();
const BASE_URI = "ipfs://bafyREPLACEME/visit-card/";

async function deploy() {
  const c = await ethers.deployContract("SoulboundVisitCardERC721", [BASE_URI]);
  await c.waitForDeployment();
  return c;
}

// 1) Deployment + initial state
{
  const c = await deploy();
  assert.equal(await c.name(), "Soulbound Visit Card");
  assert.equal(await c.symbol(), "SVC");
  assert.equal(await c.owner(), owner.address);
  console.log("Test 1 passed: deploys with name/symbol/owner");
}

// 2) Only owner can mint; mint succeeds with metadata
{
  const c = await deploy();
  await assert.rejects(
    c.connect(attacker).mintCard(student.address, "Alice", 12345, "Crypto", 2026),
    /OwnableUnauthorizedAccount/
  );
  const tx = await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  const rc = await tx.wait();
  assert.equal(await c.balanceOf(student.address), 1n);
  assert.equal(await c.ownerOf(0), student.address);
  assert.equal(await c.hasCard(student.address), true);
  const info = await c.studentInfo(0);
  assert.equal(info.studentName, "Alice");
  assert.equal(info.studentID, 12345n);
  assert.equal(info.course, "Crypto");
  assert.equal(info.year, 2026n);
  // CardMinted event present
  const log = rc.logs.find(l => l.fragment && l.fragment.name === "CardMinted");
  assert.ok(log, "CardMinted event missing");
  console.log("Test 2 passed: owner mints card with metadata");
}

// 3) tokenURI = baseURI + id + .json
{
  const c = await deploy();
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  const u = await c.tokenURI(0);
  assert.equal(u, BASE_URI + "0.json");
  console.log("Test 3 passed: tokenURI returns baseURI + id + .json");
}

// 4) Cannot mint twice to same address
{
  const c = await deploy();
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  await assert.rejects(
    c.mintCard(student.address, "Alice", 99999, "Crypto", 2026),
    /AlreadyHasCard/
  );
  console.log("Test 4 passed: same address cannot get a second card");
}

// 5) Soulbound: transfer is rejected
{
  const c = await deploy();
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  await assert.rejects(
    c.connect(student).transferFrom(student.address, attacker.address, 0),
    /SoulboundCannotTransfer/
  );
  await assert.rejects(
    c.connect(student)["safeTransferFrom(address,address,uint256)"](student.address, attacker.address, 0),
    /SoulboundCannotTransfer/
  );
  console.log("Test 5 passed: transferFrom and safeTransferFrom reject");
}

// 6) Approvals disabled
{
  const c = await deploy();
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  await assert.rejects(c.connect(student).approve(attacker.address, 0), /SoulboundCannotApprove/);
  await assert.rejects(c.connect(student).setApprovalForAll(attacker.address, true), /SoulboundCannotApprove/);
  console.log("Test 6 passed: approve and setApprovalForAll reject");
}

// 7) Burn by owner of token works; re-mint to same address afterwards works
{
  const c = await deploy();
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  await c.connect(student).burn(0);
  assert.equal(await c.balanceOf(student.address), 0n);
  assert.equal(await c.hasCard(student.address), false);
  // Now the same address can be issued another card
  await c.mintCard(student.address, "Alice II", 67890, "Crypto", 2027);
  assert.equal(await c.balanceOf(student.address), 1n);
  console.log("Test 7 passed: holder can burn; same address can be re-issued after burn");
}

// 8) Invalid inputs revert
{
  const c = await deploy();
  await assert.rejects(c.mintCard(student.address, "", 1, "Crypto", 2026), /EmptyName/);
  await assert.rejects(c.mintCard(student.address, "X", 0, "Crypto", 2026), /InvalidStudentID/);
  console.log("Test 8 passed: empty name and zero studentID rejected");
}

// 9) Only owner can set base URI
{
  const c = await deploy();
  await assert.rejects(c.connect(attacker).setBaseURI("ipfs://new/"), /OwnableUnauthorizedAccount/);
  await c.setBaseURI("ipfs://new/");
  await c.mintCard(student.address, "Alice", 12345, "Crypto", 2026);
  assert.equal(await c.tokenURI(0), "ipfs://new/0.json");
  console.log("Test 9 passed: baseURI updatable only by owner");
}

console.log("\nAll SoulboundVisitCard tests passed!");
