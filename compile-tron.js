const fs = require('fs');
const solc = require('solc');

console.log('🔧 کامپایل نسخه Tron...');

const source = fs.readFileSync('contracts/USDT_TRC20_Tron.sol', 'utf8');

const input = {
  language: 'Solidity',
  sources: {
    'USDT_TRC20_Tron.sol': {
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

const output = JSON.parse(solc.compile(JSON.stringify(input)));

const contractName = 'USDT_TRC20_Tron';
const contractData = output.contracts['USDT_TRC20_Tron.sol'][contractName];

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

console.log('✅ کامپایل Tron version موفق!');
console.log('📊 Bytecode size:', contractData.evm.bytecode.object.length);
