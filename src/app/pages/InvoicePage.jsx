import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Loader2, AlertCircle } from 'lucide-react';
import { eventsAPI } from '../services/api.js';

// Indonesian "Terbilang" spelling function
const terbilang = (n) => {
  const bilangan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  let temp = "";
  if (n < 12) {
    temp = " " + bilangan[n];
  } else if (n < 20) {
    temp = terbilang(n - 10) + " belas";
  } else if (n < 100) {
    temp = terbilang(Math.floor(n / 10)) + " puluh" + terbilang(n % 10);
  } else if (n < 200) {
    temp = " seratus" + terbilang(n - 100);
  } else if (n < 1000) {
    temp = terbilang(Math.floor(n / 100)) + " ratus" + terbilang(n % 100);
  } else if (n < 2000) {
    temp = " seribu" + terbilang(n - 1000);
  } else if (n < 1000000) {
    temp = terbilang(Math.floor(n / 1000)) + " ribu" + terbilang(n % 1000);
  } else if (n < 1000000000) {
    temp = terbilang(Math.floor(n / 1000000)) + " juta" + terbilang(n % 1000000);
  }
  return temp.trim();
};

const InvoicePage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        setLoading(true);
        const data = await eventsAPI.getBookingById(bookingId);
        setBooking(data.booking);
      } catch (err) {
        console.error('Error loading booking invoice:', err);
        setErrorMsg('Gagal memuat invoice. Periksa koneksi Anda.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 min-h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
        <p className="mt-4 text-sm text-slate-400 animate-pulse">Menghasilkan invoice...</p>
      </div>
    );
  }

  if (errorMsg || !booking) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
          {errorMsg || 'Invoice tidak ditemukan.'}
        </div>
        <button
          onClick={() => navigate('/my-bookings')}
          className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Pemesanan</span>
        </button>
      </div>
    );
  }

  // Parse details from booking.notes JSON
  let details = {
    tanggal_pasang: '-',
    tanggal_acara: '-',
    lokasi: '-',
    total_price: 0,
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
    details.total_price = booking.quantity * (booking.event?.price || 0);
  }

  const formatRupiah = (number) => {
    return `Rp ${parseFloat(number).toLocaleString('id-ID')}`;
  };

  const bookingDate = new Date(booking.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const invoiceNo = `INV/${new Date(booking.created_at).getMonth() + 1}/${new Date(booking.created_at).getFullYear()}/${booking.id.substring(0, 5).toUpperCase()}`;

  const spelling = (terbilang(details.total_price) + " rupiah").toUpperCase();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto print:p-0 print:m-0">
      {/* Top action header - hidden in print */}
      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-slate-400 hover:text-violet-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
        <button
          onClick={handlePrint}
          className="inline-flex items-center space-x-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-violet-650/20 transition active:scale-[0.98]"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Invoice (PDF)</span>
        </button>
      </div>

      {/* Printable Invoice Container */}
      <div className="bg-white text-slate-900 p-8 md:p-12 rounded-2xl shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0 print:text-black">
        {/* Style block specifically for printing */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            body {
              background: white !important;
              color: black !important;
            }
            .print\\:hidden {
              display: none !important;
            }
            main {
              padding: 0 !important;
              margin: 0 !important;
              max-width: 100% !important;
            }
            header, footer {
              display: none !important;
            }
          }
        `}} />

        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start border-b-2 border-slate-950 pb-6 mb-8 gap-4">
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <div className="bg-blue-800 text-white font-extrabold text-3xl px-4 py-2 rounded-xl flex items-center justify-center tracking-tighter">
              VB
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-xl md:text-2xl font-black text-blue-900 tracking-wide uppercase">PT. VENDOR BACKDROP INDONESIA</h1>
              <p className="text-xs text-slate-600 font-medium">Boulevard Raya blok RA 27 no 8, Kelapa Gading Permai</p>
              <p className="text-xs text-slate-600 font-medium">Telp. : 0815 1954 2535</p>
            </div>
          </div>
          <div className="text-center md:text-right font-medium text-xs text-slate-500 uppercase tracking-widest">
            <span className="text-blue-800 font-bold hover:underline">VendorBackdrop.com</span>
          </div>
        </div>

        {/* Client & Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-sm">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Kepada :</p>
            <p className="font-extrabold text-base text-slate-900 uppercase">{booking.user?.full_name}</p>
            <p className="text-slate-600 mt-1 font-medium">{booking.user?.phone || '-'}</p>
            <p className="text-slate-500 font-medium">{booking.user?.email}</p>
          </div>
          <div className="md:text-right">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Invoice Info :</p>
            <p className="font-bold text-slate-800 font-mono">No. : {invoiceNo}</p>
            <p className="text-slate-650 mt-1 font-medium">Tanggal Booking : {bookingDate}</p>
            <p className="text-slate-650 font-medium flex md:justify-end items-center gap-1.5 mt-1">
              Status : 
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                booking.status === 'approved' 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                  : booking.status === 'rejected'
                    ? 'bg-red-100 text-red-800 border border-red-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {booking.status === 'approved' ? 'DISETUJUI' : booking.status === 'rejected' ? 'DITOLAK' : 'PENDING'}
              </span>
            </p>
          </div>
        </div>

        {/* Invoice Table */}
        <div className="overflow-x-auto mb-8 border border-slate-900 rounded-lg">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-900">
                <th className="py-3 px-4 font-extrabold border-r border-slate-900 text-center w-12 text-slate-700">NO.</th>
                <th className="py-3 px-4 font-extrabold border-r border-slate-900 text-slate-700">KETERANGAN</th>
                <th className="py-3 px-4 font-extrabold border-r border-slate-900 text-center w-24 text-slate-700">QTY / UNIT</th>
                <th className="py-3 px-4 font-extrabold border-r border-slate-900 text-right w-36 text-slate-700">HARGA SATUAN</th>
                <th className="py-3 px-4 font-extrabold text-right w-36 text-slate-700">JUMLAH</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-900 align-top">
                <td className="py-4 px-4 border-r border-slate-900 text-center font-bold">1.</td>
                <td className="py-4 px-4 border-r border-slate-900 space-y-4">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">{booking.event?.title}</p>
                    <p className="text-slate-500 font-medium text-xs mt-0.5">({booking.event?.description?.split('\n')[0] || ''})</p>
                  </div>
                  <div className="text-xs text-slate-800 space-y-1 font-medium bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <p><span className="text-slate-500 font-semibold">Ket:</span> Semua item merupakan barang sewa, dikembalikan setelah selesai masa sewanya</p>
                    <p className="pt-2"><span className="text-slate-500 font-semibold">Tanggal Pasang:</span> {new Date(details.tanggal_pasang).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                    <p><span className="text-slate-500 font-semibold">Tanggal Acara:</span> {new Date(details.tanggal_acara).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                    <p><span className="text-slate-500 font-semibold">Lokasi Acara:</span> {details.lokasi}</p>
                    {details.catatan && (
                      <p className="pt-1.5 text-slate-600"><span className="text-slate-500 font-semibold">Catatan Klien:</span> "{details.catatan}"</p>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Harga Net.</p>
                </td>
                <td className="py-4 px-4 border-r border-slate-900 text-center font-extrabold text-slate-800">
                  {booking.quantity} Unit
                </td>
                <td className="py-4 px-4 border-r border-slate-900 text-right font-bold text-slate-800 font-mono">
                  {formatRupiah(booking.event?.price || 0)}
                </td>
                <td className="py-4 px-4 text-right font-extrabold text-slate-950 font-mono">
                  {formatRupiah(details.total_price)}
                </td>
              </tr>
              <tr className="bg-slate-55">
                <td colSpan="3" className="border-r border-slate-900"></td>
                <td className="py-3.5 px-4 font-black border-r border-slate-900 text-right text-slate-700">TOTAL</td>
                <td className="py-3.5 px-4 text-right font-black text-blue-900 text-base font-mono">
                  {formatRupiah(details.total_price)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Spelling Spell-out ("Terbilang") */}
        <div className="border border-slate-900 rounded-lg bg-slate-50 p-4 mb-8 text-xs md:text-sm">
          <p className="font-semibold text-slate-500 uppercase tracking-wider mb-1">Terbilang :</p>
          <p className="font-extrabold text-slate-950 text-base italic"># {spelling} #</p>
        </div>

        {/* Transfer & Signature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end text-xs">
          {/* Payment transfer details */}
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="font-bold text-slate-800">Pembayaran dapat di transfer ke :</p>
              <ul className="list-disc pl-4 space-y-1 font-medium text-slate-700">
                <li>BCA 065-278-478-0 Cab. Kelapa Gading</li>
                <li className="font-bold text-slate-900">a/n. PT. VENDOR BACKDROP INDONESIA</li>
                <li>Atau Kartu Kredit Visa / Master, Debit, QRIS.</li>
              </ul>
            </div>

            {/* QRIS Barcode Mockup */}
            <div className="border border-slate-300 p-4 rounded-xl max-w-[210px] bg-slate-55 text-center space-y-2 shadow-sm">
              <p className="font-extrabold text-[10px] text-red-650 tracking-wider">VENDOR BACKDROP QRIS</p>
              <div className="bg-white p-2 rounded-lg border border-slate-200 inline-block">
                {/* Simulated QR Code using CSS Grid */}
                <div className="grid grid-cols-10 gap-0.5 w-28 h-28 bg-slate-950 p-1 rounded-sm">
                  {Array.from({ length: 100 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`${
                        (i % 3 === 0 || i % 7 === 0 || i < 20 || i > 80 || (i % 10 < 3 && i % 10 >= 0) || (i % 10 >= 7)) 
                          ? 'bg-slate-950' 
                          : 'bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold font-mono">Scan untuk bayar</p>
            </div>
          </div>

          {/* Date, Signature & Notes */}
          <div className="flex flex-col items-center md:items-end justify-between space-y-8 h-full pt-6">
            <div className="text-center md:text-right font-medium">
              <p className="text-slate-700">Jakarta, {bookingDate}</p>
            </div>

            {/* Stamp & Signature Mockup */}
            <div className="text-center w-48 relative border-t border-dashed border-slate-305 pt-1 mt-10">
              {/* Blue ink stamp simulator */}
              <div className="absolute -top-12 left-6 border-2 border-dashed border-blue-500/50 rounded-full px-3 py-1 text-blue-500/60 text-[9px] font-black tracking-widest transform -rotate-12 uppercase select-none pointer-events-none">
                PT. VENDOR BACKDROP
              </div>
              {/* Written Signature indicator */}
              <div className="font-serif italic text-blue-800 text-lg py-2 font-bold select-none h-10 flex items-center justify-center">
                Adrian C.K.
              </div>
              <p className="font-bold text-slate-900 text-xs">Adrian C.K.</p>
              <p className="text-[10px] text-slate-400">Direktur Utama</p>
            </div>
          </div>
        </div>

        {/* Invoice footer notes */}
        <div className="border-t border-slate-200 pt-4 mt-8 text-[10px] text-slate-500 space-y-1.5 font-medium leading-relaxed">
          <p className="font-bold text-slate-700">Note:</p>
          <ul className="list-decimal pl-4 space-y-0.5">
            <li>Order hanya akan diproses apabila dana sudah masuk ke rek.</li>
            <li>Apabila ada kesalahan ukuran/tulisan pada backdrop yang menyebabkan print ulang, maka dikenakan tambahan 50% dari total invoice.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default InvoicePage;
