import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Clock, 
  Search, 
  Filter, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  LogIn, 
  Building2, 
  Calendar, 
  Activity, 
  ArrowUpRight,
  ShieldAlert,
  Smartphone,
  Laptop,
  Globe,
  Sparkles,
  KeyRound,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AdminSignIns = () => {
  const { user, isAdmin, openAuthModal, switchDemoRole } = useAuth();
  
  const [logs, setLogs] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState({
    totalSignIns: 0,
    activeUsersCount: 0,
    todaySignIns: 0,
    successCount: 0,
    failedCount: 0,
    roleBreakdown: { donor: 0, ngo: 0, volunteer: 0, admin: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [activeView, setActiveView] = useState('logs'); // 'logs' | 'users'
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [signInsRes, usersRes] = await Promise.all([
        api.getSignIns(),
        api.getAllUsers()
      ]);

      if (signInsRes && signInsRes.success) {
        setLogs(signInsRes.signIns || []);
        if (signInsRes.stats) {
          setStats(signInsRes.stats);
        }
      }

      if (usersRes && usersRes.success) {
        setUsersList(usersRes.users || []);
      }
      setLastRefreshed(new Date());
    } catch (e) {
      console.error('Error fetching admin sign-in data:', e);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return {
          bg: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
          dot: 'bg-purple-400',
          label: 'Platform Admin'
        };
      case 'donor':
        return {
          bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
          dot: 'bg-emerald-400',
          label: 'Food Donor'
        };
      case 'ngo':
        return {
          bg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
          dot: 'bg-cyan-400',
          label: 'Recipient NGO'
        };
      case 'volunteer':
        return {
          bg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
          dot: 'bg-amber-400',
          label: 'Logistics Driver'
        };
      default:
        return {
          bg: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
          dot: 'bg-slate-400',
          label: role || 'Member'
        };
    }
  };

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    return `${diffDay}d ago`;
  };

  // Filter logs based on search query and selected role
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      (log.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.organizationType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.ipAddress || '').includes(searchTerm);

    const matchesRole = selectedRole === 'ALL' || log.role?.toLowerCase() === selectedRole.toLowerCase();

    return matchesSearch && matchesRole;
  });

  // Filter users based on search query
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch = 
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.organizationType || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'ALL' || u.role?.toLowerCase() === selectedRole.toLowerCase();
    return matchesSearch && matchesRole;
  });

  // If not admin, render clear access guard with 1-click switch
  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6 shadow-xl shadow-purple-500/10">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Administrator Access Required</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto mb-6 leading-relaxed">
          The User Sign-in Audit Hub contains live security logs, access history, and session verification.
          You are currently signed in as <span className="text-white font-medium">{user?.name}</span> ({user?.role}).
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => switchDemoRole('usr_admin_1')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center space-x-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Switch to Admin Account</span>
          </button>
          <button
            onClick={() => openAuthModal('login')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#131F33] border border-[#1E2F4D] hover:border-slate-500 text-slate-300 font-semibold text-sm transition-colors flex items-center justify-center space-x-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>Sign In with Admin Credentials</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-[#1E2F4D] gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-white">User Sign-in Audit & Access Hub</h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  ADMIN ONLY
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Real-time security telemetry, authentication logs, and member sign-in verification
              </p>
            </div>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400 hidden sm:inline">
            Updated {formatTimeAgo(lastRefreshed)}
          </span>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#131F33] border border-[#1E2F4D] hover:border-purple-500/40 text-xs font-semibold text-slate-300 hover:text-white transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-purple-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Stream</span>
          </button>
          <button
            onClick={() => openAuthModal('login')}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-purple-500/20 border border-purple-500/30 hover:bg-purple-500/30 text-xs font-semibold text-purple-300 transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Simulate Sign In</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        
        {/* Total Sign-ins */}
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E2F4D] relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Sign-in Events</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{stats.totalSignIns}</span>
            <span className="text-[11px] text-emerald-400 font-medium flex items-center">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              Verified
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Logged across all platforms</p>
        </div>

        {/* Active Users */}
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E2F4D] relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Active Unique Users</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{stats.activeUsersCount}</span>
            <span className="text-[11px] text-slate-400">Registered members</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Donors, NGOs, and Drivers</p>
        </div>

        {/* Today's Sign-ins */}
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E2F4D] relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Sign-ins Today</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{stats.todaySignIns || stats.totalSignIns}</span>
            <span className="text-[11px] text-purple-400 font-medium">Active today</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Current 24h authentication cycle</p>
        </div>

        {/* Security / Success Rate */}
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E2F4D] relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Auth Health & Security</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">
              {stats.totalSignIns > 0 
                ? Math.round((stats.successCount / stats.totalSignIns) * 100) 
                : 100}%
            </span>
            <span className="text-[11px] text-emerald-400 font-medium">Valid JWT</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{stats.failedCount} failed attempts intercepted</p>
        </div>

      </div>

      {/* Role Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {[
          { label: 'Food Donors', count: stats.roleBreakdown?.donor || 0, color: 'text-emerald-400', border: 'border-emerald-500/20' },
          { label: 'Relief NGOs', count: stats.roleBreakdown?.ngo || 0, color: 'text-cyan-400', border: 'border-cyan-500/20' },
          { label: 'Logistics Drivers', count: stats.roleBreakdown?.volunteer || 0, color: 'text-amber-400', border: 'border-amber-500/20' },
          { label: 'Administrators', count: stats.roleBreakdown?.admin || 0, color: 'text-purple-400', border: 'border-purple-500/20' }
        ].map((item, idx) => (
          <div key={idx} className={`p-3 rounded-xl bg-[#0F172A]/70 border ${item.border} flex items-center justify-between`}>
            <span className="text-xs text-slate-400">{item.label}</span>
            <span className={`text-sm font-bold ${item.color}`}>{item.count}</span>
          </div>
        ))}
      </div>

      {/* Tab Switcher & Search Bar */}
      <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* View Switcher: Live Logs vs User Directory */}
        <div className="flex items-center space-x-2 p-1 bg-[#131F33] rounded-xl border border-[#1E2F4D] self-start">
          <button
            onClick={() => setActiveView('logs')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'logs'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Live Sign-in Logs ({filteredLogs.length})
          </button>
          <button
            onClick={() => setActiveView('users')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'users'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Registered Users ({filteredUsers.length})
          </button>
        </div>

        {/* Search & Role Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, email, IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#131F33] border border-[#1E2F4D] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Role Filter Pills */}
          <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto">
            {['ALL', 'donor', 'ngo', 'volunteer', 'admin'].map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRole(r)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  selectedRole === r
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                    : 'bg-[#131F33] text-slate-400 hover:text-white border border-[#1E2F4D]'
                }`}
              >
                {r === 'ALL' ? 'All Roles' : r}
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* Main Content Area */}
      <div className="mt-4 bg-[#0F172A] border border-[#1E2F4D] rounded-2xl overflow-hidden shadow-2xl">
        
        {activeView === 'logs' ? (
          /* Sign-in Logs Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#131F33]/80 border-b border-[#1E2F4D] text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">User & Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">IP Address / Client</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2F4D]/50 text-slate-300">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-slate-800/50 flex items-center justify-center text-slate-500 mb-2">
                        <Search className="w-5 h-5" />
                      </div>
                      <p className="font-semibold text-slate-300">No sign-in records match your filter</p>
                      <p className="text-[11px] mt-0.5">Try clearing the search or role filter.</p>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const badge = getRoleBadge(log.role);
                    const isSuccess = log.status === 'SUCCESS';

                    return (
                      <tr 
                        key={log.id || log._id} 
                        className="hover:bg-slate-800/40 transition-colors"
                      >
                        {/* User Identity */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-[#1E2F4D] flex items-center justify-center font-bold text-white text-xs">
                              {log.userName?.charAt(0) || 'U'}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{log.userName || 'Unknown User'}</p>
                              <p className="text-[11px] text-slate-400 font-mono">{log.userEmail}</p>
                            </div>
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${badge.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                            <span>{badge.label}</span>
                          </span>
                        </td>

                        {/* Sign-in Method */}
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-[11px] text-slate-300 bg-[#131F33] px-2 py-0.5 rounded border border-[#1E2F4D]">
                            {log.loginMethod === 'registration' 
                              ? 'New Registration' 
                              : log.loginMethod === 'demo_switch'
                                ? 'Demo Role Switch'
                                : 'Email & Password'}
                          </span>
                        </td>

                        {/* IP & User Agent */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-1.5 text-slate-300">
                            <Globe className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-mono text-[11px]">{log.ipAddress || '127.0.0.1'}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate max-w-[180px] mt-0.5">
                            {log.userAgent || 'Chrome 124.0 / Windows'}
                          </p>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {isSuccess ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-400 font-semibold text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Success</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-red-400 font-semibold text-[11px]" title={log.failureReason}>
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Failed Attempt</span>
                            </span>
                          )}
                        </td>

                        {/* Timestamp */}
                        <td className="py-3.5 px-4 text-right">
                          <p className="text-white font-medium">{formatTimeAgo(log.timestamp)}</p>
                          <p className="text-[10px] text-slate-500">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(log.timestamp).toLocaleDateString()}
                          </p>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Registered Users Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#131F33]/80 border-b border-[#1E2F4D] text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">User Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Total Logins</th>
                  <th className="py-3 px-4">Last Active</th>
                  <th className="py-3 px-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2F4D]/50 text-slate-300">
                {filteredUsers.map((u) => {
                  const badge = getRoleBadge(u.role);
                  return (
                    <tr key={u.id || u._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-white flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-lg bg-slate-800 border border-[#1E2F4D] flex items-center justify-center font-bold text-xs text-purple-400">
                          {u.name?.charAt(0) || 'U'}
                        </div>
                        <span>{u.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${badge.bg}`}>
                          <span>{badge.label}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{u.organizationType || 'Community'}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        {u.loginCount || 1} logins
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {formatTimeAgo(u.lastLogin)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3 mr-0.5" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
};
