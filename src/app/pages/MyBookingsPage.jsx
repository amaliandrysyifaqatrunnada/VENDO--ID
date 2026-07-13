import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Calendar, Clipboard, Loader2, ArrowRight, CheckCircle, Clock, User, Phone, Mail, XCircle, AlertCircle } from 'lucide-react';
import { eventsAPI } from '../services/api.js';

const MyBookingsPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const data = isAdmin 
          ? await eventsAPI.getVendorBookings() 
          : await eventsAPI.getMyBookings();
        setBookings(data.bookings || []);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setErrorMsg('Gagal memuat data pemesanan.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user, isAdmin]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    setActionLoadingId(bookingId);
    setErrorMsg('');
    try {
      await eventsAPI.updateBookingStatus(bookingId, newStatus);
      // Update state locally
      setBookings(prevBookings =>
        prevBookings.map(b =>
          b.id === bookingId ? { ...b, status: newStatus } : b
        )
      );
    } catch (err) {
      console.error('Error updating status:', err);
      setErrorMsg(err.response?.data?.message || 'Gagal mengubah status pesanan.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'success':
        return 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400';
      case 'rejected':
      case 'cancelled':
        return 'bg-red-500/10 border border-red-500/20 text-red-400';
      default:
        return 'bg-amber-500/10 border border-amber-500/20 text-amber-400';
    }
  };

  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'Diterima';
      case 'rejected':
        return 'Ditolak';
      default:
        return 'Menunggu';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white">
          {isAdmin ? 'Kelola Pesanan' : 'Penyewaan'} <span className="text-gradient">{isAdmin ? 'Masuk' : 'Saya'}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isAdmin 
            ? 'Konfirmasi dan kelola pesanan jasa vendor dari klien Anda.' 
            : 'Pantau dan kelola jadwal pemesanan jasa vendor Anda.'
          }</p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
          <p className="mt-4 text-sm text-slate-400 animate-pulse">Mengambil data pemesanan...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 space-y-4">
          <p className="text-slate-400 text-sm">
            {isAdmin 
              ? 'Belum ada pesanan masuk untuk jasa vendor Anda.' 
              : 'Anda belum melakukan pemesanan vendor apa pun.'
            }
          </p>
          {!isAdmin && (
            <Link
              to="/dashboard"
              className="inline-flex items-center space-x-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition"
            >
              <span>Cari Jasa Vendor</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            // Helper to parse notes JSON
            let details = {
              tanggal_pasang: '-',
              tanggal_acara: '-',
              lokasi: '-',
              total_price: booking.quantity * (booking.event?.price || 0),
              catatan: ''
            };
            try {
              const parsed = JSON.parse(booking.notes);
              details = {
                tanggal_pasang: parsed.tanggal_pasang || '-',
                tanggal_acara: parsed.tanggal_acara || '-',
                lokasi: parsed.lokasi || '-',
                total_price: parsed.total_price || booking.quantity * (booking.event?.price || 0),
                catatan: parsed.catatan || ''
              };
            } catch (e) {
              details.catatan = booking.notes || '';
            }

            return (
              <div
                key={booking.id}
                className="glass-card rounded-2xl p-6 border border-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-800 transition"
              >
                {/* Event/Vendor Details */}
                <div className="space-y-4 flex-grow">
                  <div className="flex items-center space-x-2.5">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getStatusBadgeClass(booking.status)}`}>
                      {getStatusLabel(booking.status)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      ID Booking: {booking.id.substring(0, 8).toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-white">
                      {booking.event?.title || 'Jasa Vendor (Tidak Diketahui)'}
                    </h3>
                    <p className="text-xs text-slate-500 capitalize">
                      Kategori: {booking.event?.category || '-'}
                    </p>
                  </div>

                  {/* Booking Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-400 bg-slate-950/25 p-3 rounded-xl border border-slate-900/60 max-w-2xl">
                    <div className="space-y-1">
                      <span className="text-slate-500 font-semibold block uppercase text-[9px] tracking-wider">Tanggal Pasang & Acara:</span>
                      <span className="text-slate-300">
                        {details.tanggal_pasang !== '-' ? new Date(details.tanggal_pasang).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'} / {details.tanggal_acara !== '-' ? new Date(details.tanggal_acara).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-500 font-semibold block uppercase text-[9px] tracking-wider">Jumlah Sewa:</span>
                      <span className="text-slate-300 font-bold">{booking.quantity} Unit / Paket</span>
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <span className="text-slate-500 font-semibold block uppercase text-[9px] tracking-wider">Lokasi Acara:</span>
                      <span className="text-slate-300 line-clamp-1">{details.lokasi}</span>
                    </div>
                  </div>

                  {/* Customer Details for Admin/Vendor view */}
                  {isAdmin && booking.user && (
                    <div className="bg-slate-950/20 p-4 rounded-xl border border-slate-900 space-y-2 text-xs">
                      <p className="font-bold text-slate-300 uppercase tracking-wide text-[10px]">Data Kontak Klien:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-400">
                        <div className="flex items-center space-x-1.5">
                          <User className="w-3.5 h-3.5 text-violet-500" />
                          <span className="font-semibold text-slate-200">{booking.user.full_name}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Mail className="w-3.5 h-3.5 text-violet-500" />
                          <span>{booking.user.email}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Phone className="w-3.5 h-3.5 text-violet-500" />
                          <span>{booking.user.phone || '-'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Booking Notes */}
                  {details.catatan && (
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900 text-xs text-slate-400 leading-relaxed max-w-2xl">
                      <span className="font-semibold text-slate-500 block mb-0.5">Catatan Pesanan:</span>
                      "{details.catatan}"
                    </div>
                  )}
                </div>

                {/* Price / Action Side Panel */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 md:border-l border-slate-900 pt-4 md:pt-0 md:pl-8 min-w-[220px] shrink-0 gap-4">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Biaya</p>
                    <p className="text-gradient font-black text-xl">
                      Rp {parseFloat(details.total_price || 0).toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="mt-0 md:mt-2 w-full flex flex-col items-end gap-2.5">
                    {/* View Invoice button */}
                    <Link
                      to={`/invoice/${booking.id}`}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition duration-200"
                    >
                      <Clipboard className="w-3.5 h-3.5 text-violet-400" />
                      <span>Lihat Invoice</span>
                    </Link>

                    {isAdmin && booking.status?.toLowerCase() === 'pending' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'approved')}
                          disabled={actionLoadingId === booking.id}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition disabled:opacity-50 flex items-center space-x-1"
                        >
                          {actionLoadingId === booking.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Terima</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                          disabled={actionLoadingId === booking.id}
                          className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 hover:text-white text-red-400 rounded-lg text-xs font-semibold transition disabled:opacity-50 flex items-center space-x-1 border border-red-500/20"
                        >
                          {actionLoadingId === booking.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Tolak</span>
                        </button>
                      </div>
                    ) : booking.status?.toLowerCase() === 'approved' ? (
                      <div className="flex items-center space-x-1 text-xs text-emerald-400 font-semibold bg-emerald-500/5 px-3 py-1 rounded-lg border border-emerald-500/10">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{isAdmin ? 'Telah Disetujui' : 'Dikonfirmasi Vendor'}</span>
                      </div>
                    ) : booking.status?.toLowerCase() === 'rejected' ? (
                      <div className="flex items-center space-x-1 text-xs text-red-400 font-semibold bg-red-500/5 px-3 py-1 rounded-lg border border-red-500/10">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isAdmin ? 'Telah Ditolak' : 'Ditolak Vendor'}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1 text-xs text-amber-400 font-semibold bg-amber-500/5 px-3 py-1 rounded-lg border border-amber-500/10">
                        <Clock className="w-3.5 h-3.5 animate-pulse" />
                        <span>{isAdmin ? 'Butuh Konfirmasi' : 'Menunggu Persetujuan'}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
