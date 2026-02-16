const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { searchCars, calculatePriority } = require('./index');
const { wasAlertSent, markAlertSent, cleanOldCache } = require('./cache');

const CLIENTS_DIR = path.join(__dirname, '..', '..', 'workspace', 'memory', 'clients');

/**
 * Load all active clients
 */
function loadClients() {
  if (!fs.existsSync(CLIENTS_DIR)) {
    console.log('No clients directory found');
    return [];
  }
  
  const files = fs.readdirSync(CLIENTS_DIR);
  const clients = [];
  
  for (const file of files) {
    if (!file.endsWith('.md')) continue;
    
    try {
      const filePath = path.join(CLIENTS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const client = parseClientFile(content);
      
      // Only include active clients (trial or paid)
      if (client.status === 'trial' || client.status === 'active') {
        clients.push(client);
      }
    } catch (err) {
      console.error(`Error loading client ${file}:`, err.message);
    }
  }
  
  return clients;
}

/**
 * Parse client markdown file to extract JSON data
 */
function parseClientFile(content) {
  // Look for JSON block in markdown
  const jsonMatch = content.match(/```json\n([\s\S]+?)\n```/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[1]);
  }
  
  // Fallback: try to parse the whole content
  return JSON.parse(content);
}

/**
 * Format alert message for WhatsApp
 */
function formatAlert(listing, isPriority) {
  const lines = [];
  
  if (isPriority) {
    lines.push('🔥 *ALERTA PRIORITÁRIO*');
    lines.push('');
  }
  
  lines.push(`*${listing.title}*`);
  lines.push(`💰 R$ ${listing.price.toLocaleString('pt-BR')}`);
  
  if (listing.year) {
    lines.push(`📅 Ano: ${listing.year}`);
  }
  
  if (listing.km) {
    lines.push(`🏁 KM: ${listing.km.toLocaleString('pt-BR')}`);
  }
  
  if (listing.location) {
    lines.push(`📍 ${listing.location}`);
  }
  
  lines.push('');
  lines.push(`🔗 ${listing.url}`);
  lines.push('');
  lines.push('_Via Facebook Marketplace_');
  
  return lines.join('\n');
}

/**
 * Send alert via WhatsApp using OpenClaw CLI
 */
function sendAlert(clientPhone, message) {
  try {
    // Escape quotes and special characters
    const escapedMessage = message
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\$/g, '\\$');
    
    // Use OpenClaw CLI to send message
    const command = `openclaw agent --agent car-alert --to "${clientPhone}" --message "${escapedMessage}" --deliver`;
    
    execSync(command, { 
      stdio: 'inherit',
      shell: 'powershell.exe'
    });
    
    return true;
  } catch (err) {
    console.error(`Error sending alert to ${clientPhone}:`, err.message);
    return false;
  }
}

/**
 * Process alerts for one client
 */
async function processClient(client) {
  console.log(`\n📱 Processing client: ${client.name} (${client.phone})`);
  
  // Check if client has preferences
  if (!client.preferences) {
    console.log('No preferences set, skipping');
    return 0;
  }
  
  // Determine alert limit based on plan
  const alertLimits = {
    basic: 2,
    pro: 4,
    premium: 999 // effectively unlimited
  };
  
  const maxAlerts = alertLimits[client.plan] || 2;
  let sentCount = 0;
  
  try {
    // Search for cars on Facebook Marketplace
    console.log(`Searching Facebook Marketplace with criteria:`, client.preferences);
    const listings = await searchCars(client.preferences);
    
    console.log(`Found ${listings.length} potential matches`);
    
    // Sort by priority
    const withPriority = listings.map(listing => ({
      ...listing,
      priority: calculatePriority(listing, client.preferences)
    }));
    
    // Priority first, then regular
    withPriority.sort((a, b) => {
      if (a.priority && !b.priority) return -1;
      if (!a.priority && b.priority) return 1;
      return 0;
    });
    
    // Send alerts (up to limit)
    for (const listing of withPriority) {
      if (sentCount >= maxAlerts) {
        console.log(`Reached alert limit for ${client.plan} plan (${maxAlerts})`);
        break;
      }
      
      // Check if already sent
      if (wasAlertSent(listing.id, client.phone)) {
        console.log(`Skipping ${listing.id} - already sent`);
        continue;
      }
      
      // Format and send alert
      const message = formatAlert(listing, listing.priority);
      
      console.log(`Sending alert ${sentCount + 1}/${maxAlerts}: ${listing.title}`);
      
      if (sendAlert(client.phone, message)) {
        markAlertSent(listing.id, client.phone);
        sentCount++;
        
        // Wait 5 seconds between alerts
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
    
    console.log(`✅ Sent ${sentCount} alerts to ${client.name}`);
    return sentCount;
    
  } catch (err) {
    console.error(`Error processing client ${client.name}:`, err.message);
    return 0;
  }
}

/**
 * Main function - process all clients
 */
async function main() {
  console.log('🏎️  Car Alert Service - Facebook Marketplace Job');
  console.log('===================================================');
  console.log(`Started at: ${new Date().toISOString()}\n`);
  
  // Clean old cache entries
  cleanOldCache();
  
  // Load clients
  const clients = loadClients();
  console.log(`Found ${clients.length} active clients\n`);
  
  if (clients.length === 0) {
    console.log('No active clients to process');
    return;
  }
  
  // Process each client
  let totalAlerts = 0;
  for (const client of clients) {
    const sent = await processClient(client);
    totalAlerts += sent;
    
    // Wait 10 seconds between clients
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
  
  console.log('\n===================================================');
  console.log(`✅ Job completed`);
  console.log(`Total alerts sent: ${totalAlerts}`);
  console.log(`Finished at: ${new Date().toISOString()}`);
}

// Run if called directly
if (require.main === module) {
  main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}

module.exports = { main };
