# Assignment 7 — Upgradeable ERC20 (UUPS Proxy)

## What I did

Took the ERC20 token from the previous homework and made it upgradeable using the UUPS proxy pattern (OpenZeppelin v5).

- `MyTokenV1` — initial upgradeable ERC20 implementation
- `MyTokenProxy` — ERC1967 proxy that delegates calls to the implementation
- `MyTokenV2` — upgraded implementation that adds `version() public pure returns ("V2")`

Storage layout is identical between V1 and V2, so balances and total supply are preserved across the upgrade.

## Stack

- Hardhat 3, Solidity 0.8.28, OpenZeppelin Contracts 5.6.1, OpenZeppelin Contracts Upgradeable 5.6.1, Ethers.js 6

## Contracts

- [hardhat-project/contracts/MyTokenV1.sol](hardhat-project/contracts/MyTokenV1.sol)
- [hardhat-project/contracts/MyTokenV2.sol](hardhat-project/contracts/MyTokenV2.sol)
- [hardhat-project/contracts/MyTokenProxy.sol](hardhat-project/contracts/MyTokenProxy.sol)

## How to run

```bash
cd hardhat-project
npm install
npx hardhat build

# Local end-to-end test (deploy V1 + proxy, mint, transfer, upgrade, validate)
npx hardhat run test/Upgrade.test.js

# Deploy proxy + V1 to Sepolia
npx hardhat run scripts/deployProxy.js --network sepolia

# Mint + transfer through the proxy (V1 logic) — needed for screenshots
PROXY_ADDRESS=0xYourProxy RECIPIENT=0xSecondAccount npx hardhat run scripts/interact.js --network sepolia

# Upgrade proxy to V2 on Sepolia (set PROXY_ADDRESS from deploy step)
PROXY_ADDRESS=0xYourProxy npx hardhat run scripts/upgradeToV2.js --network sepolia
```

## Flow

1. Deploy `MyTokenV1` (logic).
2. Deploy `MyTokenProxy` pointing at V1 with `initialize(initialSupply)` encoded as init data.
3. All ERC20 calls (`mint`, `transfer`, `balanceOf`, …) are made on the proxy address using the V1 ABI.
4. Deploy `MyTokenV2` (logic).
5. Owner calls `upgradeToAndCall(v2Address, "0x")` on the proxy → implementation slot updates to V2.
6. Re-bind proxy with V2 ABI: balances unchanged, `version()` returns `"V2"`.

## Tests (`test/Upgrade.test.js`)

- Initial supply minted to owner via proxy
- Mint + transfer through proxy work
- `upgradeToAndCall` executes successfully
- Balances and total supply preserved after upgrade
- `version()` returns `"V2"` after upgrade
- Non-owner cannot upgrade (reverts)

## Deliverables checklist

- [x] V1 implementation
- [x] Proxy contract (UUPS / ERC1967)
- [x] V2 implementation with `version()`
- [x] Deployment script (`scripts/deployProxy.js`)
- [x] Upgrade script (`scripts/upgradeToV2.js`)
- [ ] Sepolia explorer links + screenshots — fill in below after running the scripts on Sepolia

## Sepolia deployment

### Addresses

- V1 implementation: `0xf9b8489c255005291f9FD4f043e7d47c076DeB31` — https://sepolia.etherscan.io/address/0xf9b8489c255005291f9FD4f043e7d47c076DeB31
- Proxy: `0x7209C0f25ec518393EBB90870387122d2737B351` — https://sepolia.etherscan.io/address/0x7209C0f25ec518393EBB90870387122d2737B351
- V2 implementation: `0xe9D972332f202F5C4FE51850C87B15566C620E64` — https://sepolia.etherscan.io/address/0xe9D972332f202F5C4FE51850C87B15566C620E64

### Transactions (all interactions through the proxy)

- `mint(owner, 500 MTK)` — https://sepolia.etherscan.io/tx/0xbae3d42d89ec8c4ee3eb13d7fd817455238adadc52b93ca2bfdd0a453717cf92
- `transfer(recipient, 100 MTK)` — https://sepolia.etherscan.io/tx/0x761efa1a570bc7845fa1a63842c50a59932776de9fb8958b3c2e6d0936885506
- `upgradeToAndCall(V2)` — https://sepolia.etherscan.io/tx/0x17aecbb886ef0b37c8c1c19c3a5efdf16d2e4e67367073af331747b1284778f0

### Validation log

```
MyTokenV2 (implementation) deployed to: 0xe9D972332f202F5C4FE51850C87B15566C620E64
Owner balance BEFORE upgrade: 1000400.0
Total supply BEFORE upgrade : 1000500.0
Upgrade tx mined in block: 10751566 | hash: 0x17aecbb886ef0b37c8c1c19c3a5efdf16d2e4e67367073af331747b1284778f0
Owner balance AFTER  upgrade: 1000400.0
Total supply AFTER  upgrade : 1000500.0
version() returns           : V2

Upgrade validated: storage preserved and V2 logic active.
```

Owner: `0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8` · Recipient: `0xDe3471d70575078d922981e7140D969BB7D7966f` (100 MTK)
