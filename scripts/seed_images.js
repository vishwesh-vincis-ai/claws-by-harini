import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase env vars in .env.local!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Map categories/names to placeholder images
const imageMap = {
  'Daisy Chiffon Claw': '/images/daisy.png',
  'Classic Pearl Snap': '/images/pearl.png',
  'Silk Lavender Bow': '/images/silk-lavender.png',
  'Pastel Dream Set': '/images/box-pastel.png',
  'Luxury Gift Hamper': '/images/hamper-luxury.png'
};

const placeholderProducts = [
  { name: 'Daisy Chiffon Claw', price: 299, category: 'Hair Claws', description: 'A delicate floral chiffon claw perfect for half-up styles.', active: true, images: ['/images/daisy.png'], colors: [] },
  { name: 'Classic Pearl Snap', price: 349, category: 'Hair Claws', description: 'Timeless elegance with faux pearls.', active: true, images: ['/images/pearl.png'], colors: [] },
  { name: 'Silk Lavender Bow', price: 499, category: 'Hair Claws', description: 'Luxurious silk bow claw.', active: true, images: ['/images/silk-lavender.png'], colors: [] },
  { name: 'Pastel Dream Set', price: 899, category: 'Claw Boxes', description: 'A curated box of 4 pastel colored matte claws.', active: true, images: ['/images/box-pastel.png'], colors: [] },
  { name: 'Luxury Gift Hamper', price: 1499, category: 'Gift Hampers', description: 'The ultimate gifting experience featuring our best sellers.', active: true, images: ['/images/hamper-luxury.png'], colors: [] }
];

async function seed() {
  console.log("Emptying old products...");
  await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000'); // delete all
  
  console.log("Inserting placeholder products mapped to local images...");
  const { error } = await supabase.from('products').insert(placeholderProducts);
  
  if (error) {
    console.error("Error inserting:", error);
  } else {
    console.log("Successfully seeded database with placeholder images!");
  }
}

seed();
