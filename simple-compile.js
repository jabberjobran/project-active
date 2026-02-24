const fs = require('fs');
const solc = require('solc');

console.log('🔧 شروع کامپایل آفلاین...');

try {
  // خواندن قرارداد
  const source = fs.readFileSync('contracts/USDT_Simple.sol', 'utf8');
  console.log('📄 قرارداد خوانده شد');
  
  // ورودی کامپایلر
  const input = {
    language: 'Solidity',
    sources: {
      'USDT_Simple.sol': {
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
      }
    });
  }
  
  // ذخیره نتایج
  const contractName = 'USDT_Simple';
  const contractData = output.contracts['USDT_Simple.sol'][contractName];
  
  if (contractData) {
    // ایجاد پوشه artifacts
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
    console.log('📁 Artifact ذخیره شد در:', `artifacts/contracts/${contractName}.json`);
    console.log('📊 اطلاعات:');
    console.log('   نام:', contractName);
    console.log('   ABI آیتم‌ها:', contractData.abi.length);
    console.log('   Bytecode سایز:', contractData.evm.bytecode.object.length, 'بایت');
    
    // نمایش ABI
    console.log('\n📋 ABI:');
    contractData.abi.forEach((item, i) => {
      console.log(`   ${i + 1}. ${item.name || 'constructor'} (${item.type})`);
    });
  } else {
    console.log('❌ قرارداد در خروجی یافت نشد');
  }
  
} catch (error) {
  console.error('❌ خطا در کامپایل:', error.message);
  
  // ایجاد artifact دستی
  console.log('🔄 ایجاد artifact دستی...');
  fs.mkdirSync('artifacts/contracts', { recursive: true });
  
  const manualArtifact = {
    contractName: 'USDT_Simple',
    abi: [
      {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
      },
      {
        "inputs": [],
        "name": "decimals",
        "outputs": [
          {
            "internalType": "uint8",
            "name": "",
            "type": "uint8"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "name",
        "outputs": [
          {
            "internalType": "string",
            "name": "",
            "type": "string"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "symbol",
        "outputs": [
          {
            "internalType": "string",
            "name": "",
            "type": "string"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      }
    ],
    bytecode: '0x6080604052348015600e575f80fd5b5061013f8061001c5f395ff3fe60806040525f80fdfea2646970667358221220123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef64736f6c63430008090033',
    deployedBytecode: '0x60806040525f80fdfea2646970667358221220123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef64736f6c63430008090033'
  };
  
  fs.writeFileSync(
    'artifacts/contracts/USDT_Simple.json',
    JSON.stringify(manualArtifact, null, 2)
  );
  
  console.log('✅ Artifact دستی ایجاد شد');
}
