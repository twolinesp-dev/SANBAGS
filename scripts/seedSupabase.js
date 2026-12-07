/**
 * scripts/seedSupabase.js
 *
 * Migrates users from the local SQLite auth.db into Supabase,
 * OR creates fresh default users if SQLite is not present.
 *
 * Usage:
 *   node scripts/seedSupabase.js
 *
 * Requires these env vars in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seedUsers() {
  const dbPath = path.join(process.cwd(), 'data', 'auth.db');
  let usersToSeed = [];

  if (fs.existsSync(dbPath)) {
    // Migrate from existing SQLite
    console.log('Found existing auth.db — migrating users from SQLite...');
    const Database = require('better-sqlite3');
    const db = new Database(dbPath);
    const rows = db.prepare('SELECT username, password_hash, role FROM users').all();
    usersToSeed = rows.map(r => ({
      username: r.username,
      password_hash: r.password_hash,
      role: r.role,
    }));
    console.log(`Found ${usersToSeed.length} user(s) in SQLite.`);
  } else {
    // Seed fresh defaults
    console.log('No auth.db found — seeding default users...');
    const defaultPasswords = [
      { username: 'admin',    password: 'AdminUser@2026!',    role: 'admin' },
      { username: 'messages', password: 'MessagesUser@2026!', role: 'messages' },
    ];
    for (const u of defaultPasswords) {
      const hash = await bcrypt.hash(u.password, 10);
      usersToSeed.push({ username: u.username, password_hash: hash, role: u.role });
    }
  }

  for (const user of usersToSeed) {
    const { error } = await supabase
      .from('users')
      .upsert({ username: user.username, password_hash: user.password_hash, role: user.role },
               { onConflict: 'username' });
    if (error) {
      console.error(`  ✗ Failed to upsert ${user.username}:`, error.message);
    } else {
      console.log(`  ✓ Upserted user: ${user.username} (${user.role})`);
    }
  }
}

async function seedSiteConfig() {
  const imagesPath = path.join(process.cwd(), 'data', 'images.json');

  if (!fs.existsSync(imagesPath)) {
    console.log('No images.json found — skipping site_config seed.');
    return;
  }

  console.log('Migrating images.json → site_config...');
  const raw = JSON.parse(fs.readFileSync(imagesPath, 'utf-8'));

  const { error } = await supabase
    .from('site_config')
    .upsert({
      id: 1,
      hero: raw.hero ?? { mainImage: '' },
      banners: raw.banners ?? [],
      products: raw.products ?? [],
      manufacturing: raw.manufacturing ?? { image: '' },
      parallax: raw.parallax ?? [],
      content: raw.content ?? {},
      section_order: raw.sectionOrder ?? [],
    }, { onConflict: 'id' });

  if (error) {
    console.error('  ✗ Failed to seed site_config:', error.message);
  } else {
    console.log('  ✓ site_config seeded from images.json');
  }
}

async function main() {
  console.log('\n🚀 Sanbags → Supabase seed script\n');
  await seedUsers();
  await seedSiteConfig();
  console.log('\n✅ Done.\n');
}

main().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});

