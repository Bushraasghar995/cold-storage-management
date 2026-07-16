import React, { useState } from 'react';
import { auth } from '../firebase/firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error("Login error:", err);
      // Firebase auth errors ko clean and user-friendly message mein convert kiya
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password! Please try again.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again later.');
      } else {
        setError('Something went wrong. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 transition-all duration-300 hover:shadow-2xl">
        
        {/* Header/Logo Section */}
        <div className="text-center mb-8">
          <span className="text-5xl inline-block animate-bounce duration-1000">🥔</span>
          <h2 className="text-2xl font-bold text-slate-800 mt-3">ColdStorage MS</h2>
          <p className="text-slate-500 text-sm mt-1">Sign in to manage your storage ecosystem</p>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-sm mb-5 font-medium border border-rose-100 animate-pulse">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200" 
              placeholder="admin@coldstorage.com" 
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200" 
              placeholder="••••••••" 
            />
          </div>

          {/* Submit/Sign In Button */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-lg shadow-blue-600/20 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Footer info for system */}
        <div className="text-center mt-6">
          <p className="text-xs text-slate-400">Secured via Firebase Authentication</p>
        </div>

      </div>
    </div>
  );
};

export default Login;