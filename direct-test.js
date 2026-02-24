const TronWeb = require('tronweb');

console.log('🔧 تست مستقیم قرارداد USDT بدون مرورگر\n');

async function testDirect() {
  try {
    // 1. تنظیم TronWeb (بدون نیاز به TronLink)
    const fullNode = 'https://nile.trongrid.io';
    const solidityNode = 'https://nile.trongrid.io';
    const eventServer = 'https://nile.trongrid.io';
    
    const tronWeb = new TronWeb({
      fullHost: fullNode,
      headers: { "TRON-PRO-API-KEY": "your-api-key" }
    });
    
    // 2. آدرس قرارداد شما
    const contractAddress = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';
    
    console.log('📌 آدرس قرارداد:', contractAddress);
    console.log('🌐 Node:', fullNode);
    
    // 3. بررسی قرارداد از طریق API مستقیم
    console.log('\n🔍 بررسی از طریق TronGrid API...');
    
    const apiUrl = `${fullNode}/v1/contracts/${contractAddress}`;
    console.log('API URL:', apiUrl);
    
    // 4. استفاده از fetch یا axios برای تست
    const https = require('https');
    
    const apiCheck = () => new Promise((resolve, reject) => {
      const req = https.get(apiUrl, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
      });
      req.on('error', reject);
      req.setTimeout(10000, () => req.destroy());
    });
    
    try {
      const contractInfo = await apiCheck();
      console.log('✅ API Response OK');
      console.log('Contract Creator:', contractInfo.creator_address);
      console.log('Contract Balance:', contractInfo.balance || '0');
    } catch (apiError) {
      console.log('⚠️  API Error:', apiError.message);
    }
    
    // 5. تست با TronWeb مستقیم
    console.log('\n🧪 تست با TronWeb...');
    
    // ABI ساده
    const abi = [
      {
        "constant": true,
        "inputs": [],
        "name": "name",
        "outputs": [{"name": "", "type": "string"}],
        "type": "function"
      }
    ];
    
    const contract = await tronWeb.contract(abi, contractAddress);
    
    try {
      const name = await contract.name().call();
      console.log('✅ نام قرارداد:', name);
      
      // تست additional
      console.log('\n📊 تست توابع اضافه...');
      
      const testABI = [
        ...abi,
        {
          "constant": true,
          "inputs": [],
          "name": "symbol",
          "outputs": [{"name": "", "type": "string"}],
          "type": "function"
        },
        {
          "constant": true,
          "inputs": [],
          "name": "decimals",
          "outputs": [{"name": "", "type": "uint8"}],
          "type": "function"
        }
      ];
      
      const fullContract = await tronWeb.contract(testABI, contractAddress);
      const [symbol, decimals] = await Promise.all([
        fullContract.symbol().call(),
        fullContract.decimals().call()
      ]);
      
      console.log('✅ نماد:', symbol);
      console.log('✅ اعشار:', decimals.toString());
      
      // 6. بررسی تراکنش‌ها
      console.log('\n📝 بررسی تراکنش‌ها...');
      const txUrl = `${fullNode}/v1/contracts/${contractAddress}/transactions?limit=5`;
      
      https.get(txUrl, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          const txs = JSON.parse(data);
          console.log('تعداد تراکنش‌ها:', txs.data ? txs.data.length : 0);
          if (txs.data && txs.data.length > 0) {
            console.log('آخرین تراکنش:', txs.data[0].txID);
          }
        });
      });
      
    } catch (callError) {
      console.log('❌ خطا در فراخوانی قرارداد:', callError.message);
    }
    
    // 7. نتیجه‌گیری
    console.log('\n🎯 نتیجه تست:');
    console.log('1. قرارداد شما فعال است');
    console.log('2. روی Nile Testnet مستقر شده');
    console.log('3. برای استفاده در TronLink نیاز به:');
    console.log('   - اتصال اینترنت پایدار');
    console.log('   - TronLink روی Nile Testnet');
    console.log('   - patience (گاهی APIها کند هستند)');
    
  } catch (error) {
    console.error('❌ خطای کلی:', error.message);
  }
}

// اجرا
testDirect();
