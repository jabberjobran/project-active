const TronWeb = require('tronweb');
const axios = require('axios');

async function checkContract() {
  const hexAddress = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';
  const tronWeb = new TronWeb({ fullHost: 'https://nile.trongrid.io' });
  
  // تبدیل به آدرس Tron
  const tronAddress = tronWeb.address.fromHex(hexAddress);
  console.log('🔗 آدرس قرارداد:');
  console.log('Hex:', hexAddress);
  console.log('Tron:', tronAddress);
  console.log('Tronscan URL: https://nile.tronscan.org/#/contract/' + tronAddress);
  
  // بررسی از طریق API
  console.log('\n📡 بررسی از طریق TronGrid API...');
  try {
    const response = await axios.get(`https://nile.trongrid.io/v1/contracts/${hexAddress}`);
    console.log('✅ قرارداد در بلاکچین وجود دارد');
    console.log('Creator:', response.data.data[0].creator_address);
    console.log('TX Hash:', response.data.data[0].trx_hash);
    
    // بررسی balance
    const balanceResponse = await axios.get(
      `https://nile.trongrid.io/v1/accounts/${hexAddress}`
    );
    
    if (balanceResponse.data.data && balanceResponse.data.data.length > 0) {
      const account = balanceResponse.data.data[0];
      console.log('\n💰 موجودی قرارداد:');
      console.log('TRX Balance:', tronWeb.fromSun(account.balance || 0));
      
      if (account.trc20) {
        console.log('TRC-20 Tokens:', account.trc20.length);
      }
    }
    
  } catch (error) {
    console.log('❌ قرارداد یافت نشد یا هنوز تأیید نشده است');
    console.log('ممکن است تراکنش هنوز در حال پردازش باشد');
  }
  
  // بررسی تراکنش deploy
  console.log('\n🔍 بررسی تراکنش deploy...');
  const deployerHex = '419e475d80de6d785a0ca5461cddb998694027b0b0';
  const deployerTron = tronWeb.address.fromHex(deployerHex);
  console.log('Deployer Tron Address:', deployerTron);
  console.log('Deployer Tronscan: https://nile.tronscan.org/#/address/' + deployerTron);
}

checkContract();
