const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const COOKIES_FILE = path.join(__dirname, 'cookies.json');

async function loginAndSaveCookies() {
  console.log('🏎️  Facebook Marketplace - Login Setup');
  console.log('==========================================\n');
  
  console.log('Este script vai abrir o Facebook em um browser.');
  console.log('Você deve fazer login manualmente.');
  console.log('Os cookies serão salvos para uso futuro.\n');
  
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null,
    args: ['--start-maximized']
  });
  
  const page = await browser.newPage();
  
  console.log('Abrindo Facebook Marketplace...\n');
  await page.goto('https://www.facebook.com/marketplace', {
    waitUntil: 'networkidle2'
  });
  
  console.log('═══════════════════════════════════════════');
  console.log('POR FAVOR:');
  console.log('1. Faça login no Facebook (se necessário)');
  console.log('2. Navegue até o Marketplace');
  console.log('3. Certifique-se que está logado');
  console.log('4. Pressione ENTER aqui no terminal quando terminar');
  console.log('═══════════════════════════════════════════\n');
  
  await waitForEnter();
  
  console.log('\n✅ Salvando cookies...');
  const cookies = await page.cookies();
  fs.writeFileSync(COOKIES_FILE, JSON.stringify(cookies, null, 2));
  
  console.log(`✅ ${cookies.length} cookies salvos em: ${COOKIES_FILE}`);
  console.log('\n✅ Setup completo!');
  console.log('\nAgora o scraper pode usar estes cookies automaticamente.');
  console.log('Execute: node test-search.js para testar\n');
  
  await browser.close();
}

async function loadCookies() {
  if (!fs.existsSync(COOKIES_FILE)) {
    return null;
  }
  
  try {
    const cookiesString = fs.readFileSync(COOKIES_FILE, 'utf8');
    return JSON.parse(cookiesString);
  } catch (err) {
    console.error('Error loading cookies:', err.message);
    return null;
  }
}

function waitForEnter() {
  return new Promise(resolve => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    rl.question('', () => {
      rl.close();
      resolve();
    });
  });
}

// Export for use in other files
module.exports = { loadCookies, COOKIES_FILE };

// Run if called directly
if (require.main === module) {
  loginAndSaveCookies()
    .catch(err => {
      console.error('❌ Error:', err);
      process.exit(1);
    });
}
