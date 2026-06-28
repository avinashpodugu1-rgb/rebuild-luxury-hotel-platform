import React, { useState } from 'react';
import { HotelProvider, useHotel } from './context/HotelContext';
import { ArenaInspiredHomePage } from './pages/ArenaInspiredHomePage';
import { EnterpriseAdminPage } from './pages/EnterpriseAdminPage';
import { EnterpriseRecordDetailPage } from './pages/EnterpriseRecordDetailPage';
import { Bell, Building2, Heart, Home, LogIn, LogOut, Moon, ShieldCheck, Sparkles } from 'lucide-react';

const LandingPage: React.FC = () => {
  const { setActivePage } = useHotel();

  return (
    <section className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2200&q=85"
          alt="Sri Nirvana Plaza luxury hotel"
          className="h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/20" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 py-5 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-gradient font-serif text-xl font-bold text-slate-950 shadow-lg shadow-amber-500/20">★</div>
            <div>
              <div className="font-serif text-xl font-bold tracking-widest">SRI NIRVANA PLAZA</div>
              <div className="text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400">Luxury Hotel</div>
            </div>
          </div>
          <button
            onClick={() => setActivePage('login')}
            className="rounded-full bg-gold-gradient px-7 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-amber-500/20 transition hover:brightness-110"
          >
            Login
          </button>
        </header>

        <div className="flex flex-1 items-center px-6 lg:px-12">
          <div className="max-w-4xl space-y-8">
            <div className="text-xs font-bold uppercase tracking-[0.5em] text-amber-300">Premium Hospitality PMS</div>
            <h1 className="font-serif text-5xl font-bold leading-tight md:text-7xl">
              Experience Luxury at <span className="text-gold-gradient">SRI NIRVANA PLAZA</span>
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">
              Discover elegant rooms, world-class hospitality, fine dining, and unforgettable experiences. Book your perfect stay in just a few clicks.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setActivePage('login')}
                className="rounded-2xl bg-gold-gradient px-8 py-4 font-bold text-slate-950 shadow-2xl shadow-amber-500/20 transition hover:brightness-110"
              >
                Login to Book Your Stay
              </button>
              <button
                onClick={() => setActivePage('login')}
                className="rounded-2xl border border-white/20 bg-white/10 px-8 py-4 font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                Enterprise Admin Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const LoginPage: React.FC = () => {
  const { login, loginCustomer, loginAdmin, registerCustomer, setActivePage } = useHotel();
  const [roleTab, setRoleTab] = useState<'customer' | 'admin'>('customer');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (roleTab === 'admin') {
        loginAdmin(email, password);
        return;
      }
      if (mode === 'register') {
        if (name.trim().length < 3) throw new Error('Full name is required for registration.');
        registerCustomer({ name, email, password, phone });
      } else {
        loginCustomer(email, password);
      }
      if (!remember) localStorage.removeItem('snp_current_user');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f1e8] text-zinc-950">
      <header className="border-b border-zinc-200 bg-[#fbf8f2]/95 px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <button onClick={() => setActivePage('landing')} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-800 to-amber-500 text-white shadow-lg"><Home className="h-5 w-5" /></div>
            <div className="text-left">
              <div className="text-sm font-black tracking-[0.3em]">SRI NIRVANA</div>
              <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-700">Plaza</div>
            </div>
          </button>
          <div className="hidden rounded-full border border-zinc-200 bg-white px-6 py-3 text-xs text-zinc-600 shadow-sm md:flex gap-8">
            <span>Home</span><span>Rooms</span><span>Experiences</span><span>Gallery</span><span>Contact</span><span>About</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-full border bg-white p-3 shadow-sm"><Heart className="h-4 w-4" /></button>
            <button className="relative rounded-full border bg-white p-3 shadow-sm"><Bell className="h-4 w-4" /><span className="absolute -right-1 -top-1 rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">3</span></button>
            <button className="rounded-full border bg-white p-3 shadow-sm"><Moon className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-2xl shadow-zinc-300/40 md:my-10 md:grid-cols-[1.05fr_1fr]">
        <section className="relative min-h-[560px] overflow-hidden">
          <img src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85" alt="Sri Nirvana Plaza resort" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute bottom-8 left-8 max-w-sm text-white">
            <div className="mb-4 text-xs font-bold uppercase tracking-[0.45em] text-amber-300">Secure Access</div>
            <h2 className="font-serif text-4xl font-black leading-tight">Customer and admin login for a luxury booking platform.</h2>
            <p className="mt-5 text-sm leading-7 text-white/90">Use customer login for bookings and profile features. Use admin login for room blocking, analytics, users, and revenue operations.</p>
          </div>
        </section>

        <section className="p-8 md:p-10">
          <div className="mb-7">
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.45em] text-amber-700">Sri Nirvana Plaza</div>
            <h1 className="text-3xl font-black">Welcome back</h1>
          </div>

          <div className="mb-4 grid grid-cols-2 rounded-full bg-[#efe7da] p-1 text-xs font-bold">
            <button onClick={() => { setRoleTab('customer'); setMode('login'); setError(''); }} className={`rounded-full py-3 ${roleTab === 'customer' ? 'bg-white shadow' : 'text-zinc-600'}`}>Customer Login</button>
            <button onClick={() => { setRoleTab('admin'); setMode('login'); setError(''); }} className={`rounded-full py-3 ${roleTab === 'admin' ? 'bg-white shadow' : 'text-zinc-600'}`}>Admin Login</button>
          </div>

          {roleTab === 'customer' && (
            <div className="mb-5 grid grid-cols-2 rounded-full bg-[#efe7da] p-1 text-xs font-bold">
              <button onClick={() => { setMode('login'); setError(''); }} className={`rounded-full py-3 ${mode === 'login' ? 'bg-[#1f160f] text-white shadow' : 'text-zinc-600'}`}>Login</button>
              <button onClick={() => { setMode('register'); setError(''); }} className={`rounded-full py-3 ${mode === 'register' ? 'bg-[#1f160f] text-white shadow' : 'text-zinc-600'}`}>Register</button>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {roleTab === 'customer' && mode === 'register' && (
              <>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-sm outline-none focus:border-amber-500" />
                <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Mobile Number" className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-sm outline-none focus:border-amber-500" />
              </>
            )}

            <input value={email} onChange={e => setEmail(e.target.value)} placeholder={roleTab === 'admin' ? 'Admin Email' : 'Email Address'} className="w-full rounded-2xl border border-zinc-200 bg-blue-50 px-4 py-4 text-sm outline-none focus:border-amber-500" />
            <div className="flex items-center rounded-2xl border border-zinc-200 bg-blue-50 pr-3 focus-within:border-amber-500">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-2xl bg-transparent px-4 py-4 text-sm outline-none" />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="text-xs font-bold text-amber-700">{showPassword ? 'Hide' : 'Show'}</button>
            </div>

            {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-600">{error}</div>}

            <div className="flex items-center justify-between text-xs text-zinc-600">
              <label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember me</label>
              <button type="button" className="font-bold text-amber-700">Forgot password?</button>
            </div>

            <button type="submit" className="w-full rounded-2xl bg-rose-500 px-6 py-4 text-sm font-black uppercase tracking-[0.25em] text-white shadow-xl shadow-rose-300/50 transition hover:bg-rose-600">
              {roleTab === 'admin' ? 'Login as Admin' : mode === 'register' ? 'Register Customer' : 'Login as Customer'}
            </button>
          </form>

          {roleTab === 'customer' && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500"><span className="h-px flex-1 bg-zinc-200" />Google OAuth<span className="h-px flex-1 bg-zinc-200" /></div>
              <button onClick={login} className="flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold shadow-sm hover:bg-zinc-50">
                <span className="text-lg font-black text-blue-500">G</span> Continue with Google demo
              </button>
            </div>
          )}

          {roleTab === 'admin' && (
            <p className="mt-5 rounded-2xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
              Admin registration is disabled. Use authorized admin credentials only.
            </p>
          )}
        </section>
      </main>
    </div>
  );
};

