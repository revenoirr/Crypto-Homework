# Assignment 5 — Hardhat Smart Contracts

## What I did

In this assignment I set up a Hardhat project, wrote two smart contracts and deployed them to the Ethereum Sepolia testnet.

---

## Tools used

- Node.js + npm
- Hardhat 3
- Solidity 0.8.28
- Ethers.js
- Alchemy (RPC provider)
- MetaMask (wallet)

---

## Project structure

```
hardhat-project/
├── contracts/
│   ├── Lock.sol
│   └── Greeter.sol
├── scripts/
│   ├── deploy.js
│   └── deployGreeter.js
├── hardhat.config.js
├── .env
└── package.json
```

---

## How to run

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```
PRIVATE_KEY=0xyour_private_key
ALCHEMY_URL=https://eth-sepolia.g.alchemy.com/v2/your_key
```

3. Compile contracts:
```bash
npx hardhat build
```

4. Deploy:
```bash
npx hardhat run scripts/deploy.js --network sepolia
npx hardhat run scripts/deployGreeter.js --network sepolia
```

---

## Contract 1 — Lock

A contract that locks ETH and only allows withdrawal after a certain time.

Deployed to: `0xc5aA8be033B0f912d07811eD0b2294baf7C4213b`
https://sepolia.etherscan.io/address/0xc5aA8be033B0f912d07811eD0b2294baf7C4213b

## Contract 2 — Greeter

A contract that takes a name in the constructor and returns a greeting when you call `greet()`.

Example: `greet()` → `"Hello, Alice!"`

Deployed to: `0x7Ae5C6A2506b7625e0014204c1284723Ff9683f9`
https://sepolia.etherscan.io/address/0x7Ae5C6A2506b7625e0014204c1284723Ff9683f9