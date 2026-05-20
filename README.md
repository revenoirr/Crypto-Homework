# Assignment 9 — Soulbound ERC-721 Visit Card + ERC-1155 Game Characters

Two independent NFT contracts demonstrating the difference between unique soulbound identity tokens (ERC-721) and a multi-asset game collection (ERC-1155).

## Stack

- Hardhat 3, Solidity 0.8.28, OpenZeppelin Contracts 5.6.1, Ethers.js 6

## Contracts

### 1. `SoulboundVisitCardERC721`

[hardhat-project/contracts/SoulboundVisitCardERC721.sol](hardhat-project/contracts/SoulboundVisitCardERC721.sol)

- Inherits `ERC721Burnable` (OZ v5) + `Ownable`
- **Soulbound:** overrides `_update` to revert when both `from` and `to` are non-zero — only mint (`from == 0`) and burn (`to == 0`) are allowed
- **Approvals disabled:** `approve` and `setApprovalForAll` always revert with `SoulboundCannotApprove`
- **One card per wallet:** `mapping(address => bool) hasCard` blocks duplicate issuance; freed on burn so the same wallet can be re-issued
- **On-chain metadata:** `StudentInfo { studentName, studentID, course, year }` stored per `tokenId`
- **Off-chain JSON via `tokenURI`:** `baseURI + tokenId + ".json"`, baseURI updatable by owner
- **Custom errors** for gas efficiency

Key functions:
```solidity
function mintCard(address to, string studentName, uint256 studentID, string course, uint256 year) external onlyOwner
function setBaseURI(string baseURI_) external onlyOwner
function tokenURI(uint256 tokenId) public view returns (string)
function burn(uint256 tokenId) public  // inherited from ERC721Burnable
```

### 2. `GameCharacterCollectionERC1155`

[hardhat-project/contracts/GameCharacterCollectionERC1155.sol](hardhat-project/contracts/GameCharacterCollectionERC1155.sol)

- Inherits OZ `ERC1155` + `Ownable`
- **10 fixed token IDs** (1–10), each with on-chain attributes (`color`, `speed`, `strength`, `rarity`)
- **Batch operations:** `mintBatch` and inherited `safeBatchTransferFrom` — efficient for game collections
- **Per-id URI:** overrides `uri(id)` to return `baseURI + id + ".json"` (decimal id matches the JSON files in `metadata/game-characters/`)
- **No soulbound restrictions** — normal `safeTransferFrom`, `setApprovalForAll`, `isApprovedForAll`

Key functions:
```solidity
function mint(address to, uint256 id, uint256 amount) external onlyOwner
function mintBatch(address to, uint256[] ids, uint256[] amounts) external onlyOwner
function uri(uint256 id) public view returns (string)
function getCharacter(uint256 id) external view returns (Character)
function setBaseURI(string baseURI_) external onlyOwner
```

| ID | Color | Speed | Strength | Rarity |
|---|---|---|---|---|
| 1 | Red    | 80  | 50  | Rare |
| 2 | Blue   | 60  | 70  | Rare |
| 3 | Green  | 90  | 40  | Common |
| 4 | Yellow | 70  | 60  | Common |
| 5 | Purple | 50  | 90  | Epic |
| 6 | Black  | 95  | 95  | Legendary |
| 7 | White  | 75  | 75  | Epic |
| 8 | Orange | 65  | 80  | Rare |
| 9 | Pink   | 85  | 55  | Common |
| 10 | Gold  | 100 | 100 | Legendary |

## Metadata

Off-chain JSON files compatible with OpenSea / standard NFT marketplaces:

- ERC-721: [hardhat-project/metadata/visit-card/0.json](hardhat-project/metadata/visit-card/0.json)
- ERC-1155: [hardhat-project/metadata/game-characters/](hardhat-project/metadata/game-characters/) — `1.json` … `10.json`

Each file follows the standard schema:
```json
{
  "name": "...",
  "description": "...",
  "image": "ipfs://CID/file.png",
  "attributes": [
    { "trait_type": "...", "value": "..." }
  ]
}
```

**Workflow:** upload the `metadata/` folder (with images) to IPFS (e.g., via Pinata or web3.storage), then call `setBaseURI("ipfs://<CID>/visit-card/")` / `setBaseURI("ipfs://<CID>/game-characters/")` on each contract to point at the real CID. The contracts ship with `ipfs://bafyREPLACEME/...` placeholders.

## Tests

Both contracts have full unit-test coverage:

