import React, { useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Card, Button } from '../components/UI';
import { Package, Clock, CheckCircle, XCircle, ShoppingBag, Briefcase, User, Mail, Phone, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserDashboard: React.FC = () => {
  const { orders, user, logout } = useData();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  // Filter orders for this user
  const myOrders = orders.filter(o => o.customerEmail === user.email);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed': return <span className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Selesai</span>;
      case 'processing': return <span className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><Package size={12}/> Diproses</span>;
      case 'cancelled': return <span className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><XCircle size={12}/> Batal</span>;
      case 'paid': return <span className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Dibayar</span>;
      default: return <span className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><Clock size={12}/> Menunggu</span>;
    }
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(num);
  };

  return (
    <div className="py-10 bg-slate-50 dark:bg-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Member Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Kelola profil dan pantau pesanan Anda.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
             <Button onClick={() => {logout(); navigate('/login');}} variant="outline" className="text-sm border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/30">
                <LogOut size={16} className="mr-2"/> Logout
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Sidebar / Profile Card */}
           <div className="space-y-6">
             <Card className="p-0 overflow-hidden border-0 shadow-lg">
                <div className="bg-brand h-24 relative">
                   <div className="absolute -bottom-10 left-6 w-20 h-20 rounded-full bg-white dark:bg-slate-800 p-1">
                      <div className="w-full h-full rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-2xl font-bold text-slate-500">
                         {user.name.charAt(0)}
                      </div>
                   </div>
                </div>
                <div className="pt-12 px-6 pb-6">
                   <h3 className="font-bold text-xl text-slate-900 dark:text-white">{user.name}</h3>
                   <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                         <Mail size={16} className="text-brand"/> {user.email}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                         <Phone size={16} className="text-brand"/> {user.phone || '-'}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                         <User size={16} className="text-brand"/> Member ID: {user.id}
                      </div>
                   </div>
                </div>
             </Card>

             <Card className="p-6 bg-gradient-to-br from-teal-600 to-teal-800 text-white border-0">
                <h3 className="font-bold text-lg opacity-90">Total Transaksi</h3>
                <p className="text-4xl font-bold mt-2">{myOrders.length}</p>
                <p className="text-teal-100 text-xs mt-2">Pesanan aktif dalam sistem</p>
             </Card>
           </div>

           {/* Main Content */}
           <div className="lg:col-span-2 space-y-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                 <Package className="text-brand"/> Riwayat Pesanan
              </h2>

              {myOrders.length === 0 ? (
                <Card className="p-12 text-center text-slate-500 dark:text-slate-400">
                  <p>Belum ada pesanan yang tercatat.</p>
                  <Button className="mt-4" onClick={() => navigate('/services')}>Mulai Pesan Layanan</Button>
                </Card>
              ) : (
                <div className="space-y-4">
                  {myOrders.map((order) => (
                    <Card key={order.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:border-brand/50">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">#{order.id}</span>
                          <span className="text-xs text-slate-400">• {order.date}</span>
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{order.item}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          {order.type === 'service' ? <Briefcase size={14} className="text-slate-400"/> : <ShoppingBag size={14} className="text-slate-400"/>}
                          <span className="text-sm text-slate-500 dark:text-slate-400 capitalize">{order.type}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 w-full md:w-auto pl-4 border-l border-slate-100 dark:border-slate-700 md:border-0">
                        <div className="font-bold text-brand dark:text-brand-light text-lg">{formatRupiah(order.amount)}</div>
                        {getStatusBadge(order.status)}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;