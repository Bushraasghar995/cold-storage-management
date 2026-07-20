import React, { useState } from 'react';

const ProfileView = ({ adminProfile, setAdminProfile, setActiveTab }) => {
  const [formData, setFormData] = useState({
    name: adminProfile.name || '',
    email: adminProfile.email || '',
    phone: adminProfile.phone || ''
  });
  
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Name cannot be empty!");
      return;
    }
    setAdminProfile(formData);
    setIsSaved(true);
    setTimeout(() => {
      setActiveTab('dashboard');
    }, 1000);
  };

  return (
    <div className="max-w-xl mx-auto">
      {/* Back button */}
      <button 
        onClick={() => setActiveTab('dashboard')} 
        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition mb-6 font-bold text-sm cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Dashboard
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-slate-100">
        {/* Card Header with gradient background */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <div className="flex items-center gap-5 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-lg border border-indigo-400/30">
              {formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div>
              <h3 className="text-xl font-black tracking-wide">Administrator Profile</h3>
              <p className="text-xs text-indigo-200 mt-1 font-medium">Manage your personal information and credentials</p>
            </div>
          </div>
        </div>

        {/* Card Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {isSaved && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl flex items-center gap-3 animate-pulse">
              <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs font-bold">Profile Updated successfully! Redirecting...</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input 
                  type="text"
                  required
                  placeholder="Enter full name"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/60 focus:bg-white rounded-2xl border border-slate-200/80 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition duration-200 text-slate-800 font-semibold text-sm outline-none"
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <input 
                  type="email"
                  required
                  placeholder="Enter email address"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/60 focus:bg-white rounded-2xl border border-slate-200/80 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition duration-200 text-slate-800 font-semibold text-sm outline-none"
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                <input 
                  type="tel"
                  required
                  placeholder="Enter phone number"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/60 focus:bg-white rounded-2xl border border-slate-200/80 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition duration-200 text-slate-800 font-semibold text-sm outline-none"
                  value={formData.phone} 
                  onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <button 
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition duration-200 text-sm cursor-pointer text-center"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSaved}
              className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition duration-200 text-sm cursor-pointer shadow-lg shadow-indigo-600/20 disabled:opacity-50 text-center flex items-center justify-center gap-2"
            >
              {isSaved ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileView;