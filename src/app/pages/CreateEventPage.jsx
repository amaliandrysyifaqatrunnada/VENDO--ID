import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowLeft, Loader2, PlusCircle, DollarSign, MapPin, Phone, Briefcase } from 'lucide-react';
import { eventsAPI } from '../services/api.js';

const CreateEventPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Decor');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [vendorContact, setVendorContact] = useState(user?.phone || '');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title || !description || !category || !price || !location) {
      setErrorMsg('Semua kolom bertanda bintang (*) wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    try {
      await eventsAPI.create({
        title,
        description,
        category,
        price: parseFloat(price),
        location,
        image_url: imageUrl || undefined,
        vendor_name: user?.full_name,
        vendor_contact: vendorContact || undefined
      });
      navigate('/dashboard');
    } catch (err) {
      console.error('Error creating vendor listing:', err);
      setErrorMsg(err.response?.data?.message || 'Gagal menambahkan jasa vendor. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center space-x-2 text-slate-400 hover:text-violet-400 font-medium transition duration-200"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Jasa Vendor</span>
      </button>

      <div className="glass-card rounded-2xl p-8 border border-slate-800 relative">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <PlusCircle className="w-6 h-6 text-violet-400" />
            <span>Tambah Jasa Vendor Baru</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">Daftarkan jasa vendor Anda agar dapat dipesan oleh calon klien.</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-sm">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Nama Layanan / Paket Jasa *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Paket Dekorasi Pernikahan Rustic Elegant"
              className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Kategori Vendor *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition"
              >
                <option value="Decor">Decor (Dekorasi)</option>
                <option value="Catering">Catering (Konsumsi)</option>
                <option value="Photography">Photography (Dokumentasi)</option>
                <option value="Music">Music & Sound (Hiburan)</option>
                <option value="Others">Kategori Lainnya</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Harga Jasa (Rp) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Contoh: 15000000"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Wilayah Operasional *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Contoh: Jakarta & Tangerang"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition"
                  required
                />
              </div>
            </div>

            {/* Contact */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                No. Telepon Vendor (Opsional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  value={vendorContact}
                  onChange={(e) => setVendorContact(e.target.value)}
                  placeholder="Contoh: 0812345678"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              URL Foto Layanan (Opsional)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/foto-vendor.jpg"
              className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Deskripsi Detail Jasa *
            </label>
            <textarea
              rows="5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan secara detail apa saja yang didapatkan klien, durasi sewa, keunggulan portofolio Anda, dll..."
              className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200 text-xs"
              required
            ></textarea>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-violet-600/20 hover:shadow-violet-600/35 hover:brightness-110 active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan Jasa...</span>
              </>
            ) : (
              <>
                <Briefcase className="w-4 h-4" />
                <span>Daftarkan Jasa Vendor</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
