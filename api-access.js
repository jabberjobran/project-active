// دسترسی مستقیم به قرارداد از طریق API
const https = require('https');

const CONTRACT_ADDRESS = '419b77f3089ad8d2bcc4e5a246801dc51754c38ca3';
const BASE_URL = 'https://nile.trongrid.io';

async function checkViaAPI() {
  console.log('📡 دسترسی مستقیم از طریق API\n');
  
  // 1. اطلاعات قرارداد
  console.log('1. دریافت اطلاعات قرارداد...');
  await getRequest(`/v1/contracts/${CONTRACT_ADDRESS}`);
  
  // 2. تراکنش‌ها
  console.log('\n2. دریافت تراکنش‌ها...');
  await getRequest(`/v1/contracts/${CONTRACT_ADDRESS}/transactions?limit=3`);
  
  // 3. رویدادها (Events)
  console.log('\n3. دریافت رویدادها...');
  await getRequest(`/v1/contracts/${CONTRACT_ADDRESS}/events?limit=3`);
  
  // 4. اطلاعات حساب
  console.log('\n4. بررسی حساب قرارداد...');
  await getRequest(`/v1/accounts/${CONTRACT_ADDRESS}`);
}

function getRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'nile.trongrid.io',
      port: 443,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          console.log(`✅ ${path}: ${res.statusCode}`);
          if (json.data && json.data.length > 0) {
            console.log(`   نتایج: ${json.data.length} آیتم`);
          }
          resolve(json);
        } catch (e) {
          console.log(`📄 ${path}: ${data.substring(0, 100)}...`);
          resolve(data);
        }
      });
    });
    
    req.on('error', (error) => {
      console.log(`❌ ${path}: ${error.message}`);
      resolve(null);
    });
    
    req.setTimeout(10000, () => {
      console.log(`⏰ ${path}: Timeout`);
      req.destroy();
      resolve(null);
    });
    
    req.end();
  });
}

checkViaAPI();
