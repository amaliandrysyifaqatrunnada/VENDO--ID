import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedMore() {
  console.log("Starting bulk database seeding of vendor services...");
  const adminId = "372f1ae6-16bb-45a0-ac05-441d306ecaef"; // Default Admin/Vendor ID

  const services = [
    {
      title: "Dekorasi Lamaran Wood Rustic (Engagement Backdrop)",
      description: "Dekorasi lamaran bertema kayu rustic yang hangat dan kekinian.\n- Backdrop papan lingkaran/persegi kayu\n- Rangkaian bunga artificial premium (bisa request warna)\n- Lighting spotlight & LED strip hangat\n- 2 Kursi kayu lamaran & meja kecil dekorasi\n- Papan nama akrilik laser cut custom\n\nKet: Semua properti berstatus sewa.",
      category: "Decor",
      price: 1500000.00,
      location: "Jakarta, Depok, Tangerang",
      image_url: "https://images.unsplash.com/photo-1545232979-8bf34eb9757b?w=600&auto=format&fit=crop&q=60",
      tags: ["engagement", "lamaran", "rustic decor", "wood backdrop"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Paket Aqiqah & Syukuran Premium (Backdrop & Bunga Segar)",
      description: "Dekorasi Aqiqah mewah untuk sang buah hati.\n- Backdrop tirai dengan ornamen daun/balon\n- Keranjang bayi dekoratif premium\n- Hiasan bunga segar (fresh flower) sekeliling keranjang\n- Lampu LED hias & tulisan nama anak\n- Karpet bulu tebal putih\n\nKet: Semua properti berstatus sewa.",
      category: "Decor",
      price: 2200000.00,
      location: "Jakarta, Bekasi, Tangerang",
      image_url: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600&auto=format&fit=crop&q=60",
      tags: ["aqiqah", "syukuran bayi", "dekorasi aqiqah", "baby nest"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Premium Catering Buffet (Prasmanan) - Min. 100 Pax",
      description: "Paket katering prasmanan lezat untuk berbagai acara formal/pernikahan.\n- Menu lengkap: Nasi putih, soup pilihan, hidangan ayam, olahan daging sapi, ikan fillet, salad, buah potong, puding dessert, soft drinks\n- Dekorasi meja prasmanan mewah & elegan\n- Peralatan makan lengkap premium stainless\n- Pelayanan pramusaji profesional sepanjang acara\n\nKet: Harga tertera adalah per paket minimal 100 pax.",
      category: "Catering",
      price: 7500000.00,
      location: "Jabodetabek Area",
      image_url: "https://images.unsplash.com/photo-1555244162-803834f70033?w=600&auto=format&fit=crop&q=60",
      tags: ["catering", "prasmanan", "buffet", "wedding food"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Nasi Box Premium Bento Set (Min. 50 Box)",
      description: "Paket nasi kotak premium bento set higienis & lezat.\n- Menu: Nasi kuning/putih wangian daun jeruk, ayam goreng lengkuas/daging rendang, sambal goreng ati kentang, telur balado, tumis buncis bakso, kerupuk udang, buah, air mineral\n- Packaging eksklusif mika sekat tebal ramah lingkungan\n- Sendok, garpu, & tisu steril terpisah\n\nKet: Harga tertera adalah total untuk minimal pemesanan 50 box.",
      category: "Catering",
      price: 1750000.00,
      location: "Jakarta & Tangerang Kota",
      image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60",
      tags: ["nasi box", "bento box", "konsumsi acara", "lunch box"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Sweet Corner & Dessert Table Custom Theme",
      description: "Meja pencuci mulut dekoratif bertema khusus untuk memeriahkan pesta.\n- Sajian manis: 12 Cupcakes custom, 12 Macarons, 15 Cake pops, 15 Donuts garland, Chocolate pudding cups, cookies hias\n- Dekorasi meja menyesuaikan tema pesta (ulang tahun/bridal shower)\n- Stand piring pajangan estetik & papan nama akrilik tema\n\nKet: Harga sudah termasuk dekorasi dan seluruh hidangan manis.",
      category: "Catering",
      price: 1200000.00,
      location: "Jakarta, Depok, Bekasi",
      image_url: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?w=600&auto=format&fit=crop&q=60",
      tags: ["dessert table", "sweet corner", "ulang tahun", "bridal shower"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Wedding Photo & Cinematic Video Package (Full Day)",
      description: "Dokumentasi pernikahan terlengkap oleh fotografer & videografer profesional.\n- 2 Fotografer & 1 Videografer berpengalaman\n- Waktu liputan up-to 10 jam (Akad / Pemberkatan & Resepsi)\n- Output: 1 Flashdisk berisi semua file foto hi-res editan, 1 Video cinematic 3-4 menit (highlight), 1 Video dokumenter penuh 20-30 menit\n- Free cetak album kolase mewah 20x30 cm isi 22 halaman dengan boks eksklusif\n- Free 1 Cetak foto 16RW (40x60cm) + bingkai blok minimalis",
      category: "Photography",
      price: 6000000.00,
      location: "Jabodetabek",
      image_url: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=600&auto=format&fit=crop&q=60",
      tags: ["wedding photo", "cinematic video", "dokumentasi nikah", "album kolase"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Prewedding Outdoor Portrait & Concept Session",
      description: "Sesi foto prewedding outdoor dengan konsep estetik dan sinematik.\n- Sesi foto 6 jam di 1 atau 2 lokasi outdoor pilihan\n- Pengarah gaya profesional agar pose terlihat natural\n- Output: 30 Foto terpilih yang sudah di-retouch (color graded), semua file mentah asli dikirim\n- Free cetak 2 foto ukuran 16R (40x50 cm) + Bingkai minimalis hitam/putih\n\nKet: Tiket masuk lokasi prewedding ditanggung oleh klien.",
      category: "Photography",
      price: 2500000.00,
      location: "Jakarta Area (PIK, Kota Tua, GBK)",
      image_url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&auto=format&fit=crop&q=60",
      tags: ["prewedding", "outdoor photo", "aesthetic portrait", "prewed jakarta"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Photobooth Instant Print 3 Jam Unlimited",
      description: "Souvenir foto cetak instan langsung jadi untuk tamu undangan acara.\n- Mesin cetak cepat termal kualitas tinggi (cetak dalam 12 detik)\n- Foto unlimited selama 3 jam pemakaian\n- 1 Fotografer, 1 Operator printer, & 1 Asisten kru\n- Aksesoris kacamata lucu, topi gokil, papan tulisan jenaka\n- Bingkai kertas (paper frame) berlogo custom nama acara\n- Free softcopy semua foto diunggah ke Google Drive setelah acara",
      category: "Photography",
      price: 3000000.00,
      location: "Jakarta & Tangerang",
      image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=60",
      tags: ["photobooth", "souvenir cetak", "foto instan", "wedding souvenir"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Paket Live Acoustic Band & Sound System 2000W",
      description: "Hiburan musik akustik profesional berkelas untuk memeriahkan pesta pernikahan / korporasi.\n- Formasi: 1 Vocalist (pria/wanita), 1 Acoustic Guitarist, 1 Cajon/Keyboard player\n- Durasi penampilan: 2x 45 menit (bisa diselingi jeda)\n- Sound System lengkap 2000 Watt (2 Active speakers, Mixer, 3 Wireless mics, kabel pendukung)\n- Operator sound system profesional\n- Bebas request list lagu favorit (Pop, Jazz, Love songs)",
      category: "Music",
      price: 3500500.00,
      location: "Jakarta, Tangerang, Bekasi",
      image_url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=60",
      tags: ["acoustic band", "live music", "sound system", "wedding band"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Professional Wedding MC & Solo Keyboardist",
      description: "Panduan acara pernikahan yang teratur dan seru dengan iringan solo keyboard romantis.\n- 1 Master of Ceremony (MC) formal & semi-formal berpengalaman\n- 1 Solo Keyboardist profesional dengan alat musik keyboard\n- Koordinasi rundown acara akad/pemberkatan hingga selesai resepsi\n- Durasi pemandu acara maksimal 4 jam",
      category: "Music",
      price: 2000000.00,
      location: "Jakarta, Depok, Bogor",
      image_url: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=60",
      tags: ["wedding mc", "solo keyboard", "pemandu acara", "musik romantis"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Sewa Tenda Dekorasi Serut & 50 Kursi Futura",
      description: "Kebutuhan outdoor event serbaguna untuk hajatan di rumah / kantor.\n- Tenda dekorasi serut premium ukuran 4m x 12m (tinggi tiang 3m, kombinasi 2 warna request)\n- 50 Kursi Futura besi kokoh\n- 50 Sarung kursi + pita warna senada tenda\n- 2 Kipas angin blower air (cooling fan) besar\n- Lampu penerangan tenda lengkap\n- Transportasi kirim, pasang, & bongkar lokasi",
      category: "Others",
      price: 3000000.00,
      location: "Jakarta Barat, Tangerang Kota & Selatan",
      image_url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&auto=format&fit=crop&q=60",
      tags: ["sewa tenda", "kursi futura", "hajatan rumah", "event equipment"],
      creator_id: adminId,
      status: "active"
    },
    {
      title: "Lighting & Special Effects Luxury (Smoke & Sparkler)",
      description: "Efek khusus panggung profesional untuk memberikan impresi kemewahan saat resepsi.\n- 1 Unit mesin dry ice smoke (efek asap lantai bergumpal awan saat dansa)\n- 4 Unit sparkler / kembang api dingin (cold pyro) untuk prosesi grand entrance / wedding kiss\n- 4 Unit lampu par LED warna sorot panggung backdrop\n- 2 Kru operator pengendali efek khusus di lokasi\n\nKet: Harga sudah termasuk bahan dry ice tebal & pyro sekali pakai.",
      category: "Others",
      price: 1500000.00,
      location: "Jakarta, Tangerang, Bekasi",
      image_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=60",
      tags: ["special effects", "dry ice smoke", "sparkler pyro", "wedding lighting"],
      creator_id: adminId,
      status: "active"
    }
  ];

  try {
    for (const service of services) {
      // Check if service already exists
      const { data: existing } = await supabase
        .from('events')
        .select('id')
        .eq('title', service.title)
        .maybeSingle();

      if (existing) {
        console.log(`Service "${service.title}" already exists, skipping.`);
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from('events')
          .insert([service])
          .select()
          .single();

        if (insertErr) {
          console.error(`Error inserting "${service.title}":`, insertErr.message);
        } else {
          console.log(`Successfully seeded: "${service.title}" - Rp ${service.price.toLocaleString('id-ID')}`);
        }
      }
    }
    console.log("Seeding complete! Database is now populated with diverse vendor services.");
  } catch (error) {
    console.error("Seeding failed with error:", error);
  }
}

seedMore();
