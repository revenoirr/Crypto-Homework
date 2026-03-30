# Assignment 3 - Blockchain Basics

## Part 1 - Wallet

Installed MetaMask extension and created a new wallet. Generated a new Secret Recovery Phrase and saved it. Used ETH.Build sketch to see how Private Key, Public Key and Address are derived from the Mnemonic phrase.

**Account address:** 0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8

---

## Part 2 - Chains

Used ETH.Build sketch to determine my target blockchain by pasting my address into the "YOUR ADDRESS" node. The "YOUR MAINNET" node returned "Polygon Mainnet" as my target network.

Found Polygon Amoy Testnet on chainlist.org, enabled the Testnets filter, and added it to MetaMask. Got test tokens from the Polygon faucet at faucet.polygon.technology.

**Incoming transaction on Amoy explorer:**
https://amoy.polygonscan.com/tx/0x5fcfe7c4d708cfd4bec3e891e22fc30ded66239035d528d56ded10b685a27c57

---

## Part 3 - Transactions

Added a second account to MetaMask. Copied both account addresses to a separate file. Uninstalled and reinstalled MetaMask, then restored both accounts using the saved Secret Recovery Phrase. After restoration, the address of Account 1 remained the same: 0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8, which confirms the mnemonic works correctly.

Transferred 0.0001 POL from Account 1 to Account 2. Reviewed the transaction details in MetaMask Activity tab and compared them with the Blockchain explorer data - the nonce, gas values, addresses and amount all matched.

**Transaction on Amoy explorer:**
https://amoy.polygonscan.com/tx/0x567ed5c8799cf9e656a6843e0de66ab6a4728a923cf3a712ebc301a90f4d7975

---

## Part 4 - Gas

Initiated a transfer from Account 1 to Account 2 and opened the gas customization options. Reviewed the Low, Market and Aggressive gas presets. Switched to Advanced mode and set the fees to very low values (close to zero). The transaction failed because the gas price was too low to be accepted by the network.

After that, used the Retry option and set fees to Market price. The transaction went through successfully. Also tried the Aggressive fee option which resulted in faster confirmation.

**Polygon Mainnet Gas Tracker:**
https://polygonscan.com/gastracker

---

## Part 5 - Nonce

Initiated a transfer from Account 1 to Account 2 with 0.00001 POL. Opened the advanced details on the Review step and manually increased the Nonce value by 1 (set it to 2 instead of 1). Sent the transaction - it got stuck in pending state as expected, because the network was waiting for the transaction with Nonce 1 to be confirmed first.

Then sent a second transaction with the default Nonce value of 1 and a different amount (0.0002 POL). Once the second transaction was confirmed, the first one (with Nonce 2) was also confirmed automatically right after.

**Transaction with Nonce 1 (sent second, confirmed first):**
https://amoy.polygonscan.com/tx/0x73dff4c38679e0ecc7212df393f695e91e8582ec5b460392fa207b35fd62f0bd

**Transaction with Nonce 2 (sent first, confirmed second):**
https://amoy.polygonscan.com/tx/0x48d6b151a5ec62ca547f44401164d0fdc3e21c698c26376e9de5a0c5335872aa