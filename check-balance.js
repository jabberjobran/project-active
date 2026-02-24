const TronWeb = require('tronweb');

async function checkBalance() {
  const tronWeb = new TronWeb({
    fullHost: 'https://nile.trongrid.io',
    privateKey: process.env.TRON_PRIVATE_KEY
  });
  
  const address = tronWeb.address.fromPrivateKey(process.env.TRON_PRIVATE_KEY);
  console.log('🔍 بررسی موجودی...');
  console.log('آدرس:', address);
  
  try {
    const balance = await tronWeb.trx.getBalance(address);
    console.log('💰 موجودی:', tronWeb.fromSun(balance), 'TRX');
    
    if (balance < 10000000) { // کمتر از 10 TRX
      console.log('\n⚠️  موجودی کم است! برای دریافت TRX رایگان:');
      console.log('1. به https://nileex.io/join/getJoinPage بروید');
      console.log('2. این آدرس را وارد کنید:', address);
      console.log('3. روی "Get TRX" کلیک کنید');
      console.log('4. 1-2 دقیقه صبر کنید');
    } else {
      console.log('✅ موجودی کافی است. ادامه دهید...');
    }
  } catch (error) {
    console.error('❌ خطا:', error.message);
  }
}

checkBalance();
