import { network } from "hardhat";
import assert from "assert";

const { ethers } = await network.connect();

const signers = await ethers.getSigners();
const [owner1, owner2, owner3, attacker, recipient] = signers;
const owners = [owner1.address, owner2.address, owner3.address];
const REQUIRED = 2;

async function deploy() {
  const w = await ethers.deployContract("MultiSigWallet", [owners, REQUIRED]);
  await w.waitForDeployment();
  return w;
}

// 1) Constructor / initialization
{
  const w = await deploy();
  const got = await w.getOwners();
  assert.deepEqual(got, owners, "Owners mismatch");
  assert.equal(await w.required(), BigInt(REQUIRED), "Required mismatch");
  for (const o of owners) assert.equal(await w.isOwner(o), true);
  assert.equal(await w.isOwner(attacker.address), false);
  console.log("Test 1 passed: deploys with correct owners and threshold");
}

// 2) Constructor reverts: zero owners, zero required, required > owners, duplicates, zero address
{
  await assert.rejects(ethers.deployContract("MultiSigWallet", [[], 1]), /InvalidOwners/);
  await assert.rejects(ethers.deployContract("MultiSigWallet", [owners, 0]), /InvalidRequired/);
  await assert.rejects(ethers.deployContract("MultiSigWallet", [owners, 4]), /InvalidRequired/);
  await assert.rejects(
    ethers.deployContract("MultiSigWallet", [[owner1.address, owner1.address, owner2.address], 2]),
    /DuplicateOwner/
  );
  await assert.rejects(
    ethers.deployContract("MultiSigWallet", [[ethers.ZeroAddress, owner2.address, owner3.address], 2]),
    /ZeroAddress/
  );
  console.log("Test 2 passed: constructor rejects invalid configurations");
}

// 3) Receive ETH and emit Deposit
{
  const w = await deploy();
  const addr = await w.getAddress();
  const tx = await owner1.sendTransaction({ to: addr, value: ethers.parseEther("1") });
  const receipt = await tx.wait();
  const bal = await ethers.provider.getBalance(addr);
  assert.equal(bal.toString(), ethers.parseEther("1").toString());
  // ensure Deposit event emitted
  const log = receipt.logs.find((l) => l.address.toLowerCase() === addr.toLowerCase());
  assert.ok(log, "Deposit event not found");
  console.log("Test 3 passed: wallet receives ETH and emits Deposit");
}

// 4) Submit auto-confirms by submitter; non-owner cannot submit
{
  const w = await deploy();
  await owner1.sendTransaction({ to: await w.getAddress(), value: ethers.parseEther("1") });

  await assert.rejects(
    w.connect(attacker).submitTransaction(recipient.address, ethers.parseEther("0.1"), "0x"),
    /NotOwner/
  );

  const tx = await w.connect(owner1).submitTransaction(recipient.address, ethers.parseEther("0.1"), "0x");
  await tx.wait();
  assert.equal(await w.transactionCount(), 1n);
  const t = await w.getTransaction(0);
  assert.equal(t.confirmations, 1n, "submitter should auto-confirm");
  assert.equal(await w.confirmed(0, owner1.address), true);
  console.log("Test 4 passed: submit by owner auto-confirms; non-owner rejected");
}

// 5) Cannot double-confirm; confirm by non-owner reverts; confirm on missing tx reverts
{
  const w = await deploy();
  await owner1.sendTransaction({ to: await w.getAddress(), value: ethers.parseEther("1") });
  await w.connect(owner1).submitTransaction(recipient.address, ethers.parseEther("0.1"), "0x");

  await assert.rejects(w.connect(owner1).confirmTransaction(0), /AlreadyConfirmed/);
  await assert.rejects(w.connect(attacker).confirmTransaction(0), /NotOwner/);
  await assert.rejects(w.connect(owner2).confirmTransaction(99), /TxDoesNotExist/);

  await w.connect(owner2).confirmTransaction(0);
  const t = await w.getTransaction(0);
  assert.equal(t.confirmations, 2n);
  console.log("Test 5 passed: duplicate/unauthorized/missing-tx confirms rejected");
}

// 6) Revoke confirmation; cannot revoke if not confirmed
{
  const w = await deploy();
  await owner1.sendTransaction({ to: await w.getAddress(), value: ethers.parseEther("1") });
  await w.connect(owner1).submitTransaction(recipient.address, ethers.parseEther("0.1"), "0x");

  await assert.rejects(w.connect(owner2).revokeConfirmation(0), /NotConfirmed/);
  await w.connect(owner1).revokeConfirmation(0);
  const t = await w.getTransaction(0);
  assert.equal(t.confirmations, 0n);
  assert.equal(await w.confirmed(0, owner1.address), false);
  console.log("Test 6 passed: revoke works and rejects when not confirmed");
}

// 7) Execute requires threshold; sends ETH; cannot execute twice
{
  const w = await deploy();
  const addr = await w.getAddress();
  await owner1.sendTransaction({ to: addr, value: ethers.parseEther("1") });
  await w.connect(owner1).submitTransaction(recipient.address, ethers.parseEther("0.5"), "0x");

  await assert.rejects(w.connect(owner1).executeTransaction(0), /NotEnoughConfirmations/);

  await w.connect(owner2).confirmTransaction(0);

  const balBefore = await ethers.provider.getBalance(recipient.address);
  await w.connect(owner3).executeTransaction(0);
  const balAfter = await ethers.provider.getBalance(recipient.address);
  assert.equal((balAfter - balBefore).toString(), ethers.parseEther("0.5").toString());

  const t = await w.getTransaction(0);
  assert.equal(t.executed, true);

  await assert.rejects(w.connect(owner1).executeTransaction(0), /AlreadyExecuted/);
  await assert.rejects(w.connect(owner1).confirmTransaction(0), /AlreadyExecuted/);
  await assert.rejects(w.connect(owner1).revokeConfirmation(0), /AlreadyExecuted/);
  console.log("Test 7 passed: execute requires threshold, transfers ETH, can't re-execute");
}

// 8) Failed inner call reverts and does NOT mark executed (no funds)
{
  const w = await deploy();
  await w.connect(owner1).submitTransaction(recipient.address, ethers.parseEther("100"), "0x");
  await w.connect(owner2).confirmTransaction(0);
  await assert.rejects(w.connect(owner1).executeTransaction(0), /CallFailed/);
  const t = await w.getTransaction(0);
  assert.equal(t.executed, false, "should remain not executed after failure");
  console.log("Test 8 passed: failing inner call reverts, tx stays pending");
}

console.log("\nAll MultiSigWallet tests passed!");
