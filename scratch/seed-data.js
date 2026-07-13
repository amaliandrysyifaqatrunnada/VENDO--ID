import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log("Starting seed script...");
  
  // 1. Create/Ensure Admin User
  const adminEmail = "admin@vendorbackdrop.com";
  const adminPassword = "admin123";
  const adminName = "Adrian C.K. (PT. VENDOR BACKDROP INDONESIA)";
  const adminPhone = "081519542535";
  
  let adminId;

  try {
    // Check if user exists in auth or public users
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', adminEmail)
      .maybeSingle();

    if (existingUser) {
      console.log("Admin user already exists in public.users:", existingUser.id);
      adminId = existingUser.id;
    } else {
      console.log("Creating new Admin user...");
      
      // We will sign up via Auth API
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: adminEmail,
        password: adminPassword,
        options: {
          data: {
            full_name: adminName,
            phone: adminPhone
          }
        }
      });

      if (authError) {
        console.error("Auth signUp error (might be because email already registered in auth but not public):", authError.message);
        
        // If error, let's try sign in to get the ID
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: adminPassword
        });

        if (signInError) {
          throw new Error("Could not create or login admin user: " + signInError.message);
        }
        
        adminId = signInData.user.id;
      } else {
        adminId = authData.user.id;
      }

      console.log("Admin auth user ID:", adminId);

      // Insert profile with role = 'admin'
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .upsert([
          {
            id: adminId,
            email: adminEmail,
            full_name: adminName,
            phone: adminPhone,
            role: 'admin'
          }
        ])
        .select()
        .single();

      if (profileError) {
        throw new Error("Profile creation failed: " + profileError.message);
      }
      console.log("Admin profile registered in public.users!");
    }

    // Now, ensure admin role is 'admin' (just in case they were registered as 'user' before)
    await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', adminId);

    // 2. Add Vendor Services (Listings) using ONLY existing columns
    console.log("Seeding vendor services...");
    const vendorServices = [
      {
        title: "Backdrop L 3m x T 2.5m (Rangka Besi)",
        description: "Backdrop ukuran Lebar 3 meter x Tinggi 2.5 meter dengan spesifikasi premium:\n- Rangka besi kokoh & aman\n- Bahan flexi Korea kualitas tinggi (hi-res print)\n- Lampu sorot atas (2 unit)\n\nKet: Semua item merupakan barang sewa, dikembalikan setelah selesai masa sewanya.",
        category: "Decor",
        price: 2500000.00,
        location: "Kelapa Gading, Jakarta Utara",
        image_url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&auto=format&fit=crop&q=60",
        tags: ["backdrop", "sewa backdrop", "banner", "photobooth"],
        creator_id: adminId,
        status: "active"
      },
      {
        title: "Paket Backdrop Pernikahan Rustic Elegant L 4m x T 3m",
        description: "Paket dekorasi backdrop pernikahan bergaya rustic elegan.\n- Background kayu solid finishing rustic\n- Rangkaian bunga segar (fresh flowers) premium\n- Lighting LED hangat & spot lighting\n- Welcome board custom\n- Karpet bulu putih / rumput sintetis",
        category: "Decor",
        price: 4500000.00,
        location: "Jakarta, Bogor, Depok, Tangerang, Bekasi",
        image_url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&auto=format&fit=crop&q=60",
        tags: ["pernikahan", "wedding decoration", "rustic", "backdrop luxury"],
        creator_id: adminId,
        status: "active"
      },
      {
        title: "Backdrop Photobooth Ulang Tahun Anak (Karakter & Balon)",
        description: "Dekorasi backdrop ulang tahun anak bertema custom (kartun/superhero).\n- Backdrop papan busa (styrofoam) 3D cut-out\n- Balon organik garland 3 warna pilihan\n- Lampu neon sign umur/nama anak\n- Karpet lantai vinyl warna senada\n- Free jasa desain cetakan backdrop",
        category: "Decor",
        price: 1800000.00,
        location: "Jakarta Barat & Jakarta Selatan",
        image_url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&auto=format&fit=crop&q=60",
        tags: ["birthday decoration", "ulang tahun anak", "balon dekorasi"],
        creator_id: adminId,
        status: "active"
      }
    ];

    for (const service of vendorServices) {
      // Check if service already exists to avoid duplicates
      const { data: existing } = await supabase
        .from('events')
        .select('id')
        .eq('title', service.title)
        .maybeSingle();
      
      if (existing) {
        console.log(`Service "${service.title}" already exists.`);
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from('events')
          .insert([service])
          .select()
          .single();
        
        if (insertErr) {
          console.error(`Error inserting "${service.title}":`, insertErr);
        } else {
          console.log(`Successfully seeded: "${service.title}" with ID: ${inserted.id}`);
        }
      }
    }

    console.log("Seeding complete! You can now log in using:");
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log("Role: admin (Vendor)");

  } catch (error) {
    console.error("Seeding failed with error:", error);
  }
}

seed();
