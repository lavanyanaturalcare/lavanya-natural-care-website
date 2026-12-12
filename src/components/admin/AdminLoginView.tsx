import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { SEO } from '../SEO';
import { isSupabaseConfigured } from '../../services/supabaseClient';

interface AdminLoginViewProps {
  adminEmail: string;
  setAdminEmail: (email: string) => void;
  adminPassword: string;
  setAdminPassword: (password: string) => void;
  showAdminPassword: boolean;
  setShowAdminPassword: (show: boolean) => void;
  loginError: string;
  isLoggingIn: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  adminEmail,
  setAdminEmail,
  adminPassword,
  setAdminPassword,
  showAdminPassword,
  setShowAdminPassword,
  loginError,
  isLoggingIn,
  onSubmit
}) => {
  return (
    <div className="min-h-screen bg-sand-50 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <SEO
        title="Owner Operations Portal | ONZNATURAL"
        description="Secure administrative management portal for ONZNATURAL handcrafted soaps and customer CRM."
        canonical="https://onznatural.com/admin"
      />

      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <span className="font-serif text-3xl font-bold tracking-widest text-primary-950 block">
            ONZNATURAL
          </span>
          <span className="text-xs uppercase tracking-widest text-accent-700 block mt-1">
            Owner &amp; Store Operations Portal
          </span>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-sand-200 p-8">
          <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-950 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="text-xl font-serif font-medium text-primary-950 text-center mb-2">
            Administrator Login
          </h2>
          <p className="text-xs text-sand-700 text-center mb-6">
            Sign in with your verified Supabase Auth credentials. Access is restricted to users in the <code className="bg-sand-100 px-1 py-0.5 rounded text-primary-950">admin_users</code> table.
          </p>

          {loginError && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Authentication Notice</p>
                <p>{loginError}</p>
              </div>
            </div>
          )}

          {!isSupabaseConfigured() && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Supabase Environment Unset</p>
                <p>
                  Please set <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> in your environment before signing into the administrator dashboard.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-sand-800 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-500" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="owner@onznatural.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600 bg-sand-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-sand-800 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-500" />
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600 bg-sand-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword(!showAdminPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand-500 hover:text-primary-950 p-1"
                  aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn-primary w-full py-3 px-4 rounded-xl text-white font-bold text-xs transition-colors shadow-sm disabled:opacity-50 mt-2 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoggingIn && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>{isLoggingIn ? 'Verifying Credentials...' : 'Sign In to Operations Portal'}</span>
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-sand-100 flex flex-col items-center gap-2 text-[11px] text-sand-600">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-accent-700" />
              <span>Protected by Supabase Row Level Security (RLS)</span>
            </div>
            <Link to="/signin" className="text-accent-800 hover:underline">
              Are you a customer? Sign in to your personal account &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
