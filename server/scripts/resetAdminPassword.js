import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

// Load .env from project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

if (!VITE_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  process.exit(1);
}

const supabase = createClient(VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function reset() {
  try {
    const email = process.argv[2] || 'admin@system.com';
    const newPassword = process.argv[3] || 'Admin123!';

    // Ensure user exists
    const { data: user, error: fetchErr } = await supabase
      .from('users')
      .select('id, email, role')
      .eq('email', email)
      .single();

    if (fetchErr || !user) {
      console.error('User not found or fetch error:', fetchErr?.message);
      process.exit(1);
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    const { error: updateErr } = await supabase
      .from('users')
      .update({ password: hashed })
      .eq('id', user.id);

    if (updateErr) {
      console.error('Failed to update password:', updateErr.message);
      process.exit(1);
    }

    console.log(`Password reset successful for ${email}.`);
  } catch (e) {
    console.error('Unexpected error:', e);
    process.exit(1);
  }
}

reset();
