import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedReviews() {
  console.log("Starting seeding of reviews...");

  const clients = [
    { email: "putri@gmail.com", password: "user123", name: "Putri Hariyani", phone: "08123456789" },
    { email: "budi@gmail.com", password: "user123", name: "Budi Santoso", phone: "08569876543" },
    { email: "siti@gmail.com", password: "user123", name: "Siti Aminah", phone: "08771234567" }
  ];

  try {
    // 1. Ensure clients are registered and get their authenticated sessions
    const clientSessions = [];
    for (const client of clients) {
      console.log(`Ensuring client ${client.email} is registered...`);
      
      // Check if user profile exists
      const { data: existingProfile } = await supabase
        .from('users')
        .select('id')
        .eq('email', client.email)
        .maybeSingle();

      let userId;
      if (existingProfile) {
        userId = existingProfile.id;
        console.log(`Client ${client.name} already exists. Logging in...`);
      } else {
        // Sign up
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: client.email,
          password: client.password,
          options: {
            data: {
              full_name: client.name,
              phone: client.phone
            }
          }
        });

        if (signUpError) {
          console.error(`Sign up error for ${client.email}:`, signUpError.message);
          // Try to log in anyway in case auth user exists but public profile does not
        } else {
          userId = authData.user.id;
        }

        // Insert public profile
        const { error: profileError } = await supabase
          .from('users')
          .upsert([{
            id: userId || authData?.user?.id,
            email: client.email,
            full_name: client.name,
            phone: client.phone,
            role: 'user'
          }]);

        if (profileError) {
          console.error(`Failed to create public profile for ${client.name}:`, profileError.message);
        }
      }

      // Sign in to get user session client
      const clientSupabase = createClient(supabaseUrl, supabaseKey);
      const { data: signInData, error: signInError } = await clientSupabase.auth.signInWithPassword({
        email: client.email,
        password: client.password
      });

      if (signInError) {
        console.error(`Failed to sign in client ${client.email}:`, signInError.message);
      } else {
        clientSessions.push({
          name: client.name,
          client: clientSupabase,
          userId: signInData.user.id
        });
      }
    }

    if (clientSessions.length === 0) {
      throw new Error("No clients successfully signed in to seed reviews.");
    }

    // 2. Fetch all events to review
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title');

    if (eventsError || !events || events.length === 0) {
      throw new Error("No events found to seed reviews for.");
    }

    console.log(`Found ${events.length} events. Seeding review records...`);

    const reviewTemplates = [
      { rating: 5, comment: "Sangat memuaskan! Backdrop-nya rapi banget dan lampu sorotnya pas. Pemasangan cepat." },
      { rating: 5, comment: "Pelayanannya ramah, responsif, dan kualitas bahan flexi-nya tebal. Rekomen banget!" },
      { rating: 4, comment: "Hasil dekorasinya bagus banget sesuai request, cuma waktu pasang agak telat setengah jam tapi dimaafkan karena hasilnya keren." },
      { rating: 5, comment: "Kateringnya enak-enak, porsi berlebih dan semua tamu memuji rasanya. Pelayanan bersih." },
      { rating: 4, comment: "Foto dan videonya cinematic abis, album kolasenya elegan. Sedikit lama nunggu editannya tapi worth it!" },
      { rating: 5, comment: "Band akustiknya asyik, vokalis suaranya merdu banget dan bisa request lagu-lagu romantis." },
      { rating: 5, comment: "MC-nya seru, bisa mencairkan suasana. Alat musik keyboard solo juga syahdu banget." },
      { rating: 5, comment: "Proses cepat, pengerjaan rapi, dan admin sangat kooperatif. Terima kasih PT Vendor Backdrop Indonesia!" }
    ];

    let reviewCount = 0;
    for (const event of events) {
      // Pick 1-2 random clients to review this event
      const numReviews = Math.floor(Math.random() * 2) + 1; // 1 or 2 reviews per event
      const shuffledSessions = [...clientSessions].sort(() => 0.5 - Math.random());

      for (let i = 0; i < Math.min(numReviews, shuffledSessions.length); i++) {
        const session = shuffledSessions[i];
        
        // Pick a random review template
        const template = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];

        // Check if review already exists for this user and event to avoid duplicates
        const { data: existingReview } = await supabase
          .from('reviews')
          .select('id')
          .eq('event_id', event.id)
          .eq('user_id', session.userId)
          .maybeSingle();

        if (existingReview) {
          continue;
        }

        // Insert review using the authenticated client session
        const { error: reviewError } = await session.client
          .from('reviews')
          .insert([{
            event_id: event.id,
            user_id: session.userId,
            rating: template.rating,
            comment: template.comment
          }]);

        if (reviewError) {
          console.error(`Failed to insert review for "${event.title}" by ${session.name}:`, reviewError.message);
        } else {
          console.log(`Seeded review for "${event.title}" by ${session.name} (${template.rating} Stars)`);
          reviewCount++;
        }
      }
    }

    console.log(`Seeding complete! Successfully added ${reviewCount} reviews to the 'reviews' table.`);

  } catch (error) {
    console.error("Seeding reviews failed with error:", error);
  }
}

seedReviews();
