import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { AIMatchmaker } from './pages/AIMatchmaker';
import { DeliveryTracker } from './pages/DeliveryTracker';
import { ImpactAnalytics } from './pages/ImpactAnalytics';
import { AdminSignIns } from './pages/AdminSignIns';
import { LoginPage } from './pages/LoginPage';
import { DonateSurplusModal } from './components/DonateSurplusModal';
import { AuthModal } from './components/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sparkles, ShieldCheck, Lock } from 'lucide-react';

function MainApp() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDonateOpen, setIsDonateOpen] = useState(false);

  // STRICT ACCESS GATE: If not logged in, only the LoginPage is visible!
  // No surplus items, matches, tracking, or impact stats can be seen without proper login.
  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080E1A] text-slate-100">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDonateModal={() => setIsDonateOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <Dashboard
            onOpenDonate={() => setIsDonateOpen(true)}
            onNavigateToMatchmaker={() => setActiveTab('matchmaker')}
            onNavigateToDeliveries={() => setActiveTab('deliveries')}
          />
        )}

        {activeTab === 'matchmaker' && (
          <AIMatchmaker
            onNavigateToDeliveries={() => setActiveTab('deliveries')}
          />
        )}

        {activeTab === 'deliveries' && (
          <DeliveryTracker />
        )}

        {activeTab === 'analytics' && (
          <ImpactAnalytics />
        )}

        {activeTab === 'admin-signins' && (
          <AdminSignIns />
        )}
      </main>

      {/* Donation Modal */}
      <DonateSurplusModal
        isOpen={isDonateOpen}
        onClose={() => setIsDonateOpen(false)}
        onCreated={() => setActiveTab('dashboard')}
      />

      {/* Email & Password Authentication Modal (for switching or updating profile) */}
      <AuthModal />

      {/* Footer */}
      <footer className="bg-[#0B1320] border-t border-[#1E2F4D] py-8 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">SmartSurplus AI</p>
              <p className="text-[11px] text-slate-400">Intelligent Surplus Resource Matching Platform</p>
            </div>
          </div>

          {/* Tech stack badge strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px]">
            <span className="px-2.5 py-1 rounded-md bg-[#131F33] border border-[#1E2F4D] text-slate-300 font-mono">React + Tailwind</span>
            <span className="px-2.5 py-1 rounded-md bg-[#131F33] border border-[#1E2F4D] text-slate-300 font-mono">Node.js + Express</span>
            <span className="px-2.5 py-1 rounded-md bg-[#131F33] border border-[#1E2F4D] text-slate-300 font-mono">Bcrypt + JWT Auth</span>
            <span className="px-2.5 py-1 rounded-md bg-[#131F33] border border-purple-500/30 text-purple-300 font-mono">Admin Sign-in Audit</span>
            <span className="px-2.5 py-1 rounded-md bg-[#131F33] border border-amber-500/30 text-amber-300 font-mono">OTP Verified Delivery</span>
          </div>

          <div className="flex items-center space-x-2 text-[11px]">
            <span className="text-purple-400 font-medium flex items-center cursor-pointer hover:underline" onClick={() => setActiveTab('admin-signins')}>
              <Lock className="w-3.5 h-3.5 mr-1" />
              Admin Access Audit
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Verified NGOs
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