const NavigationHeader: React.FC = () => {
  const { activePage, setActivePage, user, logout } = useHotel();

  if (activePage === 'landing' || activePage === 'login') return null;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 transition duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => setActivePage('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center text-slate-950 font-serif font-bold text-xl shadow-lg shadow-amber-500/20 group-hover:scale-105 transition">
            ★
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold tracking-wider text-lg sm:text-xl text-white group-hover:text-amber-300 transition">
              SRI NIRVANA PLAZA
            </span>
            <span className="text-[10px] tracking-widest text-amber-400 uppercase font-medium -mt-1">
              Luxury Hotel • Residences & PMS
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => user ? setActivePage('home') : setActivePage('login')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
              activePage === 'home'
                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span className="hidden sm:inline">Guest Portal</span>
          </button>

          <button
            onClick={() => user?.role === 'admin' ? setActivePage('admin') : setActivePage('login')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
              activePage === 'admin' || activePage === 'detail'
                ? 'bg-gold-gradient text-slate-950 font-semibold shadow-md shadow-amber-500/10'
                : 'card-glass text-slate-200 hover:bg-slate-900 border border-white/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Enterprise Admin</span>
          </button>

          {/* User Auth indicator */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full border border-amber-500/40 object-cover hidden sm:block"
              />
              <button
                onClick={logout}
                title="Log Out"
                className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-900 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setActivePage('login')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-amber-400 border border-amber-500/30 text-sm font-medium hover:bg-slate-800 transition flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

const MainContent: React.FC = () => {
  const { activePage, user } = useHotel();

  return (
    <main className="flex-1 bg-slate-950">
      {activePage === 'landing' && <LandingPage />}
      {activePage === 'login' && <LoginPage />}
      {activePage === 'home' && (user ? <ArenaInspiredHomePage /> : <LandingPage />)}
      {activePage === 'admin' && (user?.role === 'admin' ? <EnterpriseAdminPage /> : <LoginPage />)}
      {activePage === 'detail' && <EnterpriseRecordDetailPage />}
    </main>
  );
};

const Footer: React.FC = () => {
  const { activePage } = useHotel();
  if (activePage === 'landing' || activePage === 'login') return null;

  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-12 text-center text-xs text-slate-500 space-y-4">
      <div className="flex items-center justify-center gap-2 text-amber-400/80 font-serif">
        <Sparkles className="w-3.5 h-3.5" />
        <span>Sri Nirvana Plaza Enterprise Automation Platform • Flask & React Architecture</span>
      </div>
      <p>
        Full-Stack Enterprise PMS • Automated 18% GST Engine in INR • Omnichannel Notification Scheduler • Procfile & Vercel Ready
      </p>
      <p className="text-[11px] text-slate-600">
        © 2026 Sri Nirvana Plaza Hospitality Group. All rights reserved.
      </p>
    </footer>
  );
};

export default function App() {
  return (
    <HotelProvider>
      <div className="min-h-screen flex flex-col bg-slate-950 selection:bg-amber-500 selection:text-slate-950">
        <NavigationHeader />
        <MainContent />
        <Footer />
      </div>
    </HotelProvider>
  );
}
