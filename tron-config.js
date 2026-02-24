// تنظیمات شبکه Tron
module.exports = {
  // Nile Testnet (توصیه شده برای تست)
  nile: {
    fullNode: 'https://nile.trongrid.io',
    solidityNode: 'https://nile.trongrid.io',
    eventServer: 'https://nile.trongrid.io',
    networkId: '*',
    privateKey: process.env.TRON_PRIVATE_KEY || ''
  },
  
  // Shasta Testnet (جایگزین)
  shasta: {
    fullNode: 'https://api.shasta.trongrid.io',
    solidityNode: 'https://api.shasta.trongrid.io',
    eventServer: 'https://api.shasta.trongrid.io',
    networkId: '*',
    privateKey: process.env.TRON_PRIVATE_KEY || ''
  },
  
  // Mainnet (فقط وقتی مطمئن هستید!)
  mainnet: {
    fullNode: 'https://api.trongrid.io',
    solidityNode: 'https://api.trongrid.io',
    eventServer: 'https://api.trongrid.io',
    networkId: '*',
    privateKey: process.env.TRON_PRIVATE_KEY || ''
  }
};
