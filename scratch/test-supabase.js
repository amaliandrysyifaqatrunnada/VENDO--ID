import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
  try {
    const adminId = "372f1ae6-16bb-45a0-ac05-441d306ecaef";
    
    // Find an event ID to use
    const { data: events } = await supabase.from('events').select('id').limit(1);
    let eventId;
    if (events && events.length > 0) {
      eventId = events[0].id;
    } else {
      // Create a temporary event (using existing columns)
      const { data: tempEvent } = await supabase
        .from('events')
        .insert([{
          title: "Temp Event",
          description: "Temp...",
          category: "Decor",
          price: 100,
          location: "Jakarta",
          creator_id: adminId
        }])
        .select()
        .single();
      eventId = tempEvent.id;
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          event_id: eventId,
          user_id: adminId
        }
      ])
      .select();

    if (error) {
      console.log("Booking Insert failed. Error details:", error);
    } else {
      console.log("Booking Insert succeeded!");
      console.log("Columns in bookings table:", Object.keys(data[0]));
      // Clean up booking
      await supabase.from('bookings').delete().eq('id', data[0].id);
    }
  } catch (err) {
    console.error("Test error:", err);
  }
}

testInsert();
