const TronWeb = require('tronweb');
const fs = require('fs');
const path = require('path');

async function deployToTron() {
  console.log('🚀 شروع استقرار روی Tron Testnet\n');
  
  // 1. خواندن artifact
  const artifactPath = path.join(__dirname, '../artifacts/contracts/USDT_TRC20_Tron.json');
  if (!fs.existsSync(artifactPath)) {
    console.error('❌ Artifact یافت نشد. اول کامپایل کنید:');
    console.error('   node compile-tron.js');
    process.exit(1);
  }
  
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  console.log('📄 Contract:', artifact.contractName);
  console.log('📊 ABI items:', artifact.abi.length);
  console.log('🔧 Bytecode size:', artifact.bytecode.length, 'characters\n');
  
  // 2. تنظیم TronWeb (برای Nile Testnet)
  const tronWeb = new TronWeb({
    fullHost: 'https://nile.trongrid.io',
    privateKey: process.env.TRON_PRIVATE_KEY
  });
  
  // 3. بررسی اتصال و موجودی
  console.log('🔗 بررسی اتصال به Nile Testnet...');
  try {
    const nodeInfo = await tronWeb.trx.getNodeInfo();
    console.log('✅ متصل به:', nodeInfo.configNodeInfo.nodeType);
    
    const address = tronWeb.address.fromPrivateKey(process.env.TRON_PRIVATE_KEY);
    console.log('👤 آدرس کیف پول:', address);
    
    const balance = await tronWeb.trx.getBalance(address);
    console.log('💰 موجودی TRX:', tronWeb.fromSun(balance), 'TRX');
    
    if (balance < 10000000) { // کمتر از 10 TRX
      console.log('\n⚠️  هشدار: موجودی TRX کم است!');
      console.log('برای دریافت TRX رایگان تست‌نت:');
      console.log('1. به https://nileex.io/join/getJoinPage بروید');
      console.log('2. آدرس بالا را وارد کنید');
      console.log('3. روی "Get TRX" کلیک کنید');
      console.log('\n⏳ منتظر واریز TRX... (30 ثانیه صبر کنید)');
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  } catch (error) {
    console.error('❌ خطا در اتصال:', error.message);
    console.log('\n🔧 راه‌حل‌ها:');
    console.log('1. بررسی اتصال اینترنت');
    console.log('2. تنظیم کلید خصوصی: export TRON_PRIVATE_KEY=your_private_key');
    console.log('3. استفاده از شبکه Shasta: https://api.shasta.trongrid.io');
    process.exit(1);
  }
  
  // 4. استقرار قرارداد
  console.log('\n📦 در حال استقرار قرارداد...');
  try {
    const contract = await tronWeb.contract().new({
      abi: artifact.abi,
      bytecode: artifact.bytecode,
      feeLimit: 1000000000, // حداکثر fee
      callValue: 0,
      parameters: [1000000000] // 1 میلیارد توکن اولیه
    });
    
    console.log('✅ قرارداد مستقر شد!');
    console.log('📌 آدرس قرارداد:', contract.address);
    console.log('📝 Transaction ID:', contract.transaction);
    
    // 5. بررسی قرارداد
    console.log('\n🔍 بررسی قرارداد مستقر شده...');
    await new Promise(resolve => setTimeout(resolve, 10000)); // صبر برای تایید
    
    const deployedContract = await tronWeb.contract(artifact.abi, contract.address);
    
    // دریافت اطلاعات
    const name = await deployedContract.name().call();
    const symbol = await deployedContract.symbol().call();
    const decimals = await deployedContract.decimals().call();
    const totalSupply = await deployedContract.totalSupply().call();
    const owner = await deployedContract.owner().call();
    
    console.log('📊 اطلاعات قرارداد:');
    console.log('   نام:', name);
    console.log('   نماد:', symbol);
    console.log('   اعشار:', decimals.toString());
    console.log('   عرضه کل:', totalSupply.toString());
    console.log('   مالک:', owner);
    
    // 6. ذخیره اطلاعات استقرار
    const deploymentInfo = {
      network: 'Tron Nile Testnet',
      contractAddress: contract.address,
      transactionId: contract.transaction,
      deployer: tronWeb.address.fromPrivateKey(process.env.TRON_PRIVATE_KEY),
      timestamp: new Date().toISOString(),
      contractInfo: {
        name,
        symbol,
        decimals: decimals.toString(),
        totalSupply: totalSupply.toString(),
        owner
      },
      verification: {
        tronscan: `https://nile.tronscan.org/#/contract/${contract.address}`,
        api: `https://nile.trongrid.io/v1/contracts/${contract.address}`
      }
    };
    
    fs.writeFileSync(
      'tron-deployment-info.json',
      JSON.stringify(deploymentInfo, null, 2)
    );
    
    console.log('\n📄 اطلاعات استقرار ذخیره شد: tron-deployment-info.json');
    
    // 7. راهنمای اضافه کردن به کیف پول
    console.log('\n🎯 راهنمای استفاده:');
    console.log('1. برای دیدن قرارداد:');
    console.log(`   🌐 https://nile.tronscan.org/#/contract/${contract.address}`);
    
    console.log('\n2. برای اضافه کردن به TronLink:');
    console.log('   - TronLink را باز کنید');
    console.log('   - به بخش "Assets" بروید');
    console.log('   - "Add Token" را بزنید');
    console.log('   - "Custom Token" را انتخاب کنید');
    console.log('   - اطلاعات زیر را وارد کنید:');
    console.log(`     Contract Address: ${contract.address}`);
    console.log('     Token Symbol: USDT');
    console.log('     Decimals: 6');
    console.log('     Token Name: Tether USD');
    
    console.log('\n3. برای verify روی Tronscan:');
    console.log('   - به https://nile.tronscan.org/#/contract/verify بروید');
    console.log('   - آدرس قرارداد را وارد کنید');
    console.log('   - Compiler: 0.8.9');
    console.log('   - کد قرارداد را آپلود کنید');
    
    console.log('\n⚠️  توجه:');
    console.log('این توکن فقط برای تست است!');
    console.log('آدرس رسمی USDT: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t');
    
  } catch (error) {
    console.error('❌ خطا در استقرار:', error.message);
    console.error('جزئیات:', error);
    
    if (error.message.includes('bandwidth')) {
      console.log('\n🔧 راه‌حل: TRX بیشتری دریافت کنید یا energy/bandwidth کمتری مصرف کنید');
    } else ior.message.includes('connection')) {
      console.log('\n🔧 راه‌حل: اتصال اینترنت را بررسی کنید');
    }
  }
}

// بررسی وجود کلید خصوصی
if (!process.env.TRON_PRIVATE_KEY) {
  console.error('❌ کلید خصوصی تنظیم نشده!');
  console.log('\n🔧 راه‌حل:');
  console.log('1. از TronLink کلید خصوصی را export کنید');
  console.log('2. سپس اجرا کنید:');
  console.log('   export TRON_PRIVATE_KEY="your_private_key_here"');
  console.log('   node scripts/deploy-tron.js');
  console.log('\n⚠️  هشدار: هرگز کلید خصوصی اصلی را استفاده نکنید!');
  console.log('   فقط از کیف پول تست‌نت استفاده کنید.');
  process.exit(1);
}

deployToTron();
