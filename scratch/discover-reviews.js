import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function discover() {
  try {
    // 1. Sign in
    console.log("Signing in...");
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: "admin@vendorbackdrop.com",
      password: "admin123"
    });

    if (authError) {
      throw new Error("Sign in failed: " + authError.message);
    }
    
    const userId = authData.user.id;
    console.log("Signed in! User ID:", userId);

    // Find an event ID
    const { data: events } = await supabase.from('events').select('id').limit(1);
    if (!events || events.length === 0) {
      console.log("No events found in table to reference!");
      return;
    }
    const eventId = events[0].id;
    console.log("Using event ID:", eventId);

    // Try minimal insert
    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          event_id: eventId,
          user_id: userId,
          rating: 5,
          comment: "Bagus sekali!"
        }
      ])
      .select();

    if (error) {
      console.log("Discovery failed. Error:", error);
      
      // Let's try alternative field names if it was column missing error
      // But RLS could still be the issue, let's see.
    } else {
      console.log("Discovery succeeded! Columns in reviews:", Object.keys(data[0]));
      // Clean up
      await supabase.from('reviews').delete().eq('id', data[0].id);
    }
  } catch (err) {
    console.error("Test error:", err);
  }
}

discover();
