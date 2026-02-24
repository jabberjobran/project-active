async function main() {
  console.log('🎯 استقرار نهایی USDT TRC-20\n');
  
  // دریافت signers
  const [deployer, user1, user2] = await ethers.getSigners();
  console.log('👤 Deployer:', deployer.address);
  console.log('👥 Test Users:', user1.address, user2.address);
  
  // استقرار قرارداد
  console.log('\n📦 Deploying USDT...');
  const USDT = await ethers.getContractFactory("USDT_TRC20");
  
  // پارامترها
  const INITIAL_SUPPLY = 1000000000; // 1 میلیارد
  const usdt = await USDT.deploy(INITIAL_SUPPLY);
  await usdt.deployed();
  
  const contractAddress = usdt.address;
  console.log('✅ Contract deployed to:', contractAddress);
  
  // اطلاعات پایه
  console.log('\n📊 Contract Information:');
  console.log('Name:', await usdt.name());
  console.log('Symbol:', await usdt.symbol());
  console.log('Decimals:', await usdt.decimals());
  console.log('Total Supply:', (await usdt.totalSupply()).toString());
  console.log('Owner:', await usdt.owner());
  
  // تست انتقال
  console.log('\n🧪 Testing Transfers...');
  
  // انتقال به کاربر 1
  const transfer1 = 5000; // 5000 USDT
  console.log(`Transferring ${transfer1} USDT to ${user1.address}...`);
  await usdt.transfer(user1.address, transfer1);
  
  const balance1 = await usdt.balanceOf(user1.address);
  console.log(`✅ Balance of ${user1.address}: ${balance1 / (10 ** 6)} USDT`);
  
  // تست approve/transferFrom
  console.log('\n🧪 Testing Approve/TransferFrom...');
  const approveAmount = 2000;
  
  // کاربر 1 به کاربر 2 اجازه می‌دهد
  await usdt.connect(user1).approve(user2.address, approveAmount);
  console.log(`Approved ${approveAmount} USDT from ${user1.address} to ${user2.address}`);
  
  // کاربر 2 از کاربر 1 انتقال می‌دهد
  await usdt.connect(user2).transferFrom(user1.address, user2.address, approveAmount);
  const balance2 = await usdt.balanceOf(user2.address);
  console.log(`✅ Balance of ${user2.address}: ${balance2 / (10 ** 6)} USDT`);
  
  // تست mint (فقط مالک)
  console.log('\n🧪 Testing Mint (Owner only)...');
  const mintAmount = 10000;
  await usdt.mint(deployer.address, mintAmount);
  console.log(`✅ Minted ${mintAmount} USDT to ${deployer.address}`);
  
  // نتیجه‌گیری
  console.log('\n🎉 Deployment and Tests Completed Successfully!');
  console.log('\n⚠️  IMPORTANT NOTES:');
  console.log('1. This is TEST token only');
  console.log('2. Real USDT on Tron: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t');
  console.log('3. For wallet integration:');
  console.log('   Contract Address:', contractAddress);
  console.log('   Symbol: USDT');
  console.log('   Decimals: 6');
  console.log('   Name: Tether USD');
  
  // ذخیره اطلاعات در فایل
  const deploymentInfo = {
    contractAddress,
    deployer: deployer.address,
    network: 'localhost',
    timestamp: new Date().toISOString(),
    info: {
      name: await usdt.name(),
      symbol: await usdt.symbol(),
      decimals: await usdt.decimals(),
      totalSupply: (await usdt.totalSupply()).toString(),
      owner: await usdt.owner()
    },
    testTransactions: [
      {
        from: deployer.address,
        to: user1.address,
        amount: transfer1,
        type: 'transfer'
      },
      {
        from: user1.address,
        to: user2.address,
        amount: approveAmount,
        type: 'transferFrom'
      }
    ]
  };
  
  fs.writeFileSync(
    'deployment-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log('\n📄 Deployment info saved to: deployment-info.json');
}

// اجرا
main().catch((error) => {
  console.error('❌ Error:', error);
  process.exitCode = 1;
});
