const TronWeb = require('tronweb');

class USDTManager {
  constructor(privateKey) {
    this.tronWeb = new TronWeb({
      fullHost: 'https://nile.trongrid.io',
      privateKey: privateKey
    });
    
    this.contractAddress = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';
    this.abi = this.getABI();
  }
  
  getABI() {
    return [
      // View functions
      { constant: true, inputs: [], name: "name", outputs: [{name: "", type: "string"}], type: "function" },
      { constant: true, inputs: [], name: "symbol", outputs: [{name: "", type: "string"}], type: "function" },
      { constant: true, inputs: [], name: "decimals", outputs: [{name: "", type: "uint8"}], type: "function" },
      { constant: true, inputs: [], name: "totalSupply", outputs: [{name: "", type: "uint256"}], type: "function" },
      { constant: true, inputs: [{name: "_owner", type: "address"}], name: "balanceOf", outputs: [{name: "balance", type: "uint256"}], type: "function" },
      { constant: true, inputs: [{name: "_owner", type: "address"}, {name: "_spender", type: "address"}], name: "allowance", outputs: [{name: "remaining", type: "uint256"}], type: "function" },
      
      // Transaction functions
      { constant: false, inputs: [{name: "_to", type: "address"}, {name: "_value", type: "uint256"}], name: "transfer", outputs: [{name: "success", type: "bool"}], type: "function" },
      { constant: false, inputs: [{name: "_spender", type: "address"}, {name: "_value", type: "uint256"}], name: "approve", outputs: [{name: "success", type: "bool"}], type: "function" },
      { constant: false, inputs: [{name: "_from", type: "address"}, {name: "_to", type: "address"}, {name: "_value", type: "uint256"}], name: "transferFrom", outputs: [{name: "success", type: "bool"}], type: "function" },
      { constant: false, inputs: [{name: "_to", type: "address"}, {name: "_value", type: "uint256"}], name: "mint", outputs: [], type: "function" },
      { constant: false, inputs: [{name: "_value", type: "uint256"}], name: "burn", outputs: [], type: "function" }
    ];
  }
  
  async getInfo() {
    const contract = await this.tronWeb.contract(this.abi, this.contractAddress);
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      contract.name().call(),
      contract.symbol().call(),
      contract.decimals().call(),
      contract.totalSupply().call()
    ]);
    
    return {
      name,
      symbol,
      decimals: decimals.toString(),
      totalSupply: totalSupply.toString(),
      totalSupplyFormatted: totalSupply / (10 ** parseInt(decimals))
    };
  }
  
  async getBalance(address = null) {
    const contract = await this.tronWeb.contract(this.abi, this.contractAddress);
    const targetAddress = address || this.tronWeb.address.fromPrivateKey(this.tronWeb.defaultPrivateKey);
    const balance = await contract.balanceOf(targetAddress).call();
    const decimals = await contract.decimals().call();
    
    return {
      raw: balance.toString(),
      formatted: balance / (10 ** parseInt(decimals))
    };
  }
  
  async transfer(to, amount) {
    const contract = await this.tronWeb.contract(this.abi, this.contractAddress);
    const decimals = await contract.decimals().call();
    const scaledAmount = amount * (10 ** parseInt(decimals));
    
    const tx = await contract.transfer(to, scaledAmount).send({
      feeLimit: 100000000
    });
    
    return tx;
  }
  
  async mint(to, amount) {
    const contract = await this.tronWeb.contract(this.abi, this.contractAddress);
    const decimals = await contract.decimals().call();
    const scaledAmount = amount * (10 ** parseInt(decimals));
    
    const tx = await contract.mint(to, scaledAmount).send({
      feeLimit: 100000000
    });
    
    return tx;
  }
}

// استفاده نمونه
async function main() {
  if (!process.env.TRON_PRIVATE_KEY) {
    console.log('❌ کلید خصوصی تنظیم نشده');
    return;
  }
  
  const manager = new USDTManager(process.env.TRON_PRIVATE_KEY);
  
  console.log('🏦 مدیریت توکن USDT\n');
  
  // دریافت اطلاعات
  const info = await manager.getInfo();
  console.log('📊 اطلاعات توکن:');
  console.log('نام:', info.name);
  console.log('نماد:', info.symbol);
  console.log('اعشار:', info.decimals);
  console.log('عرضه کل:', info.totalSupplyFormatted, info.symbol);
  
  // دریافت موجودی
  const balance = await manager.getBalance();
  console.log('\n💰 موجودی شما:', balance.formatted, info.symbol);
}

if (require.main === module) {
  main();
}

module.exports = USDTManager;
