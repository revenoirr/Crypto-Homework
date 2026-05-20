// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract GameCharacterCollectionERC1155 is ERC1155, Ownable {
    using Strings for uint256;

    struct Character {
        string color;
        uint256 speed;
        uint256 strength;
        uint8 rarity; // 1=common, 2=rare, 3=epic, 4=legendary
    }

    uint256 public constant TOTAL_CHARACTERS = 10;
    mapping(uint256 => Character) private _characters;
    string private _baseURI;

    event CharacterDefined(uint256 indexed id, string color, uint256 speed, uint256 strength, uint8 rarity);
    event BaseURIUpdated(string newBaseURI);

    error InvalidCharacterId();
    error LengthMismatch();

    constructor(string memory baseURI_) ERC1155("") Ownable(msg.sender) {
        _baseURI = baseURI_;
        _initializeCharacters();
    }

    function _initializeCharacters() private {
        _set(1, "Red",    80,  50, 2);
        _set(2, "Blue",   60,  70, 2);
        _set(3, "Green",  90,  40, 1);
        _set(4, "Yellow", 70,  60, 1);
        _set(5, "Purple", 50,  90, 3);
        _set(6, "Black",  95,  95, 4);
        _set(7, "White",  75,  75, 3);
        _set(8, "Orange", 65,  80, 2);
        _set(9, "Pink",   85,  55, 1);
        _set(10,"Gold",  100, 100, 4);
    }

    function _set(uint256 id, string memory color, uint256 speed, uint256 strength, uint8 rarity) private {
        _characters[id] = Character(color, speed, strength, rarity);
        emit CharacterDefined(id, color, speed, strength, rarity);
    }

    function mint(address to, uint256 id, uint256 amount) external onlyOwner {
        if (id == 0 || id > TOTAL_CHARACTERS) revert InvalidCharacterId();
        _mint(to, id, amount, "");
    }

    function mintBatch(address to, uint256[] calldata ids, uint256[] calldata amounts) external onlyOwner {
        if (ids.length != amounts.length) revert LengthMismatch();
        for (uint256 i = 0; i < ids.length; i++) {
            if (ids[i] == 0 || ids[i] > TOTAL_CHARACTERS) revert InvalidCharacterId();
        }
        _mintBatch(to, ids, amounts, "");
    }

    function uri(uint256 id) public view override returns (string memory) {
        if (id == 0 || id > TOTAL_CHARACTERS) revert InvalidCharacterId();
        return string.concat(_baseURI, id.toString(), ".json");
    }

    function setBaseURI(string calldata baseURI_) external onlyOwner {
        _baseURI = baseURI_;
        emit BaseURIUpdated(baseURI_);
    }

    function getCharacter(uint256 id) external view returns (Character memory) {
        if (id == 0 || id > TOTAL_CHARACTERS) revert InvalidCharacterId();
        return _characters[id];
    }
}
