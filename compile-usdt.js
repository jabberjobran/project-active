const fs = require('fs');
const solc = require('solc');

console.log('🔧 کامپایل USDT کامل...');

try {
  const source = fs.readFileSync('contracts/USDT_TRC20.sol', 'utf8');
  console.log('📄 قرارداد خوانده شد');
  
  const input = {
    language: 'Solidity',
    sources: {
      'USDT_TRC20.sol': {
        content: source
      }
    },
    settings: {
      outputSelection: {
        '*': {
          '*': ['*']
        }
      }
    }
  };
  
  console.log('⚙️ در حال کامپایل...');
  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  
  if (output.errors) {
    console.log('⚠️ هشدارها:');
    output.errors.forEach(err => {
      if (err.severity === 'warning') {
        console.log('   ⚠️', err.message);
      } else if (err.severity === 'error') {
        console.log('   ❌ خطا:', err.message);
      }
    });
  }
  
  const contractName = 'USDT_TRC20';
  const contractData = output.contracts['USDT_TRC20.sol'][contractName];
  
  if (contractData) {
    fs.mkdirSync('artifacts/contracts', { recursive: true });
    
    const artifact = {
      contractName: contractName,
      abi: contractData.abi,
      bytecode: contractData.evm.bytecode.object,
      deployedBytecode: contractData.evm.deployedBytecode.object
    };
    
    fs.writeFileSync(
      `artifacts/contracts/${contractName}.json`,
      JSON.stringify(artifact, null, 2)
    );
    
    console.log('✅ کامپایل موفق!');
    console.log('📁 Artifact ذخیره شد در: artifacts/contracts/USDT_TRC20.json');
    console.log('📊 اطلاعات:');
    console.log('   ABI آیتم‌ها:', contractData.abi.length);
    console.log('   Bytecode سایز:', contractData.evm.bytecode.object.length, 'بایت');
    
    console.log('\n📋 توابع موجود:');
    contractData.abi.forEach((item, i) => {
      if (item.type === 'function') {
        console.log(`   ${i + 1}. ${item.name} (${item.stateMutability})`);
      } else if (item.type === 'event') {
        console.log(`   ${i + 1}. 📢 ${item.name} (event)`);
      }
    });
    
  } else {
    console.log('❌ قرارداد در خروجی یافت نشد');
  }
  
} catch (error) {
  console.error('❌ خطا در کامپایل:', error.message);
}
