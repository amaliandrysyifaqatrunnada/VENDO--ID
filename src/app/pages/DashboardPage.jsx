import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Calendar, MapPin, Loader2 } from 'lucide-react';
import { eventsAPI } from '../services/api.js';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const data = await eventsAPI.getAll();
        setVendors(data.events || []);
      } catch (err) {
        console.error('Error fetching vendors:', err);
        setErrorMsg('Gagal memuat daftar vendor. Coba beberapa saat lagi.');
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.title.toLowerCase().includes(search.toLowerCase()) ||
      vendor.location.toLowerCase().includes(search.toLowerCase()) ||
      (vendor.vendor_name && vendor.vendor_name.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = category === 'All' || vendor.category.toLowerCase() === category.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  // Extract unique categories for filter tabs
  const categories = ['All', ...new Set(vendors.map((v) => v.category))];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Cari <span className="text-gradient">Jasa Vendor</span></h1>
        <p className="text-sm text-slate-400 mt-1">Temukan berbagai vendor pernikahan, ulang tahun, dan acara lainnya.</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Cari nama vendor, jenis jasa, atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition duration-200"
          />
        </div>

        {/* Filter Categories */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0">
          <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0 hidden md:block" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition duration-200 capitalize whitespace-nowrap ${
                category.toLowerCase() === cat.toLowerCase()
                  ? 'bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/10'
                  : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {errorMsg}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
          <p className="mt-4 text-sm text-slate-400 animate-pulse">Memuat data vendor...</p>
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
          <p className="text-slate-400 text-sm">Tidak ada vendor yang cocok dengan kriteria pencarian Anda.</p>
        </div>
      ) : (
        /* Vendors List Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredVendors.map((vendor) => (
            <div key={vendor.id} className="glass-card rounded-2xl overflow-hidden border border-slate-900 group hover:border-violet-500/20 transition-all duration-300 flex flex-col h-full">
              {/* Vendor Image */}
              <div className="h-48 overflow-hidden relative">
                <img
                  src={vendor.image_url}
                  alt={vendor.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 right-4 bg-violet-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider capitalize">
                  {vendor.category}
                </span>
              </div>

              {/* Vendor Content */}
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition mb-2 line-clamp-1">
                  {vendor.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-4 flex-grow">
                  {vendor.description}
                </p>

                {/* Vendor Meta */}
                <div className="space-y-2 border-t border-slate-900 pt-4 text-xs text-slate-400">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span>Jadwal: {new Date(vendor.event_date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span className="line-clamp-1">Area Jasa: {vendor.location}</span>
                  </div>
                </div>

                {/* Price and Action */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-900">
                  <span className="text-violet-400 font-extrabold text-base">
                    {vendor.price === 0 ? 'Hubungi Vendor' : `Rp ${parseFloat(vendor.price).toLocaleString('id-ID')}`}
                  </span>
                  <button
                    onClick={() => navigate(`/event/${vendor.id}`)}
                    className="px-3.5 py-1.5 bg-slate-900/60 hover:bg-violet-600 border border-slate-800 hover:border-violet-500 text-slate-350 hover:text-white rounded-lg text-xs font-semibold transition-all duration-200"
                  >
                    Detail Jasa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
