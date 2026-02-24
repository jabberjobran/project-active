async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // مقدار اولیه توکن‌ها (به واحد کامل)
  const initialSupply = 1000000000; // 1 میلیارد USDT

  const USDT = await ethers.getContractFactory("USDT_TRON_STANDARD");
  const usdt = await USDT.deploy(initialSupply);

  await usdt.deployed();

  console.log("USDT_TRON_STANDARD deployed to:", usdt.address);
  console.log("Token name:", await usdt.name());
  console.log("Token symbol:", await usdt.symbol());
  console.log("Total supply:", (await usdt.totalSupply()).toString());
  console.log("Decimals:", await usdt.decimals());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
