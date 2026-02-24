const TronWeb = require('tronweb');

async function testTransfer() {
  console.log('🧪 تست انتقال توکن...\n');
  
  const tronWeb = new TronWeb({
    fullHost: 'https://nile.trongrid.io',
    privateKey: process.env.TRON_PRIVATE_KEY
  });
  
  const contractAddress = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';
  const fromAddress = tronWeb.address.fromPrivateKey(process.env.TRON_PRIVATE_KEY);
  
  console.log('👤 از آدرس:', fromAddress);
  
  // ABI کامل‌تر برای انتقال
  const abi = [
    {
      "constant": true,
      "inputs": [{"name": "_owner", "type": "address"}],
      "name": "balanceOf",
      "outputs": [{"name": "balance", "type": "uint256"}],
      "type": "function"
    },
    {
      "constant": false,
      "inputs": [
        {"name": "_to", "type": "address"},
        {"name": "_value", "type": "uint256"}
      ],
      "name": "transfer",
      "outputs": [{"name": "success", "type": "bool"}],
      "type": "function"
    },
    {
      "constant": false,
      "inputs": [
        {"name": "_spender", "type": "address"},
        {"name": "_value", "type": "uint256"}
      ],
      "name": "approve",
      "outputs": [{"name": "success", "type": "bool"}],
      "type": "function"
    }
  ];
  
  try {
    const contract = await tronWeb.contract(abi, contractAddress);
    
    // 1. بررسی موجودی
    const balance = await contract.balanceOf(fromAddress).call();
    console.log('💰 موجودی فعلی:', balance.toString(), 'units');
    console.log('معادل:', balance / (10 ** 6), 'USDT');
    
    // 2. ایجاد آدرس تست برای ارسال
    // آدرس Nile Testnet عمومی برای تست
    const testAddress = 'TEEz8KpVJB9hNvJ1HrWE3Fh6wH8tKDqP9t';
    console.log('\n📍 آدرس تست برای ارسال:', testAddress);
    
    // 3. انتقال 1000 USDT
    const transferAmount = 1000; // در واحد کامل
    const scaledAmount = transferAmount * (10 ** 6); // با اعشار
    
    console.log(`\n🔄 انتقال ${transferAmount} USDT به ${testAddress}...`);
    
    const tx = await contract.transfer(testAddress, scaledAmount).send({
      feeLimit: 100000000,
      shouldPollResponse: true
    });
    
    console.log('✅ انتقال موفقیت‌آمیز!');
    console.log('📝 TX ID:', tx);
    console.log('🔗 مشاهده: https://nile.tronscan.org/#/transaction/' + tx);
    
    // 4. بررسی موجودی بعد از انتقال
    console.log('\n🔍 بررسی موجودی جدید...');
    const newBalance = await contract.balanceOf(fromAddress).call();
    console.log('💰 موجودی جدید:', newBalance.toString(), 'units');
    console.log('معادل:', newBalance / (10 ** 6), 'USDT');
    
    console.log('\n🎉 تست انتقال کامل شد!');
    console.log('مقدار کسر شده:', (balance - newBalance) / (10 ** 6), 'USDT');
    
  } catch (error) {
    console.error('❌ خطا در انتقال:', error.message);
  }
}

if (!process.env.TRON_PRIVATE_KEY) {
  console.error('❌ کلید خصوصی تنظیم نشده!');
  console.log('اجرا کنید: export TRON_PRIVATE_KEY="your_key"');
} else {
  testTransfer();
}
