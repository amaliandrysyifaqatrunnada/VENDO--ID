import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Star, Shield, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden py-12 md:py-24">
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full filter blur-[120px] pointer-events-none"></div>

      <div className="relative text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-900/30 border border-violet-500/30 text-violet-400 text-xs font-semibold mb-6 animate-pulse">
          <Star className="w-3.5 h-3.5 fill-violet-400" />
          <span>Platform Penyewaan Jasa Vendor Acara</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-none">
          Temukan & Sewa Vendor <span className="text-gradient">Acara Terbaik</span>
        </h1>

        <p className="text-lg text-slate-400 max-w-xl mx-auto mb-8">
          Platform all-in-one untuk memesan dekorasi, katering, fotografer, dan musisi untuk acara pernikahan, ulang tahun, dan hajatan Anda.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-violet-600/20 hover:shadow-violet-500/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <span>Cari Jasa Vendor</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          {!user && (
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900/60 border border-slate-800 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold rounded-xl transition duration-200 flex items-center justify-center"
            >
              Daftar Sebagai Pengguna/Vendor
            </Link>
          )}
        </div>
      </div>

      {/* Feature Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-20 relative z-10">
        <div className="glass-card rounded-2xl p-6 border border-slate-900">
          <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Penyewaan Instan</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Booking jasa katering, dekorasi, dokumentasi, sound system, hingga make-up artist untuk hari bahagia Anda dengan mudah.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-900">
          <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Pasarkan Jasa Anda</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Daftarkan diri Anda sebagai Vendor, unggah portofolio jasa terbaik Anda, dan jangkau calon klien secara lebih luas.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-900">
          <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Transaksi Aman</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Kelola jadwal booking acara dan kontrak penyewaan jasa vendor dengan sistem otentikasi JWT dan database terpercaya.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
