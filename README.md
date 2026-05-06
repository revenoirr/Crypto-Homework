# Assignment 8 — MultiSig Wallet

## What I did

Implemented a Solidity multi-signature wallet from scratch. Owners and the confirmation threshold are set at deployment and immutable afterwards (no dynamic owner add/remove — it was optional in the task and keeps the surface smaller).

## Contract

[hardhat-project/contracts/MultiSigWallet.sol](hardhat-project/contracts/MultiSigWallet.sol)

### Design

| Item | Choice |
|---|---|
| Owners | Fixed list passed in constructor; deduplicated; no zero address |
| Threshold | Set at construction, must satisfy `0 < required <= owners.length` |
| Tx lifecycle | `submit` → `confirm` (× N) → `execute` (or `revoke` before exec) |
| Submitter auto-confirms | Yes — saves one tx for the proposer |
| Tx storage | `Transaction[] transactions` + `mapping(txId => mapping(owner => bool))` for confirmations |
| Reentrancy / order | Checks-Effects-Interactions: `executed = true` is set before the external `call` |
| ETH handling | `receive() payable` → emits `Deposit`; outgoing transfers via low-level `call` so they work for EOAs and contracts |
| Errors | Custom errors (`NotOwner`, `TxDoesNotExist`, `AlreadyExecuted`, …) — gas-cheap and explicit |
| Events | `Deposit`, `Submit`, `Confirm`, `Revoke`, `Execute` |

### Key functions

- `constructor(address[] _owners, uint256 _required)`
- `receive() external payable`
- `submitTransaction(address to, uint256 value, bytes calldata data) → uint256 txId`
- `confirmTransaction(uint256 txId)`
- `revokeConfirmation(uint256 txId)`
- `executeTransaction(uint256 txId)` — reverts with `NotEnoughConfirmations` if `confirmations < required`
- View helpers: `getOwners()`, `transactionCount()`, `getTransaction(uint256)`, `isOwner(address)`, `confirmed(uint256, address)`

## Tests

[hardhat-project/test/MultiSigWallet.test.js](hardhat-project/test/MultiSigWallet.test.js) — 8 cases covering:

1. Correct deployment with owners and threshold
2. Constructor reverts on empty owners, zero/over-large threshold, duplicate owners, zero address
3. ETH deposit + `Deposit` event
4. Submit auto-confirms by submitter; non-owner submit rejected
5. Duplicate confirmation rejected, non-owner confirmation rejected, confirming missing tx reverts
6. Revoke confirmation works; revoking when not confirmed reverts
7. Execute requires threshold, transfers ETH correctly, second execute reverts
8. Failing inner call reverts the whole tx — execution flag stays false so it can be retried after funding

Run:

```bash
cd hardhat-project
npm install
npx hardhat build
npx hardhat run test/MultiSigWallet.test.js
```

## Deployment

[hardhat-project/scripts/deployMultiSig.js](hardhat-project/scripts/deployMultiSig.js) — deploys a 2-of-3 wallet. The first owner is the deployer (from `.env` `PRIVATE_KEY`); the other two are taken from `OWNER2` and `OWNER3` env vars.

```powershell
$env:OWNER2="0x..."  # second Metamask account
$env:OWNER3="0x..."  # third Metamask account
npx hardhat run scripts/deployMultiSig.js --network sepolia
```

### Sepolia deployment

- **MultiSigWallet:** `0x7C6756Da87a667136D57f51E28245d18397673d7` — https://sepolia.etherscan.io/address/0x7C6756Da87a667136D57f51E28245d18397673d7
- **Configuration:** 2-of-3
- **Owners:**
  - `0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8` (deployer)
  - `0xDe3471d70575078d922981e7140D969BB7D7966f`
  - `0xE1957Dbc6B49A162e1e7CbF4Cb5d8B05584dB450`

Deployment log:

```
Deployer / owner1: 0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8
Owner2          : 0xDe3471d70575078d922981e7140D969BB7D7966f
Owner3          : 0xE1957Dbc6B49A162e1e7CbF4Cb5d8B05584dB450
Required        : 2 of 3

MultiSigWallet deployed to: 0x7C6756Da87a667136D57f51E28245d18397673d7
On-chain required: 2
```

## Security considerations

- **Reentrancy** — `executed = true` is set before the external `call`. A reentrant callback into `executeTransaction(sameId)` reverts with `AlreadyExecuted`.
- **Failed inner calls** — bubble up via `revert CallFailed` so the tx is not silently marked executed; the same `txId` can be retried after funding/state fixes.
- **Auth** — every state-changing function except `receive()` is gated by `onlyOwner`; ownership map populated once in the constructor.
- **Replay across instances** — confirmations are per-wallet (state is in this contract), and `txId` is the array index, so they cannot collide across wallets.
- **Constructor validation** — rejects empty owners, zero address, duplicate owner, and threshold out of range — these are the classic deploy-time foot-guns.
- **No selfdestruct, no upgrade hooks, no admin escape hatch.** The owners are the only authority.

### What is intentionally NOT included

- Dynamic owner management. To replace an owner, deploy a new wallet and migrate funds — kept the contract simple per the assignment's "optional" note.
- ERC-20 helpers. `submitTransaction` already accepts arbitrary `data`, so any ERC-20 transfer or contract call is callable through the wallet.

## Why multi-sig matters

Single-key custody is a single point of failure: one leaked key drains everything. A multi-sig wallet enforces that **N independent keys must agree** before funds move, so an attacker has to compromise multiple operators to cause damage. This is why DAO treasuries, protocol upgrade keys, and large DeFi positions are typically held in 2-of-3, 3-of-5, or larger multi-sigs (Gnosis Safe being the de-facto standard). It also creates a slow path for high-value actions, which gives the team time to detect a compromise before the malicious tx executes.
