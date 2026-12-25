'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  ExternalLink,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutPanelTop,
  Layers,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Palette,
  PanelBottom,
  Phone,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  UserCircle,
  X,
} from 'lucide-react';
import { KpLogo } from '@/components/KpLogo';
import { CategoriesPanel, EnquiriesPanel, GalleryPanel, MediaLibraryPanel, OffersPanel, ReviewsPanel, ServicesPanel } from './AdminCatalogPanels';
import { SettingsPanels } from './AdminSettingsPanels';
import { type AdminDataPayload, AdminToast, SectionCard, type ToastState } from './AdminShared';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'website', label: 'Website Settings', icon: Globe },
  { id: 'header', label: 'Header Settings', icon: LayoutPanelTop },
  { id: 'logo', label: 'Logo Settings', icon: ShieldCheck },
  { id: 'home', label: 'Home Page Settings', icon: Layers },
  { id: 'banner', label: 'Banner Settings', icon: Sparkles },
  { id: 'categories', label: 'Service Categories', icon: FolderKanban },
  { id: 'services', label: 'Manage All Services', icon: Settings },
  { id: 'media', label: 'Service Images', icon: ImageIcon },
  { id: 'about', label: 'About Us', icon: UserCircle },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'reviews', label: 'Customer Reviews', icon: Star },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'contact', label: 'Contact Details', icon: Phone },
  { id: 'social', label: 'Social Media Links', icon: Share2 },
  { id: 'maps', label: 'Google Maps', icon: MapPin },
  { id: 'theme', label: 'Theme & Colours', icon: Palette },
  { id: 'animations', label: 'Animations', icon: Sparkles },
  { id: 'navigation', label: 'Navigation & Tabs', icon: Bell },
  { id: 'footer', label: 'Footer Settings', icon: PanelBottom },
  { id: 'account', label: 'Admin Account Settings', icon: Lock },
] as const;

type SectionId = (typeof SIDEBAR_ITEMS)[number]['id'];

