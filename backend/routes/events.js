import express from 'express';
import { supabase } from '../config/supabase.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all vendor services (listings)
// @route   GET /api/events
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { data: events, error } = await supabase
      .from('events')
      .select('*, creator:users(id, email, full_name, phone)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Map vendor_name and vendor_contact from the joined creator profile
    const formattedEvents = (events || []).map(e => ({
      ...e,
      vendor_name: e.creator?.full_name || 'Vendor Terverifikasi',
      vendor_contact: e.creator?.phone || '-'
    }));

    res.status(200).json({ events: formattedEvents });
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).json({ message: 'Gagal mengambil data vendor' });
  }
});

// @desc    Get bookings made for the vendor's services (incoming orders)
// @route   GET /api/events/bookings/vendor
// @access  Private
// NOTE: Placed before /:id to prevent parameter mismatch
router.get('/bookings/vendor', protect, async (req, res) => {
  try {
    // 1. Get events created by this vendor
    const { data: myEvents, error: eventsError } = await supabase
      .from('events')
      .select('id')
      .eq('creator_id', req.user.id);

    if (eventsError) throw eventsError;
    if (!myEvents || myEvents.length === 0) {
      return res.status(200).json({ bookings: [] });
    }

    const eventIds = myEvents.map(e => e.id);

    // 2. Fetch bookings for those events and join user details
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        *,
        event:events (*),
        user:users (id, email, full_name, phone)
      `)
      .in('event_id', eventIds)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ bookings });
  } catch (err) {
    console.error('Error fetching vendor bookings:', err);
    res.status(500).json({ message: 'Gagal mengambil data pesanan masuk' });
  }
});

// @desc    Get all bookings for currently logged-in user (customer booking history)
// @route   GET /api/events/my-bookings
// @access  Private
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        *,
        event:events (*)
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ bookings });
  } catch (err) {
    console.error('Error fetching user bookings:', err);
    res.status(500).json({ message: 'Gagal mengambil data pemesanan Anda' });
  }
});

// @desc    Get single booking by ID (for Invoice page)
// @route   GET /api/events/bookings/:bookingId
// @access  Private
router.get('/bookings/:bookingId', protect, async (req, res) => {
  try {
    const { data: booking, error } = await supabase
      .from('bookings')
      .select(`
        *,
        event:events (*),
        user:users (id, email, full_name, phone)
      `)
      .eq('id', req.params.bookingId)
      .single();

    if (error || !booking) {
      return res.status(404).json({ message: 'Pemesanan tidak ditemukan' });
    }

    // Check authorization: must be the booker or the event creator, or an admin
    if (booking.user_id !== req.user.id && booking.event.creator_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Anda tidak memiliki wewenang untuk melihat pesanan ini' });
    }

    res.status(200).json({ booking });
  } catch (err) {
    console.error('Error fetching booking detail:', err);
    res.status(500).json({ message: 'Gagal mengambil detail pemesanan' });
  }
});

// @desc    Get all reviews for an event (vendor service)
// @route   GET /api/events/:id/reviews
// @access  Public
router.get('/:id/reviews', async (req, res) => {
  try {
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*, user:users(id, full_name, avatar_url)')
      .eq('event_id', req.params.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ reviews: reviews || [] });
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(550).json({ message: 'Gagal mengambil data ulasan' });
  }
});

// @desc    Add a review for an event (vendor service)
// @route   POST /api/events/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  const { rating, comment } = req.body;
  const eventId = req.params.id;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating wajib diisi antara 1 dan 5' });
  }

  try {
    const { data: review, error } = await supabase
      .from('reviews')
      .insert([
        {
          event_id: eventId,
          user_id: req.user.id,
          rating: parseInt(rating),
          comment: comment || ''
        }
      ])
      .select('*, user:users(id, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.status(201).json({ review });
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ message: 'Gagal menambahkan ulasan' });
  }
});

// @desc    Get single vendor service detail by ID
// @route   GET /api/events/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { data: event, error } = await supabase
      .from('events')
      .select('*, creator:users(id, email, full_name, phone)')
      .eq('id', req.params.id)
      .single();

    if (error) {
      return res.status(404).json({ message: 'Vendor tidak ditemukan' });
    }

    const formattedEvent = {
      ...event,
      vendor_name: event.creator?.full_name || 'Vendor Terverifikasi',
      vendor_contact: event.creator?.phone || '-'
    };

    res.status(200).json({ event: formattedEvent });
  } catch (err) {
    console.error('Error fetching single event:', err);
    res.status(550).json({ message: 'Gagal mengambil detail vendor' });
  }
});

// @desc    Create a new vendor service (listing)
// @route   POST /api/events
// @access  Private
router.post('/', protect, async (req, res) => {
  const {
    title,
    description,
    category,
    price,
    location,
    image_url,
    tags
  } = req.body;

  if (!title || !description || !category || !price || !location) {
    return res.status(400).json({ message: 'Kolom judul, deskripsi, kategori, harga, dan lokasi wajib diisi' });
  }

  try {
    const { data: newEvent, error } = await supabase
      .from('events')
      .insert([
        {
          title,
          description,
          category,
          price: parseFloat(price),
          location,
          image_url: image_url || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&auto=format&fit=crop&q=60',
          tags: tags || [],
          creator_id: req.user.id,
          status: 'active'
        }
      ])
      .select()
      .single();

    if (error) throw error;

    const formattedEvent = {
      ...newEvent,
      vendor_name: req.user.full_name,
      vendor_contact: req.user.phone || '-'
    };

    res.status(201).json({ event: formattedEvent });
  } catch (err) {
    console.error('Error creating event:', err);
    res.status(500).json({ message: 'Gagal menambahkan jasa vendor' });
  }
});

// @desc    Book a vendor service (create booking)
// @route   POST /api/events/:id/book
// @access  Private
router.post('/:id/book', protect, async (req, res) => {
  const { quantity, notes, tanggal_pasang, tanggal_acara, lokasi } = req.body;
  const eventId = req.params.id;

  try {
    // 1. Fetch vendor price for calculating total
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('price')
      .eq('id', eventId)
      .single();

    if (eventError || !event) {
      return res.status(404).json({ message: 'Vendor tidak ditemukan' });
    }

    const qty = quantity ? parseInt(quantity) : 1;
    const totalPrice = event.price * qty;

    // Serialize details into the notes column
    const bookingDetails = {
      tanggal_pasang: tanggal_pasang || '',
      tanggal_acara: tanggal_acara || '',
      lokasi: lokasi || '',
      total_price: totalPrice,
      catatan: notes || ''
    };

    // 2. Insert into bookings table (NO total_price column since it doesn't exist)
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert([
        {
          event_id: eventId,
          user_id: req.user.id,
          quantity: qty,
          notes: JSON.stringify(bookingDetails),
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (bookingError) throw bookingError;
    res.status(201).json({ booking });
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ message: 'Gagal membuat pemesanan' });
  }
});

// @desc    Update booking status (vendor approve/reject)
// @route   PUT /api/events/bookings/:id/status
// @access  Private
router.put('/bookings/:id/status', protect, async (req, res) => {
  const { status } = req.body;
  const bookingId = req.params.id;

  if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  try {
    // 1. Get the booking and related event creator details
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select('*, event:events(creator_id)')
      .eq('id', bookingId)
      .single();

    if (fetchError || !booking) {
      return res.status(404).json({ message: 'Pemesanan tidak ditemukan' });
    }

    // 2. Check if req.user.id is the creator of the event, or if they are a super admin
    if (booking.event.creator_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Anda tidak memiliki wewenang untuk mengelola pesanan ini' });
    }

    // 3. Update the booking status
    const { data: updatedBooking, error: updateError } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId)
      .select()
      .single();

    if (updateError) throw updateError;
    res.status(200).json({ booking: updatedBooking });
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ message: 'Gagal memperbarui status pemesanan' });
  }
});

export default router;
