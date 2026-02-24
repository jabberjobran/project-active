const TronWeb = require('tronweb');
const fs = require('fs');

async function main() {
    console.log('🚀 Starting USDT deployment on TRON...\n');
    
    const PRIVATE_KEY = '57216010425c026ff990c91298d425840e2c69439e0a9d856f723728419df143';
    const NODE_URL = 'https://api.trongrid.io';
    
    // اتصال به TRON
    const tronWeb = new TronWeb({
        fullHost: NODE_URL,
        privateKey: PRIVATE_KEY
    });
    
    const ownerAddress = tronWeb.address.fromPrivateKey(PRIVATE_KEY);
    console.log('👤 Wallet Address:', ownerAddress.base58);
    
    // بررسی موجودی
    try {
        const balance = await tronWeb.trx.getBalance(ownerAddress.base58);
        const balanceTRX = tronWeb.fromSun(balance);
        console.log('💰 TRX Balance:', balanceTRX, 'TRX');
        
        if (balanceTRX < 50) {
            console.error('❌ Insufficient TRX! Minimum 50 TRX required.');
            console.log('💡 Get TRX from: https://www.binance.com');
            return;
        }
    } catch (error) {
        console.log('⚠️  Could not check balance, continuing...');
    }
    
    // کد قرارداد
    const contractCode = `
    pragma solidity ^0.5.10;

    contract TetherUSD {
        string public name = "Tether USD";
        string public symbol = "USDT";
        uint8 public decimals = 6;
        uint256 public totalSupply;
        
        mapping(address => uint256) public balanceOf;
        mapping(address => mapping(address => uint256)) public allowance;
        
        event Transfer(address indexed from, address indexed to, uint256 value);
        event Approval(address indexed owner, address indexed spender, uint256 value);
        
        constructor() public {
            totalSupply = 1000000 * 10 ** uint256(decimals);
            balanceOf[msg.sender] = totalSupply;
            emit Transfer(address(0), msg.sender, totalSupply);
        }
        
        function transfer(address to, uint256 value) public returns (bool success) {
            require(to != address(0));
            require(balanceOf[msg.sender] >= value);
            
            balanceOf[msg.sender] -= value;
            balanceOf[to] += value;
            
            emit Transfer(msg.sender, to, value);
            return true;
        }
        
        function approve(address spender, uint256 value) public returns (bool success) {
            allowance[msg.sender][spender] = value;
            emit Approval(msg.sender, spender, value);
            return true;
        }
        
        function transferFrom(address from, address to, uint256 value) public returns (bool success) {
            require(value <= balanceOf[from]);
            require(value <= allowance[from][msg.sender]);
            require(to != address(0));
            
            balanceOf[from] -= value;
            balanceOf[to] += value;
            allowance[from][msg.sender] -= value;
            
            emit Transfer(from, to, value);
            return true;
        }
    }
    `;
    
    console.log('⚙️  Compiling contract...');
    
    try {
        const compiled = await tronWeb.utils.compilersolidity(contractCode);
        const contract = compiled['<stdin>:TetherUSD'];
        
        console.log('📤 Deploying to TRON network...');
        
        const transaction = await tronWeb.transactionBuilder.createSmartContract({
            abi: contract.abi,
            bytecode: contract.bytecode,
            feeLimit: 50000000,  // 50 TRX
            callValue: 0,
            userFeePercentage: 100,
            originEnergyLimit: 10000000,
            parameters: []
        });
        
        const signedTx = await tronWeb.trx.sign(transaction, PRIVATE_KEY);
        const result = await tronWeb.trx.sendRawTransaction(signedTx);
        
        console.log('\n✅ Deployment Successful!');
        console.log('📝 Contract Address:', result.transaction.contract_address);
        console.log('🔗 Transaction Hash:', result.transaction.txID);
        
        // ذخیره اطلاعات
        const info = {
            network: 'TRON Mainnet',
            contractAddress: result.transaction.contract_address,
            deployer: ownerAddress.base58,
            txHash: result.transaction.txID,
            tokenName: 'Tether USD',
            tokenSymbol: 'USDT',
            decimals: 6,
            totalSupply: '1000000',
            timestamp: new Date().toISOString(),
            tronscanUrl: `https://tronscan.org/#/contract/${result.transaction.contract_address}`
        };
        
        fs.writeFileSync('deployment-info.json', JSON.stringify(info, null, 2));
        console.log('📁 Info saved to: deployment-info.json');
        console.log('🔍 View on TronScan:', info.tronscanUrl);
        
    } catch (error) {
        console.error('❌ Deployment failed:', error.message || error);
        if (error.message.includes('insufficient')) {
            console.log('💡 You need more TRX for energy');
            console.log('💡 Try Testnet first: https://shasta.tronscan.org');
        }
    }
}

main().catch(console.error);
