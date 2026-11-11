import React, { useState } from 'react';
import { 
  Sparkles, 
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
  KeyRound, 
  ArrowRight,
  RotateCcw,
  Send,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const { login, register, forgotPassword, resetPassword, loading } = useAuth();

  // Mode: 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewCode, setPreviewCode] = useState('');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('donor');
  const [organizationType, setOrganizationType] = useState('Restaurant');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Forgot Password Fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1 = enter email, 2 = enter code & new password

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      setSuccessMsg(`Welcome back, ${res.user.name}!`);
    } else {
      setErrorMsg(res.message || 'Invalid email or password.');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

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
    } else {
      setErrorMsg(res.message || 'Registration failed.');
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
      setErrorMsg(res?.message || 'Failed to send reset code. Please check email address.');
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
      setSuccessMsg('Password changed successfully! Logging you in...');
    } else {
      setErrorMsg(res?.message || 'Failed to reset password. Please verify the code.');
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
    setSuccessMsg('');
    const res = await login(demoEmail, demoPassword);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#080E1A] text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      
      {/* Background ambient lighting effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-10 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <div className="w-full max-w-xl relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 text-white shadow-xl shadow-emerald-500/20 mb-4 animate-bounce-subtle">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            SmartSurplus <span className="text-emerald-400">AI</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            Zero-Waste Food Rescue & Intelligent Redistribution Network
          </p>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-[#1E2F4D] text-[11px] text-slate-300 font-mono mt-3">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>Authorized Access Only • Please Sign In</span>
          </div>
        </div>

        {/* Card Body */}
        <div className="bg-[#0F172A] border border-[#1E2F4D] rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
          
          {/* Top Glowing Trim */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-600"></div>

          {/* Mode Switcher Tabs */}
          <div className="p-6 pb-2">
            <div className="grid grid-cols-3 p-1 bg-[#131F33] rounded-2xl border border-[#1E2F4D]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex items-center justify-center space-x-1.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  mode === 'login'
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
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
                className={`flex items-center justify-center space-x-1.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  mode === 'register'
                    ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/25'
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
                className={`flex items-center justify-center space-x-1.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  mode === 'forgot'
                    ? 'bg-amber-500 text-slate-900 shadow-md shadow-amber-500/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Forgot PW</span>
              </button>
            </div>
          </div>

          {/* Feedback Banners */}
          <div className="px-6 pt-2">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start space-x-2.5 text-xs text-red-300 animate-fadeIn mb-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start space-x-2.5 text-xs text-emerald-300 animate-fadeIn mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}
            {previewCode && mode === 'forgot' && forgotStep === 2 && (
              <div className="p-3 rounded-xl bg-purple-500/15 border border-purple-500/40 text-xs text-purple-200 flex items-center justify-between animate-fadeIn mb-2">
                <span className="flex items-center">
                  <Mail className="w-4 h-4 text-purple-400 mr-2" />
                  <span>Email Verification Code: <strong className="text-white font-mono text-sm tracking-widest">{previewCode}</strong></span>
                </span>
                <span className="text-[10px] bg-purple-500/30 px-2 py-0.5 rounded font-mono">15m valid</span>
              </div>
            )}
          </div>

          {/* MODE 1: SIGN IN */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="p-6 pt-3 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="name@organization.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setErrorMsg('');
                      setSuccessMsg('');
                      setForgotStep(1);
                      if (email) setForgotEmail(email);
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span className="flex items-center space-x-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Signing In...</span>
                  </span>
                ) : (
                  <>
                    <span>Sign In to Platform</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* MODE 2: REGISTER */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="p-6 pt-3 space-y-4 max-h-[65vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name / Organization Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. City Banquet or Hope Kitchen"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Create Password *
                  </label>
                  <span className="text-[10px] text-slate-400">Min 6 characters</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Role Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Role & Perspective *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'donor', title: 'Food Donor', desc: 'Hotel, Supermarket, Cafe' },
                    { id: 'ngo', title: 'Relief NGO', desc: 'Shelter, Food Kitchen' },
                    { id: 'volunteer', title: 'Logistics Driver', desc: 'Eco-Van Logistics' },
                    { id: 'admin', title: 'Platform Admin', desc: 'Security & Sign-in Audit' }
                  ].map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        role === r.id
                          ? 'border-cyan-400 bg-cyan-500/10 text-white shadow-sm'
                          : 'border-[#1E2F4D] bg-[#131F33]/60 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{r.title}</span>
                        {role === r.id && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{r.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Organization Type</label>
                  <input
                    type="text"
                    placeholder="e.g. Restaurant"
                    value={organizationType}
                    onChange={(e) => setOrganizationType(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center space-x-2"
              >
                {loading ? 'Creating Account...' : 'Complete Registration & Sign In'}
              </button>
            </form>
          )}

          {/* MODE 3: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <div className="p-6 pt-3 space-y-4">
              {forgotStep === 1 ? (
                /* Step 1: Request Code */
                <form onSubmit={handleSendResetCode} className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                    Enter your registered email address. We will generate and send a 6-digit single-use verification code to change your password.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Your Registered Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        placeholder="you@domain.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl font-bold text-sm text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <span>Sending Code...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Verification Code to My Email</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Step 2: Enter Code & New Password */
                <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                    <span>Code sent to: <strong>{forgotEmail}</strong></span>
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      className="text-[11px] text-emerald-400 underline"
                    >
                      Change Email
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      6-Digit Verification Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength="6"
                      placeholder="e.g. 737639"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-center font-mono text-lg tracking-widest text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      New Password * (Min 6 characters)
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl font-bold text-sm text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <span>Verifying & Resetting...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verify Code & Change Password</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  <span>Remember password? Return to Sign In</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick Demo Accounts 1-Click Access Strip */}
          <div className="p-6 pt-3 bg-[#0B1320] border-t border-[#1E2F4D]">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
              <span>Quick 1-Click Demo Logins:</span>
              <span className="text-[10px] text-emerald-400 font-mono">click to sign in instantly</span>
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@smartsurplus.ai', 'admin123')}
                className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white block">Central Admin</span>
                  <span className="text-[10px] text-purple-400">admin@smartsurplus.ai</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/30 font-mono">admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('bistro@example.com', 'password123')}
                className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white block">Food Donor</span>
                  <span className="text-[10px] text-emerald-400">bistro@example.com</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/30 font-mono">donor</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('cityhope@ngo.org', 'password123')}
                className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white block">Relief NGO</span>
                  <span className="text-[10px] text-cyan-400">cityhope@ngo.org</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/30 font-mono">ngo</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('rahul.transit@smartsurplus.org', 'password123')}
                className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white block">Logistics Driver</span>
                  <span className="text-[10px] text-amber-400">rahul.transit...</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/30 font-mono">driver</span>
              </button>
            </div>
          </div>

        </div>

        {/* Security & Verification Badges */}
        <div className="mt-6 flex items-center justify-center space-x-4 text-xs text-slate-400">
          <span className="flex items-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400 mr-1.5" />
            256-Bit Bcrypt Encryption
          </span>
          <span>•</span>
          <span className="flex items-center">
            <KeyRound className="w-4 h-4 text-purple-400 mr-1.5" />
            Admin Security Audit
          </span>
          <span>•</span>
          <span className="flex items-center">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 mr-1.5" />
            OTP Verified Deliveries
          </span>
        </div>

      </div>

    </div>
  );
};
