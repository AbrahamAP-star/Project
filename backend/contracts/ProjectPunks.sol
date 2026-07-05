// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "./ProjectPunksADN.sol";

contract ProjectPunks is ERC721, ERC721Enumerable, ProjectPunksADN {
    using Strings for uint256;

    uint256 public maxSupply;
    uint256 private _currentId = 0;
    mapping(uint256 => uint256) public _tokenDNA;

    constructor() ERC721("Project Punks", "PPUNK") {
        maxSupply = 100;
    }

    function mint() external {
        require(_currentId < maxSupply, "Max supply reached");

        uint256 tokenId = _currentId;
        _currentId++;

        _tokenDNA[tokenId] = PseudoRandom(tokenId, msg.sender);

        _safeMint(msg.sender, tokenId);
    }

    function _baseURI() internal pure override returns (string memory) {
        return "https://avataaars.io/";
    }

    function paramsURI(uint256 _dna) internal view returns (string memory) {
        return string(
            abi.encodePacked(
                "accessoriesType=", getAccessoriesType(_dna),
                "&clotheColor=", getClotheColor(_dna),
                "&clotheType=", getClotheType(_dna),
                "&eyeType=", getEyeType(_dna),
                "&eyebrowType=", getEyeBrowType(_dna),
                "&facialHairColor=", getFacialHairColor(_dna),
                "&graphicType=", getGraphicType(_dna),
                "&mouthType=", getMouthType(_dna),
                "&skinColor=", getSkinColor(_dna),
                "&topType=", getTopType(_dna)
            )
        );
    }

    function imageByDNA(uint256 _dna) public view returns (string memory) {
        string memory baseURI = _baseURI();
        string memory params = paramsURI(_dna);
        return string(abi.encodePacked(baseURI, "?", params));
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "URI query for nonexistent token");

        uint256 dna = _tokenDNA[tokenId];
        string memory image = imageByDNA(dna);

        string memory json = string(
            abi.encodePacked(
                '{"name": "Project Punks #',
                tokenId.toString(),
                '", "description": "Project Punks are a collection of unique digital characters.", "image": "',
                image,
                '"}'
            )
        );

        string memory encoded = Base64.encode(bytes(json));

        return string(abi.encodePacked("data:application/json;base64,", encoded));
    }

    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 amount)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, amount);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
