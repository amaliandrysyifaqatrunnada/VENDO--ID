import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkReviews() {
  try {
    const { data, error } = await supabase.from('reviews').select('*').limit(5);
    if (error) {
      console.log("Error querying 'reviews' table:", error);
    } else {
      console.log("'reviews' table exists! Found rows:", data);
    }
  } catch (err) {
    console.error("Test error:", err);
  }
}

checkReviews();