- [hardhat-project/test/SoulboundVisitCard.test.js](hardhat-project/test/SoulboundVisitCard.test.js) — 9 cases (deploy, owner-only mint, tokenURI, one-card-per-wallet, transfer revert, approve revert, burn + re-mint, input validation, baseURI gate)
- [hardhat-project/test/GameCharacterCollection.test.js](hardhat-project/test/GameCharacterCollection.test.js) — 8 cases (deploy with 10 characters, uri format, owner-only mint, batch mint, input validation, batch transfer, normal approval flow, baseURI gate)

Run:
```powershell
cd hardhat-project
npm install
npx hardhat build
npx hardhat run test/SoulboundVisitCard.test.js
npx hardhat run test/GameCharacterCollection.test.js
```

## Deployment

Both scripts deploy + perform the required mint/transfer in one go.

```powershell
cd hardhat-project

# Soulbound visit card: deploy + mint one card to the student
$env:STUDENT="0xStudentWalletAddress"
npx hardhat run scripts/deploySoulbound.js --network sepolia

# Game characters: deploy + mintBatch(10) to deployer + batch-transfer 2 to student
$env:STUDENT="0xStudentWalletAddress"
npx hardhat run scripts/deployGameCharacters.js --network sepolia
```

Optional env overrides for the soulbound script: `SOULBOUND_BASE_URI`, `STUDENT_NAME`, `STUDENT_ID`, `COURSE`, `YEAR`. After uploading metadata to IPFS, call `setBaseURI()` to point at the real CID.

## Sepolia deployment

Deployer / contract owner: `0x7f16D4219970f82556Ccb2B76635A0c0EaE600b8`
Student wallet (recipient): `0xDe3471d70575078d922981e7140D969BB7D7966f`

### SoulboundVisitCardERC721

- **Contract:** `0xE1E7a0789551dceb987857Ad28d4eb414BcB914a` — https://sepolia.etherscan.io/address/0xE1E7a0789551dceb987857Ad28d4eb414BcB914a
- **Mint tx (token #0 → student):** https://sepolia.etherscan.io/tx/0x12ef007953d8015c0fee9a6968fe34c79ecd7f3256666ed790d29aa0c1ed117c
- **Card metadata:** "Crypto Student", ID `2026001`, course "Blockchain & Cryptography", year `2026`

### GameCharacterCollectionERC1155

- **Contract:** `0xDcDFF0e03fcf5bAb619688B404735474BaAF588E` — https://sepolia.etherscan.io/address/0xDcDFF0e03fcf5bAb619688B404735474BaAF588E
- **`mintBatch` (10 chars → deployer):** https://sepolia.etherscan.io/tx/0xb464725124e991d8c0404a550ca13e04219fbd50200ec390560817b396ef1a74
- **`safeBatchTransferFrom` (#1+#2 → student):** https://sepolia.etherscan.io/tx/0x54408921d505adca223fb39d1cfbce7629992019cc94bee28c1a8350ff4d3098

Final distribution:

| ID | Character | Holder |
|---|---|---|
| 1 | Red    | student `0xDe34…966f` |
| 2 | Blue   | student `0xDe34…966f` |
| 3 | Green  | deployer |
| 4 | Yellow | deployer |
| 5 | Purple | deployer |
| 6 | Black  | deployer |
| 7 | White  | deployer |
| 8 | Orange | deployer |
| 9 | Pink   | deployer |
| 10 | Gold  | deployer |

## Security considerations

### Soulbound (ERC-721)

- **Transfer enforcement at `_update`** — single chokepoint that catches `transferFrom`, `safeTransferFrom`, and any internal transfer path
- **Approval blocking** — without disabled approvals an attacker could approve a contract and transfer "through" it; both `approve` and `setApprovalForAll` revert
- **Burn allowed, transfer not** — gives holders the right to dispose of their own card without breaking soulbound semantics
- **`hasCard` resets on burn** — prevents a soft-lock where a student loses the ability to ever be re-issued a card

### Game characters (ERC-1155)

- **Access control via `Ownable`** on `mint`, `mintBatch`, and `setBaseURI` — only the deployer can inflate supply or change metadata pointer
- **ID validation in mint/mintBatch/uri** — rejects ids outside `1..10`, preventing minting "unknown" tokens that have no metadata
- **`mintBatch` validates length parity** — defends against silent misalignment between `ids` and `amounts`
- **No `selfdestruct`, no upgrade hooks, no admin escape hatch** beyond `setBaseURI`

## Why this design

ERC-721 and ERC-1155 solve different problems:
- A **visit card** is identity — one per person, must not be transferable or it stops being identity. Soulbound ERC-721 is the right tool.
- A **game collection** is fungible-within-id (you can have 5 Red Warriors) and you frequently move many items at once. ERC-1155's per-id balance + batch ops fit naturally.

Combining them in a single contract would muddy events, ABIs, and metadata standards. Keeping them separate (per the assignment note) follows the convention used in real games where identity NFTs and asset collections live in different contracts.
