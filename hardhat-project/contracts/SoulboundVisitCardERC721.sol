// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract SoulboundVisitCardERC721 is ERC721Burnable, Ownable {
    using Strings for uint256;

    struct StudentInfo {
        string studentName;
        uint256 studentID;
        string course;
        uint256 year;
    }

    mapping(uint256 => StudentInfo) public studentInfo;
    mapping(address => bool) public hasCard;

    string private _baseTokenURI;
    uint256 private _nextTokenId;

    event CardMinted(address indexed to, uint256 indexed tokenId, uint256 studentID);
    event BaseURIUpdated(string newBaseURI);

    error SoulboundCannotTransfer();
    error SoulboundCannotApprove();
    error AlreadyHasCard();
    error EmptyName();
    error InvalidStudentID();

    constructor(string memory baseURI_)
        ERC721("Soulbound Visit Card", "SVC")
        Ownable(msg.sender)
    {
        _baseTokenURI = baseURI_;
    }

    function mintCard(
        address to,
        string calldata studentName,
        uint256 studentID,
        string calldata course,
        uint256 year
    ) external onlyOwner returns (uint256 tokenId) {
        if (hasCard[to]) revert AlreadyHasCard();
        if (bytes(studentName).length == 0) revert EmptyName();
        if (studentID == 0) revert InvalidStudentID();

        tokenId = _nextTokenId++;
        hasCard[to] = true;
        studentInfo[tokenId] = StudentInfo(studentName, studentID, course, year);

        _safeMint(to, tokenId);
        emit CardMinted(to, tokenId, studentID);
    }

    function setBaseURI(string calldata baseURI_) external onlyOwner {
        _baseTokenURI = baseURI_;
        emit BaseURIUpdated(baseURI_);
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return string.concat(_baseTokenURI, tokenId.toString(), ".json");
    }

    // --- Soulbound enforcement ---

    // Block transfers. Allow mint (from == 0) and burn (to == 0).
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert SoulboundCannotTransfer();
        }
        address prev = super._update(to, tokenId, auth);
        // If burning, free up the holder so they could be re-issued a card later.
        if (to == address(0) && from != address(0)) {
            hasCard[from] = false;
        }
        return prev;
    }

    // Disable approvals entirely.
    function approve(address, uint256) public pure override {
        revert SoulboundCannotApprove();
    }

    function setApprovalForAll(address, bool) public pure override {
        revert SoulboundCannotApprove();
    }
}