export function AdminPanel() {
  // Keep auth token strictly in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{ initialized: boolean; envConfigured: boolean } | null>(null);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [data, setData] = useState<AdminDataPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const notify = useCallback((next: ToastState) => {
    setToast(next);
    if (next) {
      window.setTimeout(() => {
        setToast((cur) => (cur === next ? null : cur));
      }, 4200);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((s: { initialized: boolean; envConfigured: boolean }) => setAuthStatus(s))
      .catch(() => setAuthStatus({ initialized: true, envConfigured: false }));
  }, []);

  const loadData = useCallback(async (activeToken: string) => {
    if (!activeToken) return;
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/data', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setToken('');
        setData(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Load error');
      const payload = (await res.json()) as AdminDataPayload;
      setData(payload);
    } catch {
      notify({ type: 'error', message: 'Failed to load Admin data.' });
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch('/api/admin/data', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setToken('');
          setData(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        if (!res.ok) throw new Error('Load error');
        const payload = (await res.json()) as AdminDataPayload;
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) notify({ type: 'error', message: 'Failed to load Admin data.' });
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [token, notify]);

  async function handleSetup(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirmPass) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Setup failed.');
        return;
      }
      setAuthStatus({ initialized: true, envConfigured: false });
      setPassword('');
      setConfirmPass('');
      setToken(json.token);
      notify({ type: 'success', message: 'Admin account created. Welcome to KP Services Admin.' });
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Invalid username or password.');
        return;
      }
      setPassword('');
      setToken(json.token);
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  function handleLogout() {
    setToken('');
    setData(null);
    setPassword('');
    setActiveSection('dashboard');
  }

  // Auth Gate Screen
  if (!token) {
    const needsSetup = authStatus && !authStatus.initialized;
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#041238] via-[#061B50] to-[#0A3188] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#087BFF]/35 p-7 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <KpLogo
              logo={{ customLogoUrl: '', monogram: 'KP', showMonogramBadge: true, showTaglineInHeader: false }}
              size="lg"
              logoShine
            />
            <div>
              <h1 className="text-2xl font-extrabold text-[#061B50]">
                {needsSetup ? 'Set Up Admin Account' : 'KP Services Admin Panel'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {needsSetup
                  ? 'First-time setup: create your private administrator username and password. This form locks permanently after setup.'
                  : 'Sign in with your administrator credentials to manage the live website.'}
              </p>
            </div>
          </div>

          {authError && (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-800">
              {authError}
            </div>
          )}

          {authStatus === null ? (
            <p className="text-center text-sm text-slate-500">Checking admin status...</p>
          ) : needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Admin Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Create Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-[#061B50] hover:bg-[#087BFF] transition-colors text-white font-bold text-sm shadow-md hover:opacity-95 disabled:opacity-60"
              >
                {authSubmitting ? 'Creating Account...' : 'Create Admin Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Username</label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-[#061B50] hover:bg-[#087BFF] transition-colors text-white font-bold text-sm shadow-md hover:opacity-95 disabled:opacity-60"
              >
                {authSubmitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="text-center pt-1">
            <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-[#087BFF]">
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F4F8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#041238] text-slate-200 flex-col sticky top-0 h-screen">
        <div className="p-4 border-b border-white/10 flex items-center gap-2.5">
          <KpLogo
            logo={data?.settings.logo || { customLogoUrl: '', monogram: 'KP', showMonogramBadge: true, showTaglineInHeader: false }}
            size="sm"
            logoShine={false}
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white truncate">KP Services</p>
            <p className="text-[11px] text-[#FFC928]">Admin Panel</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors text-left ${
                  active
                    ? 'bg-[#087BFF] text-white shadow'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-red-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#041238] text-slate-200 flex flex-col h-full shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-extrabold text-white">Admin Menu</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-left ${
                      active ? 'bg-[#087BFF] text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg bg-slate-100 text-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm font-extrabold text-[#061B50] truncate">
              {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label || 'Dashboard'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500">Signed in as {data?.username || username}</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          {loadingData && !data ? (
            <p className="text-sm text-slate-500">Loading Admin Panel data...</p>
          ) : data ? (
            <>
              {activeSection === 'dashboard' && (
                <div className="space-y-6">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                    {[
                      { label: 'Total Services', value: data.stats.totalServices, color: 'text-[#061B50]' },
                      { label: 'Active Services', value: data.stats.activeServices, color: 'text-emerald-700' },
                      { label: 'Inactive Services', value: data.stats.inactiveServices, color: 'text-amber-700' },
                      { label: 'Total Enquiries', value: data.stats.totalEnquiries, color: 'text-[#087BFF]' },
                      { label: 'New Enquiries', value: data.stats.newEnquiries, color: 'text-[#E11D2A]' },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                        <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                        <p className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums ${stat.color}`}>
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Quick Links */}
                  <SectionCard title="Quick Management Links" description="Jump directly to any section of KP Services.">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {[
                        { id: 'services' as SectionId, label: 'Manage Services' },
                        { id: 'categories' as SectionId, label: 'Service Categories' },
                        { id: 'enquiries' as SectionId, label: 'View Enquiries' },
                        { id: 'banner' as SectionId, label: 'Hero Banner' },
                        { id: 'navigation' as SectionId, label: 'Tab ON / OFF' },
                        { id: 'theme' as SectionId, label: 'Theme & Colours' },
                        { id: 'gallery' as SectionId, label: 'Gallery' },
                        { id: 'reviews' as SectionId, label: 'Customer Reviews' },
                        { id: 'footer' as SectionId, label: 'Footer & Admin Link' },
                      ].map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setActiveSection(q.id)}
                          className="flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#087BFF] hover:bg-white text-xs font-bold text-slate-800 transition-colors"
                        >
                          <span className="truncate">{q.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#087BFF] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </SectionCard>

                  {/* Recent Enquiries */}
                  <SectionCard
                    title="Recent Enquiries"
                    action={
                      <button
                        type="button"
                        onClick={() => setActiveSection('enquiries')}
                        className="text-xs font-bold text-[#087BFF] hover:underline"
                      >
                        View All Enquiries →
                      </button>
                    }
                  >
                    {data.enquiries.length === 0 ? (
                      <div className="flex items-center gap-3 text-sm text-slate-500 py-4">
                        <MessageSquare className="w-5 h-5 text-slate-400" />
                        <span>No customer enquiries received yet. Enquiries from the public website will appear here in IST.</span>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {data.enquiries.slice(0, 6).map((e) => (
                          <div key={e.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <div>
                              <p className="text-sm font-bold text-slate-900">{e.fullName} · <span className="font-normal text-slate-600 tabular-nums">{e.mobile}</span></p>
                              <p className="text-xs text-slate-500">{e.serviceName} · {e.createdAtIST}</p>
                            </div>
                            <span className="text-xs font-bold text-[#E11D2A]">{e.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </SectionCard>
                </div>
              )}

              {activeSection === 'categories' && (
                <CategoriesPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}
              {activeSection === 'services' && (
                <ServicesPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}
              {activeSection === 'media' && (
                <MediaLibraryPanel token={token} onNotify={notify} />
              )}
              {activeSection === 'gallery' && (
                <GalleryPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}
              {activeSection === 'offers' && (
                <OffersPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}
              {activeSection === 'reviews' && (
                <ReviewsPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}
              {activeSection === 'enquiries' && (
                <EnquiriesPanel data={data} token={token} onRefresh={() => loadData(token)} onNotify={notify} />
              )}

              {[
                'website',
                'header',
                'logo',
                'home',
                'banner',
                'about',
                'contact',
                'social',
                'maps',
                'theme',
                'animations',
                'navigation',
                'footer',
                'account',
              ].includes(activeSection) && (
                <SettingsPanels
                  key={`${activeSection}-${data.updatedAt}`}
                  sectionKey={activeSection}
                  data={data}
                  token={token}
                  onRefresh={() => loadData(token)}
                  onNotify={notify}
                />
              )}
            </>
          ) : null}
        </main>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
