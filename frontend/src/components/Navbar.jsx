import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Bell, 
  ChevronDown, 
  Truck, 
  BarChart3, 
  PlusCircle, 
  ShieldCheck,
  CheckCircle2,
  Clock,
  LogIn,
  UserPlus,
  LogOut,
  KeyRound,
  ShieldAlert,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const Navbar = ({ activeTab, setActiveTab, onOpenDonateModal }) => {
  const { 
    user, 
    isAdmin, 
    demoUsers, 
    switchDemoRole, 
    openAuthModal, 
    logout 
  } = useAuth();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 12000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res && res.success) {
        setNotifications(res.data);
      }
    } catch (e) {
      // ignore
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getRoleBadge = (role) => {
    switch (role) {
      case 'donor':
        return { label: 'Donor', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'ngo':
        return { label: 'Verified NGO', bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case 'volunteer':
        return { label: 'Logistics Driver', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      default:
        return { label: 'Platform Admin', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
    }
  };

  const badge = getRoleBadge(user?.role);

  return (
    <nav className="sticky top-0 z-40 bg-[#0B1320]/80 backdrop-blur-md border-b border-[#1E2F4D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-heading font-extrabold text-xl tracking-tight text-white">SmartSurplus</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 -mt-0.5 tracking-wide">Intelligent Surplus Matching</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard' 
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('matchmaker')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'matchmaker' 
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Matchmaker</span>
            </button>
            <button
              onClick={() => setActiveTab('deliveries')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'deliveries' 
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Pickup Tracking</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'analytics' 
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Impact</span>
            </button>
            
            {/* Admin Sign-ins Tab */}
            <button
              onClick={() => setActiveTab('admin-signins')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'admin-signins' 
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm' 
                  : 'text-slate-300 hover:text-purple-300 hover:bg-slate-800/50'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
              <span>Sign-in Logs</span>
              {isAdmin && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-purple-500/30 text-purple-300 border border-purple-500/40 ml-1">
                  Admin
                </span>
              )}
            </button>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2.5">
            
            {/* Sign Out Button */}
            <button
              onClick={logout}
              className="flex items-center space-x-1.5 bg-[#131F33] hover:bg-red-500/10 text-slate-300 hover:text-red-300 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#1E2F4D] hover:border-red-500/30 transition-all"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            {/* Donate Button */}
            <button
              onClick={onOpenDonateModal}
              className="hidden sm:flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Donate</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-[#0B1320] animate-pulse"></span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 bg-[#131F33] border border-[#1E2F4D] rounded-2xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#1E2F4D] flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Live Activity Alerts</span>
                    <span className="text-[10px] text-slate-400">{notifications.length} updates</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#1E2F4D]/50">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-400 text-center">No notifications yet.</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className="p-3 hover:bg-slate-800/40 transition-colors">
                          <p className="text-xs font-semibold text-emerald-400">{n.title}</p>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
                          <span className="text-[10px] text-slate-500 flex items-center mt-1">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Role Switcher Menu */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center space-x-2 bg-[#131F33] border border-[#1E2F4D] hover:border-emerald-500/40 px-2.5 py-1.5 rounded-xl transition-all"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                  isAdmin 
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' 
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-semibold text-white truncate max-w-[110px]">{user?.name}</p>
                  <p className="text-[10px] text-emerald-400">{badge.label}</p>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-[#1E2F4D] rounded-2xl shadow-2xl py-2 z-50 overflow-hidden">
                  
                  {/* Current Active User Info */}
                  <div className="px-4 py-3 border-b border-[#1E2F4D] bg-[#131F33]/50">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Signed In As</p>
                    <p className="text-xs font-bold text-white mt-0.5">{user?.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono truncate">{user?.email}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${badge.bg}`}>
                        {badge.label}
                      </span>
                      {user?.organizationType && (
                        <span className="text-[10px] text-slate-400">{user.organizationType}</span>
                      )}
                    </div>
                  </div>

                  {/* Auth Actions: Sign In / Create Account / Admin Portal */}
                  <div className="p-2 border-b border-[#1E2F4D] space-y-1">
                    <button
                      onClick={() => {
                        openAuthModal('login');
                        setShowRoleMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800/60 rounded-xl flex items-center space-x-2 transition-colors"
                    >
                      <KeyRound className="w-4 h-4 text-emerald-400" />
                      <span>Sign In with Password</span>
                    </button>

                    <button
                      onClick={() => {
                        openAuthModal('register');
                        setShowRoleMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800/60 rounded-xl flex items-center space-x-2 transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-cyan-400" />
                      <span>Create New Account</span>
                    </button>

                    {isAdmin ? (
                      <button
                        onClick={() => {
                          setActiveTab('admin-signins');
                          setShowRoleMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-500/10 rounded-xl flex items-center space-x-2 transition-colors border border-purple-500/20"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-400" />
                        <span>View Sign-in Audit Stream</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          switchDemoRole('usr_admin_1');
                          setActiveTab('admin-signins');
                          setShowRoleMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-500/10 rounded-xl flex items-center space-x-2 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-400" />
                        <span>Switch to Admin & View Sign-ins</span>
                      </button>
                    )}
                  </div>

                  {/* Quick Role Switcher for Testing */}
                  <div className="px-3 pt-2 pb-1">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Quick Role Switcher (Live Demo)
                    </p>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {demoUsers.map(u => (
                        <button
                          key={u.id}
                          onClick={() => {
                            switchDemoRole(u.id);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 text-xs rounded-xl flex items-center justify-between hover:bg-slate-800/60 transition-colors ${
                            user?.id === u.id ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-slate-300'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-white text-[11px]">{u.name}</p>
                            <p className="text-[10px] text-slate-400 capitalize">{u.role} • {u.organizationType}</p>
                          </div>
                          {user?.id === u.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Logout */}
                  <div className="p-2 border-t border-[#1E2F4D]">
                    <button
                      onClick={() => {
                        logout();
                        setShowRoleMenu(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-xl flex items-center space-x-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </nav>
  );
};
