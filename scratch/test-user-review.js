import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testUserReview() {
  try {
    // 1. Sign in as customer
    console.log("Signing in as customer (putri@gmail.com)...");
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: "putri@gmail.com",
      password: "user123"
    });

    if (authError) {
      console.log("Auth error:", authError.message);
      return;
    }

    const userId = authData.user.id;
    console.log("Signed in! User ID:", userId);

    // Get an event ID
    const { data: events } = await supabase.from('events').select('id').limit(1);
    const eventId = events[0].id;

    // 2. Try to insert review
    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          event_id: eventId,
          user_id: userId,
          rating: 5,
          comment: "Testing user review RLS"
        }
      ])
      .select('*, user:users(id, full_name, avatar_url)')
      .single();

    if (error) {
      console.log("Insert failed. Error details:", error);
    } else {
      console.log("Insert succeeded!", data);
      // Clean up
      await supabase.from('reviews').delete().eq('id', data.id);
    }
  } catch (err) {
    console.error("Script error:", err);
  }
}

testUserReview();
