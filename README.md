# Assignment 6 — ERC20 Token

## What I did

Created and deployed an ERC20 token called MyToken (MTK) using OpenZeppelin. Wrote tests for basic token functionality.

## Stack

- Hardhat 3, Solidity, OpenZeppelin, Ethers.js

## How to run

```bash
npm install
npx hardhat build
npx hardhat run scripts/deployToken.js --network sepolia
npx hardhat run test/MyToken.test.js
```

## Token

- Name: MyToken
- Symbol: MTK
- Initial supply: 1,000,000 MTK
- Owner can mint additional tokens

## Tests

- Initial supply is correct
- Transfer between accounts works
- Owner can mint new tokens
- Transfer over balance is rejected

## Deployed contract

https://sepolia.etherscan.io/address/0x184F334fE110663597a14Da1db5177F6d6d2aF53