import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppData } from '../context/DataContext';
import { Button, Card } from '../components/UI';
import { Hexagon, Lock, Mail, User as UserIcon, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

interface LocationState {
  from?: { pathname?: string };
}

const Login: React.FC = () => {
  const { login, register, user, showNotification } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isRegister = mode === 'register';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/user-dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrorMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isRegister) {
      if (!name.trim()) {
        setErrorMsg('Nama lengkap wajib diisi.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi password tidak cocok.');
        return;
      }

      setIsLoading(true);
      const result = await register(name, email, password);
      setIsLoading(false);

      if (result.user) {
        const from = state.from?.pathname || '/user-dashboard';
        navigate(from === '/admin' ? '/user-dashboard' : from, { replace: true });
      } else if (result.error) {
        setErrorMsg(result.error);
      }
      return;
    }

    setIsLoading(true);
    const loggedInUser = await login(email, password);
    setIsLoading(false);

    if (loggedInUser) {
      if (loggedInUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        const from = state.from?.pathname || '/user-dashboard';
        navigate(from === '/admin' ? '/user-dashboard' : from, { replace: true });
      }
    } else {
      setErrorMsg('Email atau password tidak sesuai, atau akun sedang dinonaktifkan.');
    }
  };

  if (user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-brand/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} /> Kembali ke Home
        </button>

        <Card hoverEffect={false} className="p-8 md:p-10 shadow-2xl border-slate-200 dark:border-slate-800">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-brand rounded-2xl text-white shadow-lg shadow-brand/30 mb-4">
              <Hexagon size={32} strokeWidth={2.5} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isRegister ? 'Daftar Akun Baru' : 'Selamat Datang Kembali'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
              {isRegister
                ? 'Lengkapi data diri Anda untuk membuat akun member'
                : 'Masuk untuk mengelola pesanan dan layanan Anda'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 text-sm font-bold rounded-lg transition-all ${
                !isRegister
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 text-sm font-bold rounded-lg transition-all ${
                isRegister
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs font-medium"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <UserIcon
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none dark:text-white transition-all"
                    placeholder="Nama lengkap Anda"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none dark:text-white transition-all"
                  placeholder="nama@email.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() =>
                      showNotification(
                        'Untuk reset password di mode lokal, silakan hubungi Admin.',
                        'info'
                      )
                    }
                    className="text-xs text-brand font-bold hover:underline"
                  >
                    Lupa password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none dark:text-white transition-all"
                  placeholder={isRegister ? 'Minimal 6 karakter' : '••••••••'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none dark:text-white transition-all"
                    placeholder="Ulangi password"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            <Button disabled={isLoading} type="submit" className="w-full py-3 text-base shadow-xl shadow-brand/20 mt-2">
              {isLoading ? (
                <Loader2 className="animate-spin mx-auto" size={22} />
              ) : isRegister ? (
                'Daftar Akun'
              ) : (
                'Masuk Sekarang'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
              <button
                type="button"
                onClick={() => switchMode(isRegister ? 'login' : 'register')}
                className="text-brand font-bold hover:underline"
              >
                {isRegister ? 'Login disini' : 'Daftar gratis'}
              </button>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;