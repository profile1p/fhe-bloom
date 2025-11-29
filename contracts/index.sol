// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title Plants - On-chain plant growing game with FHE-protected growth value
/// @notice Single contract containing ERC721 NFT and FHE logic (Zama FHEVM compatible)
contract Plants is ERC721, ZamaEthereumConfig {
    using Strings for uint256;

    /// @dev tokenId auto-increment counter
    uint256 private _nextTokenId;

    /// @dev FHE-protected growth value per tokenId
    mapping(uint256 => euint32) private _growth;

    /// @dev last water timestamp (UTC seconds) per tokenId
    mapping(uint256 => uint64[]) private _waterLogs;

    /// @dev rarity (public) per tokenId, 1..5
    mapping(uint256 => uint8) private _rarity;

    event PlantMinted(address indexed owner, uint256 indexed tokenId, uint8 rarity);
    event Watered(address indexed owner, uint256 indexed tokenId, uint64 timestamp);
    event GrowthHandleUpdated(uint256 indexed tokenId, bytes32 growthHandle);

    /// @notice fee config for advanced actions
    uint256 public constant WATER_TEN_PRICE = 0.001 ether;
    uint256 public constant LEVEL_UP_PRICE = 0.002 ether;

    constructor() ERC721("FHE Plants", "FHEPLANT") {}

    /// @notice Mint a new plant NFT for msg.sender
    function mintPlant(uint8 rarity) external returns (uint256 tokenId) {
        require(rarity >= 1 && rarity <= 5, "RARITY_OUT_OF_RANGE");
        tokenId = ++_nextTokenId;
        _safeMint(msg.sender, tokenId);

        // initialize encrypted growth to 0 and allow owner + contract to operate/decrypt subsequently
        euint32 initial = FHE.asEuint32(0);
        _growth[tokenId] = initial;
        FHE.allowThis(_growth[tokenId]);
        FHE.allow(_growth[tokenId], msg.sender);

        _rarity[tokenId] = rarity;
        _refreshGrowthHandle(tokenId, msg.sender);
        emit PlantMinted(msg.sender, tokenId, rarity);
    }

    /// @notice Water the plant: growth += encrypted(1) or arbitrary encrypted value
    /// @param tokenId The plant id
    /// @param inputEuint32 Encrypted amount to add (e.g., 1)
    /// @param inputProof Input ZK proof produced by SDK
    function water(
        uint256 tokenId,
        externalEuint32 inputEuint32,
        bytes calldata inputProof
    ) external {
        require(ownerOf(tokenId) == msg.sender, "NOT_OWNER");

        euint32 inc = FHE.fromExternal(inputEuint32, inputProof);
        _growth[tokenId] = FHE.add(_growth[tokenId], inc);

        // grant latest handle to contract and owner
        FHE.allowThis(_growth[tokenId]);
        FHE.allow(_growth[tokenId], msg.sender);

        _refreshGrowthHandle(tokenId, msg.sender);
        _waterLogs[tokenId].push(uint64(block.timestamp));
        emit Watered(msg.sender, tokenId, uint64(block.timestamp));
    }

    /// @notice Water the plant ten times at once (growth += 10)
    /// @dev priced higher than single watering
    function waterTen(uint256 tokenId) external payable {
        require(ownerOf(tokenId) == msg.sender, "NOT_OWNER");
        require(msg.value >= WATER_TEN_PRICE, "INSUFFICIENT_FEE");

        euint32 inc = FHE.asEuint32(10);
        _growth[tokenId] = FHE.add(_growth[tokenId], inc);

        // grant latest handle to contract and owner
        FHE.allowThis(_growth[tokenId]);
        FHE.allow(_growth[tokenId], msg.sender);

        _refreshGrowthHandle(tokenId, msg.sender);
        _waterLogs[tokenId].push(uint64(block.timestamp));
        emit Watered(msg.sender, tokenId, uint64(block.timestamp));
    }

    /// @notice Instantly level up once (by convention: +10 growth)
    /// @dev priced higher than single watering
    function levelUp(uint256 tokenId) external payable {
        require(ownerOf(tokenId) == msg.sender, "NOT_OWNER");
        require(msg.value >= LEVEL_UP_PRICE, "INSUFFICIENT_FEE");

        euint32 inc = FHE.asEuint32(10);
        _growth[tokenId] = FHE.add(_growth[tokenId], inc);

        // grant latest handle to contract and owner
        FHE.allowThis(_growth[tokenId]);
        FHE.allow(_growth[tokenId], msg.sender);

        _refreshGrowthHandle(tokenId, msg.sender);
        _waterLogs[tokenId].push(uint64(block.timestamp));
        emit Watered(msg.sender, tokenId, uint64(block.timestamp));
    }

    /// @notice Return encrypted growth handle for a token
    function getGrowth(uint256 tokenId) external view returns (euint32) {
        _requireOwned(tokenId);
        return _growth[tokenId];
    }

    /// @notice Public rarity (not encrypted)
    function getRarity(uint256 tokenId) external view returns (uint8) {
        _requireOwned(tokenId);
        return _rarity[tokenId];
    }

    /// @notice Return the latest bytes32 handle for growth (publicly decryptable)
    function getGrowthHandle(uint256 tokenId) external view returns (bytes32) {
        _requireOwned(tokenId);
        return FHE.toBytes32(_growth[tokenId]);
    }

    /// @notice Return watering logs (timestamps). For demo simplicity we expose raw timestamps.
    function getWaterLogs(uint256 tokenId) external view returns (uint64[] memory) {
        _requireOwned(tokenId);
        return _waterLogs[tokenId];
    }

    function _refreshGrowthHandle(uint256 tokenId, address owner) internal {
        _growth[tokenId] = FHE.makePubliclyDecryptable(_growth[tokenId]);
        FHE.allowThis(_growth[tokenId]);
        FHE.allow(_growth[tokenId], owner);
        emit GrowthHandleUpdated(tokenId, FHE.toBytes32(_growth[tokenId]));
    }
}
