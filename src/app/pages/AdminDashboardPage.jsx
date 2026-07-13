import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  Calendar, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign, 
  ShoppingBag, 
  PlusCircle, 
  Briefcase, 
  FileText,
  User,
  Phone,
  MapPin
} from 'lucide-react';
import { eventsAPI } from '../services/api.js';

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Redirect if not admin
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        // 1. Fetch vendor bookings
        const bookingsData = await eventsAPI.getVendorBookings();
        setBookings(bookingsData.bookings || []);

        // 2. Fetch all services
        const eventsData = await eventsAPI.getAll();
        // Filter services created by this admin
        const myServices = (eventsData.events || []).filter(e => e.creator_id === user?.id);
        setServices(myServices);
      } catch (err) {
        console.error('Error loading dashboard:', err);
        setErrorMsg('Gagal memuat data dashboard.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadDashboardData();
    }
  }, [user, navigate]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    setActionLoadingId(bookingId);
    setErrorMsg('');
    try {
      await eventsAPI.updateBookingStatus(bookingId, newStatus);
      // Update state locally
      setBookings(prev =>
        prev.map(b => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      console.error('Error updating status:', err);
      setErrorMsg(err.response?.data?.message || 'Gagal memperbarui status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Helper to parse notes JSON safely
  const parseBookingNotes = (notesStr, quantity, unitPrice) => {
    try {
      const parsed = JSON.parse(notesStr);
      return {
        tanggal_pasang: parsed.tanggal_pasang || '-',
        tanggal_acara: parsed.tanggal_acara || '-',
        lokasi: parsed.lokasi || '-',
        total_price: parsed.total_price || quantity * unitPrice,
        catatan: parsed.catatan || ''
      };
    } catch (e) {
      return {
        tanggal_pasang: '-',
        tanggal_acara: '-',
        lokasi: '-',
        total_price: quantity * unitPrice,
        catatan: notesStr || ''
      };
    }
  };

  // Stats calculations
  const approvedBookings = bookings.filter(b => b.status === 'approved');
  const totalEarnings = approvedBookings.reduce((sum, b) => {
    const details = parseBookingNotes(b.notes, b.quantity, b.event?.price || 0);
    return sum + parseFloat(details.total_price || 0);
  }, 0);
  const pendingOrders = bookings.filter(b => b.status === 'pending').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 min-h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
        <p className="mt-4 text-sm text-slate-400 animate-pulse">Memuat dashboard admin...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            Dashboard <span className="text-gradient">Admin Vendor</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola penyewaan jasa vendor backdrop, pesanan masuk, dan katalog produk Anda.
          </p>
        </div>
        <Link
          to="/create-event"
          className="inline-flex items-center space-x-2 bg-violet-650 hover:bg-violet-600 bg-violet-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-violet-600/25 transition active:scale-[0.98]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Tambah Jasa Vendor</span>
        </Link>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {errorMsg}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-900 flex items-center space-x-4 bg-slate-900/10">
          <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/25">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Pendapatan</p>
            <p className="text-2xl font-black text-white mt-1">
              Rp {totalEarnings.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-900 flex items-center space-x-4 bg-slate-900/10">
          <div className="p-3.5 bg-violet-500/10 text-violet-400 rounded-xl border border-violet-500/25">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Pesanan Masuk</p>
            <p className="text-2xl font-black text-white mt-1">{bookings.length} Pesanan</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-900 flex items-center space-x-4 bg-slate-900/10">
          <div className="p-3.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/25">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Butuh Konfirmasi</p>
            <p className="text-2xl font-black text-white mt-1">{pendingOrders} Pesanan</p>
          </div>
        </div>
      </div>

      {/* Bookings & Listings section split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Incoming Bookings Column */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-violet-400" />
            <span>Pesanan Masuk Terbaru</span>
          </h2>

          {bookings.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 text-slate-400 text-sm">
              Belum ada pesanan sewa masuk dari pelanggan.
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const details = parseBookingNotes(booking.notes, booking.quantity, booking.event?.price || 0);
                return (
                  <div key={booking.id} className="glass-card rounded-2xl p-5 border border-slate-900 space-y-4 hover:border-slate-800 transition">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          booking.status === 'approved' 
                            ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400' 
                            : booking.status === 'rejected'
                              ? 'bg-red-500/10 border border-red-500/25 text-red-400'
                              : 'bg-amber-500/10 border border-amber-500/25 text-amber-400'
                        }`}>
                          {booking.status === 'approved' ? 'Disetujui' : booking.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          ID: {booking.id.substring(0, 8).toUpperCase()}
                        </span>
                      </div>
                      <Link
                        to={`/invoice/${booking.id}`}
                        className="inline-flex items-center space-x-1 text-xs text-violet-400 hover:text-violet-300 font-semibold"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lihat Invoice</span>
                      </Link>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-white">{booking.event?.title}</h4>
                      <p className="text-xs text-slate-400">
                        Harga Satuan: Rp {parseFloat(booking.event?.price || 0).toLocaleString('id-ID')}
                      </p>
                    </div>

                    {/* Booking Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-slate-950/40 p-3.5 rounded-xl border border-slate-900 text-xs">
                      <div className="space-y-1">
                        <span className="text-slate-500 font-semibold uppercase text-[9px] tracking-wide block">Tanggal Pasang / Acara</span>
                        <span className="text-slate-300">
                          {new Date(details.tanggal_pasang).toLocaleDateString('id-ID', {dateStyle: 'short'})} / {new Date(details.tanggal_acara).toLocaleDateString('id-ID', {dateStyle: 'short'})}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-slate-500 font-semibold uppercase text-[9px] tracking-wide block">Kuantitas</span>
                        <span className="text-slate-300 font-bold">{booking.quantity} Unit</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-slate-500 font-semibold uppercase text-[9px] tracking-wide block">Total Biaya</span>
                        <span className="text-violet-400 font-bold">Rp {parseFloat(details.total_price).toLocaleString('id-ID')}</span>
                      </div>
                    </div>

                    {/* Customer Contact */}
                    <div className="bg-slate-950/20 p-3 rounded-lg border border-slate-900/60 text-xs flex flex-wrap gap-4 items-center justify-between text-slate-400">
                      <div className="flex items-center space-x-2">
                        <User className="w-3.5 h-3.5 text-violet-500" />
                        <span className="font-semibold text-slate-200">{booking.user?.full_name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="w-3.5 h-3.5 text-violet-500" />
                        <span>{booking.user?.phone || '-'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                        <span className="line-clamp-1 max-w-[200px]" title={details.lokasi}>Lokasi: {details.lokasi}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    {booking.status === 'pending' && (
                      <div className="flex justify-end gap-2.5 border-t border-slate-900 pt-3">
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'approved')}
                          disabled={actionLoadingId === booking.id}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition disabled:opacity-50 flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Terima Pesanan</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                          disabled={actionLoadingId === booking.id}
                          className="px-3 py-1.5 bg-red-650/20 hover:bg-red-600 hover:text-white text-red-405 text-red-450 border border-red-500/25 rounded-lg text-xs font-semibold transition disabled:opacity-50 flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Managed Listings (Katalog Jasa Vendor) Column */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-violet-400" />
            <span>Katalog Jasa Vendor</span>
          </h2>

          {services.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 text-slate-400 text-xs">
              Katalog Anda kosong. Mulai dengan menambahkan jasa backdrop baru.
            </div>
          ) : (
            <div className="space-y-3.5">
              {services.map((service) => (
                <div key={service.id} className="glass-panel p-4 rounded-xl border border-slate-900 flex space-x-3 bg-slate-900/5">
                  <img
                    src={service.image_url}
                    alt={service.title}
                    className="w-16 h-16 object-cover rounded-lg shrink-0 border border-slate-900"
                  />
                  <div className="flex-grow min-w-0 space-y-1 text-xs">
                    <h4 className="font-bold text-white line-clamp-1" title={service.title}>
                      {service.title}
                    </h4>
                    <p className="text-violet-400 font-extrabold">
                      Rp {parseFloat(service.price).toLocaleString('id-ID')}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500">
                      <span>Kategori: {service.category}</span>
                      <button
                        onClick={() => navigate(`/event/${service.id}`)}
                        className="text-violet-400 hover:underline font-semibold"
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
