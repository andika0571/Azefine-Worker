import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, ShoppingBag, Briefcase, BookOpen, Home, Settings, User, Moon, Sun, Hexagon, AlertCircle, CheckCircle, Info, LogOut, LogIn } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Button } from './UI';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme, user, logout, content } = useData();
  const brandName = content.brandName || 'Azefine';
  const brandTagline = content.brandTagline || 'Worker';

  // Handle Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'Tentang', path: '/about', icon: <ShieldCheck size={18} /> },
    { name: 'Layanan', path: '/services', icon: <Briefcase size={18} /> },
    { name: 'Toko', path: '/store', icon: <ShoppingBag size={18} /> },
    { name: 'Blog', path: '/blog', icon: <BookOpen size={18} /> },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  // CUSTOM LOGO PLACEHOLDER
  const AzefineLogo = () => (
    <div className="flex items-center gap-2.5 group cursor-pointer">
      <div className="w-10 h-10 bg-brand-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand/20 transition-transform duration-300 group-hover:rotate-6">
        <Hexagon strokeWidth={2.5} size={22} className="fill-white/10" />
      </div>
      <div className="flex flex-col justify-center">
        <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white leading-none">
          {brandName}
        </span>
        <span className="font-bold text-[10px] uppercase tracking-[0.2em] text-accent leading-none mt-1">
          {brandTagline}
        </span>
      </div>
    </div>
  );

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${
      scrolled 
        ? 'bg-white/80 dark:bg-darkbg/80 backdrop-blur-md border-slate-200/50 dark:border-slate-800/50 shadow-sm py-2' 
        : 'bg-transparent border-transparent py-4'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <AzefineLogo />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-all duration-200 relative group py-2 ${
                  isActive(link.path) 
                    ? 'text-brand dark:text-brand-light' 
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {link.name}
                {/* Hover Underline Animation */}
                <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand rounded-full transform transition-transform duration-300 origin-left ${isActive(link.path) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-4">
             {/* Theme Toggle */}
            <button onClick={toggleTheme} className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-accent transition-colors">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>

            {user ? (
               <div className="flex items-center gap-3">
                  <Link to="/user-dashboard" className="text-sm font-bold text-slate-700 dark:text-white hover:text-brand flex items-center gap-2 group">
                     <div className="w-9 h-9 rounded-full bg-brand-gradient text-white flex items-center justify-center text-xs ring-2 ring-transparent group-hover:ring-brand/30 transition-all">
                        {user.name.charAt(0)}
                     </div>
                     <span className="hidden xl:inline">{user.name}</span>
                  </Link>
               </div>
            ) : (
               <div className="flex items-center gap-3">
                  <Link to="/login">
                     <Button variant="primary" className="!py-2.5 !px-6 text-sm !rounded-full shadow-brand/20">Masuk</Button>
                  </Link>
               </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-3">
             <button onClick={toggleTheme} className="p-2 text-slate-500">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-800 dark:text-white focus:outline-none p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white dark:bg-darkbg border-t border-slate-100 dark:border-slate-800 shadow-xl p-4 animate-in slide-in-from-top-5">
            <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                  isActive(link.path)
                    ? 'bg-brand/10 text-brand'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center space-x-3">
                  {link.icon}
                  <span>{link.name}</span>
                </div>
              </Link>
            ))}
            <div className="border-t border-slate-100 dark:border-slate-800 mt-4 pt-4 flex flex-col gap-3">
               {user ? (
                  <>
                     <div className="px-4 py-2 flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-2">
                        <div className="w-10 h-10 rounded-full bg-brand-gradient text-white flex items-center justify-center text-sm font-bold">
                           {user.name.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                           <span className="font-bold text-slate-900 dark:text-white">{user.name}</span>
                           <span className="text-xs text-slate-500">{user.email}</span>
                        </div>
                     </div>
                     <Link to="/user-dashboard" onClick={() => setIsOpen(false)}>
                        <Button variant="primary" className="w-full">Dashboard Member</Button>
                     </Link>
                     {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setIsOpen(false)}>
                           <Button variant="outline" className="w-full">Admin Panel</Button>
                        </Link>
                     )}
                     <button onClick={handleLogout} className="w-full py-3 text-red-500 font-bold flex items-center justify-center gap-2 border border-red-100 dark:border-red-900/30 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
                        <LogOut size={18}/> Logout
                     </button>
                  </>
               ) : (
                  <>
                     <Link to="/login" onClick={() => setIsOpen(false)}>
                        <Button variant="primary" className="w-full">Masuk Akun</Button>
                     </Link>
                     <p className="text-center text-xs text-slate-400">Belum punya akun? Daftar gratis sekarang.</p>
                  </>
               )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

// Footer (Dark Theme)
export const Footer = () => {
  const { content } = useData();
  const brandName = content.brandName || 'Azefine';
  const brandTagline = content.brandTagline || 'Worker';
  const footerText =
    content.footerText ||
    'Partner IT dan operasional terpercaya. Solusi teknologi modern untuk bisnis yang ingin berkembang cepat dan efisien.';
  const footerCopyright = content.footerCopyright || `${brandName} ${brandTagline}. All rights reserved.`;

  return (
  <footer className="bg-darkbg text-slate-400 py-16 border-t border-slate-800 relative overflow-hidden">
    {/* Decorative Top Line */}
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand to-accent opacity-50"></div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
      <div className="col-span-1 md:col-span-2 space-y-6">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-brand-gradient rounded-lg flex items-center justify-center text-white font-bold shadow-glow"><Hexagon size={18} className="fill-white/20"/></div>
           <h3 className="text-white text-xl font-extrabold tracking-tight">
            {brandName} <span className="text-accent">{brandTagline}</span>
          </h3>
        </div>
        <p className="text-sm leading-relaxed max-w-sm text-slate-400 font-medium">
          {footerText}
        </p>
        <div className="text-xs text-slate-500 space-y-1">
          {content.contactInfo?.email && <div>{content.contactInfo.email}</div>}
          {content.contactInfo?.phone && <div>{content.contactInfo.phone}</div>}
        </div>
        <div className="flex space-x-4 pt-2">
          {['Twitter', 'Instagram', 'LinkedIn', 'Facebook'].map(social => (
            <a key={social} href="#" className="w-10 h-10 bg-slate-800/50 rounded-full flex items-center justify-center hover:bg-brand hover:text-white text-slate-500 transition-all duration-300 border border-slate-700 hover:border-brand">
              <div className="w-4 h-4 bg-current rounded-sm"></div>
            </a>
          ))}
        </div>
      </div>
      
      <div>
        <h4 className="text-white font-bold text-sm tracking-wide mb-6 uppercase">Produk</h4>
        <ul className="space-y-4 text-sm font-medium">
          <li><Link to="/services" className="hover:text-accent transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand"></span>Development</Link></li>
          <li><Link to="/services" className="hover:text-accent transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand"></span>Automation</Link></li>
          <li><Link to="/services" className="hover:text-accent transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand"></span>Infrastructure</Link></li>
          <li><Link to="/store" className="hover:text-accent transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand"></span>Hardware Store</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold text-sm tracking-wide mb-6 uppercase">Perusahaan</h4>
        <ul className="space-y-4 text-sm font-medium">
          <li><Link to="/about" className="hover:text-accent transition-colors">Tentang Kami</Link></li>
          <li><Link to="/blog" className="hover:text-accent transition-colors">Blog & Insight</Link></li>
          <li><Link to="/contact" className="hover:text-accent transition-colors">Kontak</Link></li>
          <li><Link to="/contact" className="hover:text-accent transition-colors">Karir</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-slate-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center px-4 max-w-7xl mx-auto relative z-10">
      <div className="text-xs font-medium mb-4 md:mb-0 text-slate-500">
        &copy; {new Date().getFullYear()} {footerCopyright}
      </div>
      <Link to="/login">
         <Button variant="secondary" className="!py-1.5 !px-4 text-xs !rounded-full bg-slate-800 border border-slate-700 hover:border-brand">Area Member</Button>
      </Link>
    </div>
  </footer>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { notifications, removeNotification } = useData();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-darkbg transition-colors duration-300 font-sans relative">
      <Navbar />
      
      {/* Notifications Toast Container */}
      <div className="fixed bottom-24 md:bottom-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
        {notifications.map((note) => (
          <div 
            key={note.id} 
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border animate-in slide-in-from-right-10 fade-in duration-300 max-w-sm backdrop-blur-md ${
              note.type === 'success' ? 'bg-white/90 dark:bg-slate-800/90 border-green-500 text-slate-800 dark:text-white' :
              note.type === 'error' ? 'bg-white/90 dark:bg-slate-800/90 border-red-500 text-slate-800 dark:text-white' :
              'bg-white/90 dark:bg-slate-800/90 border-brand text-slate-800 dark:text-white'
            }`}
          >
            <div className={`${
              note.type === 'success' ? 'text-green-500' :
              note.type === 'error' ? 'text-red-500' :
              'text-brand'
            }`}>
              {note.type === 'success' && <CheckCircle size={20}/>}
              {note.type === 'error' && <AlertCircle size={20}/>}
              {note.type === 'info' && <Info size={20}/>}
            </div>
            <div className="text-sm font-medium">{note.message}</div>
            <button onClick={() => removeNotification(note.id)} className="ml-auto text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X size={16}/>
            </button>
          </div>
        ))}
      </div>

      <main className="flex-grow pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
};