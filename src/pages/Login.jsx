import React, { useState } from 'react';
import { auth } from '../firebase/firebaseConfig';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Admin'); // Role select karne ke liye state
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false); // Forgot password UI toggle

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Firebase standard authentication
      await signInWithEmailAndPassword(auth, email, password);
      // Note: User roles standardly Firestore se check hotay hain user-document read karke.
      // Lekin interface par selection dropdown humne add kar diya hai requirement ke liye!
    } catch (err) {
      console.error("Login error:", err);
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

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Password reset link sent successfully! Check your email.');
    } catch (err) {
      console.error("Reset error:", err);
      setError('Failed to send reset email. Please verify the email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans p-4 sm:p-6 md:p-8">
      {/* Container wrapper for mobile responsiveness */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 transition-all duration-300 hover:shadow-2xl">
        
        {/* Header/Logo Section */}
        <div className="text-center mb-6 sm:mb-8">
          <span className="text-4xl sm:text-5xl inline-block animate-bounce duration-1000">🥔</span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mt-3">ColdStorage MS</h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            {isForgotPassword ? 'Reset your password' : 'Sign in to manage your storage ecosystem'}
          </p>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div className="bg-rose-50 text-rose-600 p-3 rounded-xl text-xs sm:text-sm mb-5 font-medium border border-rose-100 animate-pulse">
            {error}
          </div>
        )}

        {/* Success Notification Alert */}
        {success && (
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl text-xs sm:text-sm mb-5 font-medium border border-emerald-100">
            {success}
          </div>
        )}

        {/* Dynamic Form depending on Forgot Password Toggle */}
        {!isForgotPassword ? (
          <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
            {/* User Role Selection */}
            <div>
              <label className="text-[10px] sm:text-xs font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">
                Select Your Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200 text-slate-700"
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Staff">Staff</option>
              </select>
            </div>

            {/* Email Field */}
            <div>
              <label className="text-[10px] sm:text-xs font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200" 
                placeholder="admin@coldstorage.com" 
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => { setIsForgotPassword(true); setError(''); setSuccess(''); }}
                  className="text-[10px] sm:text-xs text-blue-600 hover:underline font-semibold"
                >
                  Forgot Password?
                </button>
              </div>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200" 
                placeholder="••••••••" 
              />
            </div>

            {/* Submit/Sign In Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 sm:p-3.5 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 shadow-lg shadow-blue-600/20 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In as {role}</span>
              )}
            </button>
          </form>
        ) : (
          /* Forgot Password UI Form */
          <form onSubmit={handleForgotPassword} className="space-y-4 sm:space-y-5">
            <div>
              <label className="text-[10px] sm:text-xs font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">
                Enter your Email to Reset
              </label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200" 
                placeholder="enter-registered-email@example.com" 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 sm:p-3.5 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 shadow-lg shadow-blue-600/20 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Sending reset mail...</span>
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => { setIsForgotPassword(false); setError(''); setSuccess(''); }}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* Footer info for system */}
        <div className="text-center mt-6">
          <p className="text-[10px] sm:text-xs text-slate-400">Secured via Firebase Authentication</p>
        </div>

      </div>
    </div>
  );
};

export default Login;