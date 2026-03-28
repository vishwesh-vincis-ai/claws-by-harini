const fs = require('fs');
const https = require('https');

// Read .env.local
let envRaw;
try {
    envRaw = fs.readFileSync('.env.local', 'utf8');
} catch {
    console.error('Cannot find .env.local');
    process.exit(1);
}

let supabaseUrl = '';
let supabaseKey = '';

envRaw.split('\n').forEach(line => {
    if (line.startsWith('VITE_SUPABASE_URL=')) supabaseUrl = line.split('=')[1].trim();
    if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) supabaseKey = line.split('=')[1].trim();
});

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

// Ensure no trailing slash
if (supabaseUrl.endsWith('/')) supabaseUrl = supabaseUrl.slice(0, -1);

const placeholderProducts = [
  { name: 'Daisy Chiffon Claw', price: 299, category: 'Hair Claws', description: 'A delicate floral chiffon claw perfect for half-up styles.', active: true, images: ['/images/daisy.png'], colors: [] },
  { name: 'Classic Pearl Snap', price: 349, category: 'Hair Claws', description: 'Timeless elegance with faux pearls.', active: true, images: ['/images/pearl.png'], colors: [] },
  { name: 'Silk Lavender Bow', price: 499, category: 'Hair Claws', description: 'Luxurious silk bow claw.', active: true, images: ['/images/silk-lavender.png'], colors: [] },
  { name: 'Pastel Dream Set', price: 899, category: 'Claw Boxes', description: 'A curated box of 4 pastel colored matte claws.', active: true, images: ['/images/box-pastel.png'], colors: [] },
  { name: 'Luxury Gift Hamper', price: 1499, category: 'Gift Hampers', description: 'The ultimate gifting experience featuring our best sellers.', active: true, images: ['/images/hamper-luxury.png'], colors: [] }
];

async function seed() {
    console.log('Clearing old products...');
    await fetch(`${supabaseUrl}/rest/v1/products?id=not.eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
        }
    });

    console.log('Inserting products with images...');
    await fetch(`${supabaseUrl}/rest/v1/products`, {
        method: 'POST',
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        },
        body: JSON.stringify(placeholderProducts)
    });

    console.log('Done!');
}

seed().catch(console.error);
