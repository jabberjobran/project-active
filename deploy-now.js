const TronWeb = require('tronweb');
const fs = require('fs');
const path = require('path');

console.log('🚀 شروع استقرار فوری روی Nile Testnet...\n');

async function deployNow() {
  try {
    // 1. تنظیم TronWeb
    const tronWeb = new TronWeb({
      fullHost: 'https://nile.trongrid.io',
      privateKey: process.env.TRON_PRIVATE_KEY
    });
    
    const address = tronWeb.address.fromPrivateKey(process.env.TRON_PRIVATE_KEY);
    console.log('👤 آدرس deployer:', address);
    
    // 2. بررسی موجودی
    const balance = await tronWeb.trx.getBalance(address);
    console.log('💰 موجودی:', tronWeb.fromSun(balance), 'TRX');
    
    if (balance < 50000000) { // کمتر از 50 TRX
      console.log('\n⚠️  موجودی کم است! حداقل 50 TRX نیاز دارید.');
      console.log('دریافت رایگان از: https://nileex.io/join/getJoinPage');
      return;
    }
    
    // 3. خواندن artifact
    const artifactPath = path.join(__dirname, 'artifacts/contracts/USDT_TRC20_Tron.json');
    if (!fs.existsSync(artifactPath)) {
      console.error('❌ Artifact یافت نشد!');
      console.log('اول اجرا کنید: node compile-tron.js');
      return;
    }
    
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    console.log('\n📦 قرارداد:', artifact.contractName);
    console.log('📊 Bytecode size:', artifact.bytecode.length);
    
    // 4. استقرار
    console.log('\n⚡ در حال استقرار... (لطفاً صبر کنید)');
    
    const contract = await tronWeb.contract().new({
      abi: artifact.abi,
      bytecode: artifact.bytecode,
      feeLimit: 500000000, // 500 TRX حداکثر
      callValue: 0,
      parameters: [1000000000] // 1 میلیارد توکن
    });
    
    console.log('\n✅ استقرار موفقیت‌آمیز!');
    console.log('📌 آدرس قرارداد:', contract.address);
    console.log('🔗 TX ID:', contract.transaction);
    console.log('🌐 مشاهده در Tronscan: https://nile.tronscan.org/#/transaction/' + contract.transaction);
    
    // 5. منتظر تایید
    console.log('\n⏳ منتظر تایید تراکنش... (15 ثانیه)');
    await new Promise(resolve => setTimeout(resolve, 15000));
    
    // 6. بررسی قرارداد
    console.log('🔍 بررسی اطلاعات قرارداد...');
    const deployedContract = await tronWeb.contract(artifact.abi, contract.address);
    
    const results = await Promise.all([
      deployedContract.name().call(),
      deployedContract.symbol().call(),
      deployedContract.decimals().call(),
      deployedContract.totalSupply().call(),
      deployedContract.owner().call()
    ]);
    
    console.log('\n📊 اطلاعات قرارداد مستقر شده:');
    console.log('   نام:', results[0]);
    console.log('   نماد:', results[1]);
    console.log('   اعشار:', results[2].toString());
    console.log('   عرضه کل:', results[3].toString());
    console.log('   مالک:', results[4]);
    
    // 7. ذخیره اطلاعات
    const deploymentInfo = {
      network: 'Tron Nile Testnet',
      timestamp: new Date().toISOString(),
      contractAddress: contract.address,
      transactionId: contract.transaction,
      deployerAddress: address,
      contractInfo: {
        name: results[0],
        symbol: results[1],
        decimals: results[2].toString(),
        totalSupply: results[3].toString(),
        owner: results[4]
      },
      urls: {
        tronscan: `https://nile.tronscan.org/#/contract/${contract.address}`,
        transaction: `https://nile.tronscan.org/#/transaction/${contract.transaction}`,
        api: `https://nile.trongrid.io/v1/contracts/${contract.address}`
      }
    };
    
    fs.writeFileSync(
      'usdt-nile-deployment.json',
      JSON.stringify(deploymentInfo, null, 2)
    );
    
    console.log('\n📄 اطلاعات ذخیره شد: usdt-nile-deployment.json');
    
    // 8. راهنمای اضافه کردن به کیف پول
    console.log('\n🎯 راهنمای استفاده:');
    console.log('برای اضافه کردن به TronLink:');
    console.log(`1. آدرس قرارداد: ${contract.address}`);
    console.log('2. Symbol: USDT');
    console.log('3. Decimals: 6');
    console.log('4. Name: Tether USD');
    
    console.log('\n📱 در TronLink:');
    console.log('- Assets → Add Token → Custom Token');
    console.log('- اطلاعات بالا را وارد کنید');
    
    console.log('\n⚠️  توجه مهم:');
    console.log('این توکن فقط برای تست است!');
    console.log('آدرس رسمی USDT: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t');
    
  } catch (error) {
    console.error('\n❌ خطا در استقرار:', error.message);
    
    if (error.message.includes('bandwidth') || error.message.includes('energy')) {
      console.log('\n🔧 راه‌حل:');
      console.log('1. TRX بیشتری دریافت کنید (حداقل 100 TRX)');
      console.log('2. یا feeLimit را کاهش دهید');
    } else if (error.message.includes('connect')) {
      console.log('\n🔧 مشکل اتصال:');
      console.log('1. اینترنت را بررسی کنید');
      console.log('2. از VPN استفاده نکنید');
    }
  }
}

// اجرا
deployNow();
