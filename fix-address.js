const TronWeb = require('tronweb');

// آدرس HEX شما
const hexAddress = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';

// بررسی طول آدرس
console.log('🔍 بررسی آدرس:');
console.log('Hex address:', hexAddress);
console.log('Length:', hexAddress.length);

// تبدیل به فرمت Tron (اگر آدرس کامل است)
if (hexAddress.length === 42 && hexAddress.startsWith('41')) {
  const tronWeb = new TronWeb();
  const tronAddress = tronWeb.address.fromHex(hexAddress);
  console.log('\n✅ آدرس Tron صحیح:', tronAddress);
  console.log('📋 فرمت Base58:', tronAddress);
  
  // آدرس deployer را نیز بررسی کنیم
  const deployerHex = '419e475d80de6d785a0ca5461cddb998694027b0b0';
  const deployerTron = tronWeb.address.fromHex(deployerHex);
  console.log('\n👤 آدرس Deployer (Tron format):', deployerTron);
  
  // اطلاعات بروزرسانی شده
  const deploymentInfo = {
    hexAddress: hexAddress,
    tronAddress: tronAddress,
    deployerHex: deployerHex,
    deployerTron: deployerTron,
    note: 'آدرس HEX باید با 41 شروع شود و 42 کاراکتر داشته باشد',
    urls: {
      tronscan: `https://nile.tronscan.org/#/contract/${tronAddress}`,
      api: `https://nile.trongrid.io/v1/contracts/${hexAddress}`
    }
  };
  
  require('fs').writeFileSync(
    'fixed-address-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log('\n📄 اطلاعات ذخیره شد: fixed-address-info.json');
  
} else {
  console.log('\n❌ آدرس HEX نامعتبر است! باید:');
  console.log('- با "41" شروع شود');
  console.log('- 42 کاراکتر داشته باشد');
  console.log('- مثال صحیح: 419b77f3089ad8d2bcc4e5a246801dc51754c38ca3');
}
