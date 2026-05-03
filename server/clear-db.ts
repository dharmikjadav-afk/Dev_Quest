import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; 

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function clear() {
  console.log('☢️ Starting Nuclear DB Wipe...');
  
  // Disable RLS might be needed if service role isn't enough, 
  // but usually service role bypasses RLS.
  
  const { error: qError } = await supabase.from('quests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (qError) console.error('Quests Wipe Error:', qError);
  else console.log('✅ Quests Cleared');

  const { error: rError } = await supabase.from('roadmaps').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (rError) console.error('Roadmaps Wipe Error:', rError);
  else console.log('✅ Roadmaps Cleared');

  console.log('🏁 Board is now CLEAN.');
}

clear();
