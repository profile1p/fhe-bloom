import hre from "hardhat";

async function main() {
  const connection = await hre.network.connect();
  const { ethers } = connection;
  const networkName = connection.name ?? hre.network.name;
  const [deployer] = await ethers.getSigners();

  console.log("Deploying Plants contract...");
  console.log("Network:", networkName);
  console.log("Deployer address:", deployer.address);

  const contract = await ethers.deployContract("Plants");
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("Plants deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
