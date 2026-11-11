import React, { useState, useEffect } from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Building2, 
  Phone, 
  MapPin, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  LogIn, 
  UserPlus, 
  Sparkles,
  ArrowRight,
  KeyRound,
  RotateCcw,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal = () => {
  const { 
    isAuthModalOpen, 
    closeAuthModal, 
    authModalMode, 
    login, 
    register, 
    forgotPassword,
    resetPassword,
    loading 
  } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewCode, setPreviewCode] = useState('');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('donor');
  const [organizationType, setOrganizationType] = useState('Restaurant');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);

  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
    }
    setErrorMsg('');
    setSuccessMsg('');
    setPreviewCode('');
  }, [authModalMode, isAuthModalOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (mode === 'login') {
      if (!email || !password) {
        setErrorMsg('Please enter both email and password.');
        return;
      }
      const res = await login(email, password);
      if (res.success) {
        setSuccessMsg(`Welcome back, ${res.user.name}!`);
        setTimeout(() => {
          closeAuthModal();
        }, 800);
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
      }
    } else if (mode === 'register') {
      if (!name || !email || !password) {
        setErrorMsg('Name, email, and password are required.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }

      const res = await register({
        name,
        email,
        password,
        role,
        organizationType,
        phone,
        address
      });

      if (res.success) {
        setSuccessMsg(`Account created successfully! Welcome, ${res.user.name}.`);
        setTimeout(() => {
          closeAuthModal();
        }, 900);
      } else {
        setErrorMsg(res.message || 'Registration failed.');
      }
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!forgotEmail) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    const res = await forgotPassword(forgotEmail);
    if (res && res.success) {
      setForgotStep(2);
      setPreviewCode(res.previewCode || '');
      setSuccessMsg(res.message || `Verification code sent to ${forgotEmail}`);
    } else {
      setErrorMsg(res?.message || 'Failed to send reset code.');
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!resetCode || !newPassword || !confirmPassword) {
      setErrorMsg('Please fill in all reset password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    const res = await resetPassword(forgotEmail, resetCode, newPassword);
    if (res && res.success) {
      setSuccessMsg('Password changed successfully! You are now logged in.');
      setTimeout(() => {
        closeAuthModal();
      }, 900);
    } else {
      setErrorMsg(res?.message || 'Failed to reset password. Please check the code.');
    }
  };

  const handleFillDemo = (demoEmail, demoPassword, demoRole = 'donor') => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setMode('login');
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-lg bg-[#0F172A] border border-[#1E2F4D] rounded-3xl shadow-2xl overflow-hidden transition-all transform scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ambient Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-600" />

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-[#1E2F4D]/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {mode === 'login' 
                  ? 'Sign In to SmartSurplus AI' 
                  : mode === 'register' 
                  ? 'Create an Account' 
                  : 'Reset Your Password'}
              </h3>
              <p className="text-xs text-slate-400">
                {mode === 'login' 
                  ? 'Access your food rescue dashboard & live matches' 
                  : mode === 'register'
                  ? 'Join our zero-waste surplus redistribution network'
                  : 'Enter verification code dispatched to your email'}
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 p-1 bg-[#131F33] rounded-xl border border-[#1E2F4D]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex items-center justify-center space-x-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex items-center justify-center space-x-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('forgot');
                setErrorMsg('');
                setSuccessMsg('');
                setForgotStep(1);
                if (email) setForgotEmail(email);
              }}
              className={`flex items-center justify-center space-x-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'forgot'
                  ? 'bg-amber-500 text-slate-900 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Forgot PW</span>
            </button>
          </div>
        </div>

        {/* Feedback Alert Banners */}
        <div className="px-6 pt-3">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start space-x-2.5 text-xs text-red-300 animate-fadeIn mb-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start space-x-2.5 text-xs text-emerald-300 animate-fadeIn mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}
          {previewCode && mode === 'forgot' && forgotStep === 2 && (
            <div className="p-3 rounded-xl bg-purple-500/15 border border-purple-500/40 text-xs text-purple-200 flex items-center justify-between animate-fadeIn mb-2">
              <span className="flex items-center">
                <Mail className="w-4 h-4 text-purple-400 mr-2" />
                <span>Email Verification Code: <strong className="text-white font-mono text-sm tracking-wider">{previewCode}</strong></span>
              </span>
              <span className="text-[10px] bg-purple-500/30 px-2 py-0.5 rounded font-mono">15m valid</span>
            </div>
          )}
        </div>

        {/* Form Body for Sign In & Register */}
        {mode !== 'forgot' ? (
          <form onSubmit={handleSubmit} className="p-6 pt-3 space-y-4 max-h-[65vh] overflow-y-auto">
            
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name / Organization Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Hospitality or Hope Kitchen"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Password with Eye Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Password *
                </label>
                {mode === 'login' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setErrorMsg('');
                      setSuccessMsg('');
                      setForgotStep(1);
                      if (email) setForgotEmail(email);
                    }}
                    className="text-xs text-emerald-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-400">Min 6 characters</span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Extra Fields for Registration */}
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Account Type / Role *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'donor', title: 'Food Donor', desc: 'Hotel, Supermarket' },
                      { id: 'ngo', title: 'Recipient NGO', desc: 'Shelter, Orphanage' },
                      { id: 'volunteer', title: 'Driver Partner', desc: 'Volunteer Logistics' },
                      { id: 'admin', title: 'Platform Admin', desc: 'Security Audit' }
                    ].map((r) => (
                      <div
                        key={r.id}
                        onClick={() => setRole(r.id)}
                        className={`p-2 rounded-xl border cursor-pointer transition-all ${
                          role === r.id
                            ? 'border-cyan-400 bg-cyan-500/10 text-white'
                            : 'border-[#1E2F4D] bg-[#131F33]/60 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{r.title}</span>
                          {role === r.id && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                        </div>
                        <p className="text-[10px] text-slate-400">{r.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Organization</label>
                    <input
                      type="text"
                      placeholder="e.g. Restaurant"
                      value={organizationType}
                      onChange={(e) => setOrganizationType(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm text-white flex items-center justify-center space-x-2 transition-all shadow-lg ${
                loading 
                  ? 'opacity-60 cursor-not-allowed' 
                  : mode === 'login'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/25'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-cyan-500/25'
              }`}
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : mode === 'login' ? (
                <>
                  <span>Sign In Securely</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Quick Demo Credentials Strip */}
            <div className="pt-2 border-t border-[#1E2F4D]/60">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Quick 1-Click Demo Fill:</span>
                <span className="text-[10px] text-emerald-400 font-mono">click to fill</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleFillDemo('admin@smartsurplus.ai', 'admin123', 'admin')}
                  className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 text-left transition-colors flex items-center justify-between"
                >
                  <span className="font-bold text-white">Admin</span>
                  <span className="text-[9px] px-1 bg-purple-500/30 rounded font-mono">admin123</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('bistro@example.com', 'password123', 'donor')}
                  className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 text-left transition-colors flex items-center justify-between"
                >
                  <span className="font-bold text-white">Donor</span>
                  <span className="text-[9px] px-1 bg-emerald-500/30 rounded font-mono">pass123</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('cityhope@ngo.org', 'password123', 'ngo')}
                  className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-left transition-colors flex items-center justify-between"
                >
                  <span className="font-bold text-white">NGO Shelter</span>
                  <span className="text-[9px] px-1 bg-cyan-500/30 rounded font-mono">pass123</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('rahul.transit@smartsurplus.org', 'password123', 'volunteer')}
                  className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-left transition-colors flex items-center justify-between"
                >
                  <span className="font-bold text-white">Driver</span>
                  <span className="text-[9px] px-1 bg-amber-500/30 rounded font-mono">pass123</span>
                </button>
              </div>
            </div>

          </form>
        ) : (
          /* FORGOT PASSWORD FORM */
          <div className="p-6 pt-3 space-y-4">
            {forgotStep === 1 ? (
              <form onSubmit={handleSendResetCode} className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed bg-[#131F33] p-3 rounded-xl border border-[#1E2F4D]">
                  Enter your registered email address. We'll send a 6-digit verification code to reset your password.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Your Registered Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="you@domain.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
                >
                  {loading ? 'Sending Code...' : 'Send Verification Code to My Email'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                  <span>Code sent to: <strong>{forgotEmail}</strong></span>
                  <button type="button" onClick={() => setForgotStep(1)} className="text-[10px] underline">Change Email</button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">6-Digit Verification Code *</label>
                  <input
                    type="text"
                    required
                    maxLength="6"
                    placeholder="e.g. 737639"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-center font-mono text-base tracking-widest text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">New Password * (Min 6 chars)</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
                >
                  {loading ? 'Verifying...' : 'Verify Code & Set New Password'}
                </button>
              </form>
            )}

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs text-slate-400 hover:text-white inline-flex items-center space-x-1"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                <span>Return to Sign In</span>
              </button>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3 bg-[#0B1320] border-t border-[#1E2F4D] flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
            Audited & Encrypted
          </span>
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className="text-cyan-400 hover:underline font-semibold"
          >
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already registered? Sign in'}
          </button>
        </div>

      </div>
    </div>
  );
};
