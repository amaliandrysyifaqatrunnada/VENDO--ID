import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Calendar, MapPin, Phone, User, ShoppingBag, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { eventsAPI } from '../services/api.js';

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [reviewErrorMsg, setReviewErrorMsg] = useState('');

  // Booking Form State
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [tanggalPasang, setTanggalPasang] = useState('');
  const [tanggalAcara, setTanggalAcara] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchVendorDetails = async () => {
      try {
        setLoading(true);
        const data = await eventsAPI.getById(id);
        setVendor(data.event);

        // Fetch reviews
        const reviewsData = await eventsAPI.getReviews(id);
        setReviews(reviewsData.reviews || []);
      } catch (err) {
        console.error('Error fetching details:', err);
        setErrorMsg('Gagal memuat rincian vendor.');
      } finally {
        setLoading(false);
      }
    };

    fetchVendorDetails();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!tanggalPasang || !tanggalAcara || !lokasi) {
      setErrorMsg('Tanggal Pasang, Tanggal Acara, dan Lokasi Pemasangan wajib diisi.');
      return;
    }

    setBookingLoading(true);
    setErrorMsg('');

    try {
      await eventsAPI.book(id, { 
        quantity, 
        notes,
        tanggal_pasang: tanggalPasang,
        tanggal_acara: tanggalAcara,
        lokasi: lokasi
      });
      setBookingSuccess(true);
      setTimeout(() => {
        navigate('/my-bookings');
      }, 2500);
    } catch (err) {
      console.error('Error booking vendor:', err);
      setErrorMsg(err.response?.data?.message || 'Gagal melakukan pemesanan. Coba lagi.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setReviewLoading(true);
    setReviewErrorMsg('');
    setReviewSuccessMsg('');

    try {
      const data = await eventsAPI.addReview(id, {
        rating: ratingInput,
        comment: commentInput
      });
      setReviews(prev => [data.review, ...prev]);
      setCommentInput('');
      setReviewSuccessMsg('Ulasan Anda berhasil ditambahkan!');
      setTimeout(() => setReviewSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Error posting review:', err);
      setReviewErrorMsg(err.response?.data?.message || 'Gagal menambahkan ulasan. Coba lagi.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 min-h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
        <p className="mt-4 text-sm text-slate-400 animate-pulse">Memuat rincian vendor...</p>
      </div>
    );
  }

  if (errorMsg && !vendor) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
          {errorMsg}
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Jasa Vendor</span>
        </button>
      </div>
    );
  }

  const totalPrice = vendor.price * quantity;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back link */}
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center space-x-2 text-slate-400 hover:text-violet-400 font-medium transition duration-200"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Jasa Vendor</span>
      </button>

      {bookingSuccess ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-emerald-500/20 max-w-2xl mx-auto flex flex-col items-center justify-center space-y-4">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-full text-emerald-400 animate-bounce">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-white">Pemesanan Jasa Berhasil!</h2>
          <p className="text-sm text-slate-400">
            Booking Anda telah terdaftar. Kami sedang mengalihkan Anda ke halaman <strong>Penyewaan Saya</strong>...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            <div className="h-[400px] rounded-2xl overflow-hidden border border-slate-900 shadow-xl relative">
              <img
                src={vendor.image_url}
                alt={vendor.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-6 right-6 bg-violet-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider">
                {vendor.category}
              </span>
            </div>

            {/* Vendor Details card */}
            <div className="glass-panel rounded-2xl p-8 border border-slate-900 space-y-6">
              <div>
                <h1 className="text-3xl font-extrabold text-white mb-1">{vendor.title}</h1>
                
                {/* Rating display */}
                <div className="flex items-center space-x-2 mb-3">
                  <div className="flex items-center text-amber-450 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className="text-base">
                        {i < Math.round(reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) : 0) ? '★' : '☆'}
                      </span>
                    ))}
                  </div>
                  <span className="text-sm font-extrabold text-slate-200">
                    {reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 'New'}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    ({reviews.length} Ulasan)
                  </span>
                </div>

                <span className="text-violet-400 font-extrabold text-2xl">
                  Rp {parseFloat(vendor.price).toLocaleString('id-ID')}
                </span>
              </div>

              <div className="border-t border-slate-900 pt-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Deskripsi Layanan</h3>
                <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-line">{vendor.description}</p>
              </div>

              {/* Vendor Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-900 pt-6 text-sm">
                <div className="flex items-center space-x-3 text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                  <User className="w-5 h-5 text-violet-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Penyedia Jasa</p>
                    <p className="text-slate-200 font-semibold">{vendor.vendor_name || 'Vendor Terverifikasi'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                  <Phone className="w-5 h-5 text-violet-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Kontak Vendor</p>
                    <p className="text-slate-200">{vendor.vendor_contact || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                  <MapPin className="w-5 h-5 text-violet-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Wilayah Operasional</p>
                    <p className="text-slate-200">{vendor.location}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                  <Calendar className="w-5 h-5 text-violet-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Jadwal Acara</p>
                    <p className="text-slate-200">{new Date(vendor.event_date).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="glass-panel rounded-2xl p-8 border border-slate-900 space-y-6 mt-6">
              <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Ulasan Pelanggan ({reviews.length})</span>
              </h3>

              {/* Review Input Form */}
              {user && (
                <form onSubmit={handleReviewSubmit} className="space-y-4 border-b border-slate-900 pb-6">
                  <h4 className="text-sm font-semibold text-slate-200">Berikan Ulasan Anda</h4>
                  
                  {reviewSuccessMsg && (
                    <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                      {reviewSuccessMsg}
                    </div>
                  )}

                  {reviewErrorMsg && (
                    <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
                      {reviewErrorMsg}
                    </div>
                  )}

                  {/* Star Rating Selector */}
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">Rating:</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingInput(star)}
                          className={`text-xl transition ${
                            star <= ratingInput ? 'text-amber-400' : 'text-slate-700'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment input */}
                  <div>
                    <textarea
                      rows="3"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Bagikan pengalaman Anda menggunakan jasa vendor ini..."
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-xs"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold shadow transition disabled:opacity-50"
                  >
                    {reviewLoading ? 'Mengirim...' : 'Kirim Ulasan'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Belum ada ulasan untuk vendor ini. Jadilah yang pertama memberikan ulasan!</p>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-slate-900/80 pb-4 last:border-0 last:pb-0 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <div className="font-bold text-slate-205 text-slate-200">
                          {r.user?.full_name || 'Pelanggan Vendo.id'}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {new Date(r.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                        </div>
                      </div>
                      
                      {/* Star Display */}
                      <div className="flex text-xs text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>{i < r.rating ? '★' : '☆'}</span>
                        ))}
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        "{r.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking Panel Column */}
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 border border-slate-850 sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-violet-400" />
                <span>Form Pemesanan Jasa</span>
              </h3>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium mb-4">
                  {errorMsg}
                </div>
              )}

              {user ? (
                <form onSubmit={handleBooking} className="space-y-5">
                  {/* Quantity / Jumlah Sewa */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Jumlah (Paket / Hari / Item)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-sm font-semibold"
                      required
                    />
                  </div>

                  {/* Dates: Tanggal Pasang & Tanggal Acara */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Tanggal Pasang *
                      </label>
                      <input
                        type="date"
                        value={tanggalPasang}
                        onChange={(e) => setTanggalPasang(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Tanggal Acara *
                      </label>
                      <input
                        type="date"
                        value={tanggalAcara}
                        onChange={(e) => setTanggalAcara(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-sm"
                        required
                      />
                    </div>
                  </div>

                  {/* Lokasi Pemasangan */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Lokasi Lengkap Acara *
                    </label>
                    <input
                      type="text"
                      value={lokasi}
                      onChange={(e) => setLokasi(e.target.value)}
                      placeholder="Contoh: Jl. Sumatera No.28, RT 2 RW 4, Gondangdia, Jakarta Pusat"
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-sm"
                      required
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Catatan Tambahan (Request Dekorasi / Detail Ukuran)
                    </label>
                    <textarea
                      rows="3"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Masukkan request dekorasi bunga, detail jam acara, dll..."
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-xs"
                    ></textarea>
                  </div>

                  {/* Price breakdown */}
                  <div className="space-y-2 border-t border-slate-800 pt-4 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Harga Satuan</span>
                      <span>Rp {parseFloat(vendor.price).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Jumlah</span>
                      <span>{quantity}x</span>
                    </div>
                    <div className="flex justify-between text-white font-extrabold text-sm border-t border-slate-800/60 pt-3">
                      <span>Total Biaya</span>
                      <span className="text-gradient">Rp {totalPrice.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  {/* Booking Button */}
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-violet-600/20 hover:shadow-violet-600/35 hover:brightness-110 active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
                  >
                    {bookingLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memproses Booking...</span>
                      </>
                    ) : (
                      <>
                        <span>Pesan Jasa Vendor</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <p className="text-xs text-slate-400">
                    Silakan masuk ke akun Anda terlebih dahulu untuk menyewa vendor ini.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: { pathname: `/event/${id}` } }}
                    className="block w-full text-center py-2.5 px-4 bg-slate-900 border border-slate-800 text-slate-200 hover:text-white rounded-xl text-sm font-semibold transition"
                  >
                    Masuk ke Akun
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailPage;
