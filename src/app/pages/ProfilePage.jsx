import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Phone, Mail, Award } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto glass-card rounded-2xl p-8 border border-slate-800 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full filter blur-2xl pointer-events-none"></div>

      <h2 className="text-2xl font-bold text-white mb-6">Profil Saya</h2>

      {user ? (
        <div className="space-y-6">
          {/* Avatar & Name */}
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 font-bold text-2xl">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name} className="w-full h-full rounded-full object-cover" />
              ) : (
                user.full_name?.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{user.full_name}</h3>
              <p className="text-xs text-slate-400 capitalize">{user.role || 'User'}</p>
            </div>
          </div>

          {/* User Fields */}
          <div className="border-t border-slate-900 pt-6 space-y-4 text-sm">
            <div className="flex items-center space-x-3 text-slate-350">
              <Mail className="w-4 h-4 text-violet-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Email</p>
                <p className="text-slate-200">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-350">
              <Phone className="w-4 h-4 text-violet-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">No. Telepon</p>
                <p className="text-slate-200">{user.phone || 'Belum ditambahkan'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-350">
              <Award className="w-4 h-4 text-violet-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Bio</p>
                <p className="italic text-slate-400">{user.bio || 'Pengguna Vendo.id'}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-slate-400 text-sm">Gagal memuat informasi profil.</p>
      )}
    </div>
  );
};

export default ProfilePage;
