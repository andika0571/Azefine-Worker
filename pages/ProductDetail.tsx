import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Button, Card, SectionTitle } from '../components/UI';
import { ArrowLeft, CheckCircle, ShoppingCart, ShieldCheck, Truck, Package, Lock, Upload, Minus, Plus, Loader2, Share2, Heart, Star, MapPin, MessageSquare } from 'lucide-react';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addOrder, sendOrderConfirmation, showNotification, user } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const product = products.find(p => p.id === id);
  const [activeImage, setActiveImage] = useState(product?.images[0] || '');
  const [quantity, setQuantity] = useState(1);
  
  // Checkout Form State
  const [orderForm, setOrderForm] = useState({ name: '', address: '', phone: '', email: '', notes: '' });
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product) setActiveImage(product.images[0]);
  }, [product]);

  useEffect(() => {
    if (user) {
      setOrderForm(prev => ({
        ...prev,
        name: user.name,
        email: user.email,
        phone: user.phone || ''
      }));
    }
  }, [user]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
        <h2 className="text-2xl font-bold mb-4 dark:text-white">Produk Tidak Ditemukan</h2>
        <Button onClick={() => navigate('/store')}>Kembali ke Toko</Button>
      </div>
    );
  }

  const currentPrice = product.promoPrice || product.regularPrice;
  const formatRupiah = (num: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showNotification("Silakan login untuk membeli.", "error");
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!paymentProof) {
       showNotification("Mohon upload bukti transfer.", "error");
       return;
    }

    setIsSubmitting(true);
    const total = currentPrice * quantity;
    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString().split('T')[0],
      item: `${product.name} (x${quantity})`,
      type: 'product' as const,
      status: 'pending' as const,
      amount: total,
      notes: orderForm.notes,
      customerName: orderForm.name,
      customerEmail: orderForm.email,
      customerPhone: orderForm.phone,
      paymentProof: 'https://via.placeholder.com/300x400.png?text=Bukti+Transfer' // Mock
    };

    try {
      addOrder(newOrder);
      await sendOrderConfirmation(newOrder, orderForm.email, orderForm.name);
      showNotification('Pesanan berhasil dibuat!', 'success');
      setOrderForm({ name: '', address: '', phone: '', email: '', notes: '' });
      setPaymentProof(null);
      setQuantity(1);
    } catch (error) {
       showNotification('Gagal membuat pesanan.', 'error');
    } finally {
       setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20 pt-6 font-sans">
      
      {/* Breadcrumb */}
      <div className="max-w-[1100px] mx-auto px-4 mb-6">
         <div className="flex items-center gap-2 text-sm text-brand font-bold cursor-pointer hover:underline" onClick={() => navigate('/store')}>
            <ArrowLeft size={16}/> Kembali ke Toko
         </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Gallery & Info (8/12) */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl shadow-card border border-slate-200 dark:border-slate-800 p-0 overflow-hidden">
               <div className="p-6 md:p-8">
                  {/* Gallery */}
                  <div className="flex flex-col md:flex-row gap-6 mb-8">
                     <div className="w-full md:w-[350px] flex-shrink-0">
                        <div className="aspect-square bg-white border border-slate-100 rounded-xl overflow-hidden mb-3 relative group">
                           <img src={activeImage} alt={product.name} className="w-full h-full object-contain p-2" />
                           {product.promoPrice && (
                              <div className="absolute top-2 left-2 bg-red-100 text-red-600 font-bold px-2 py-1 rounded text-xs">
                                 {Math.round(((product.regularPrice - product.promoPrice) / product.regularPrice) * 100)}%
                              </div>
                           )}
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                           {product.images.map((img, idx) => (
                              <button 
                                 key={idx} 
                                 onClick={() => setActiveImage(img)}
                                 className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 p-1 ${activeImage === img ? 'border-brand' : 'border-transparent hover:border-slate-200'}`}
                              >
                                 <img src={img} className="w-full h-full object-cover rounded"/>
                              </button>
                           ))}
                        </div>
                     </div>

                     {/* Main Info */}
                     <div className="flex-1">
                        <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white mb-2 leading-snug">{product.name}</h1>
                        
                        <div className="flex items-center gap-3 text-sm mb-4">
                           <div className="flex items-center gap-1 text-slate-800 dark:text-white font-bold">
                              <Star size={14} className="text-yellow-400 fill-yellow-400"/> 4.9
                           </div>
                           <span className="text-slate-300">•</span>
                           <span className="text-slate-500">Terjual 100+</span>
                           <span className="text-slate-300">•</span>
                           <span className="text-brand font-bold cursor-pointer">Diskusi (12)</span>
                        </div>

                        <div className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">
                           {formatRupiah(currentPrice)}
                        </div>
                        {product.promoPrice && (
                           <div className="flex items-center gap-2 mb-6">
                              <span className="bg-red-100 text-red-600 text-xs font-bold px-1.5 py-0.5 rounded">
                                 {Math.round(((product.regularPrice - product.promoPrice) / product.regularPrice) * 100)}%
                              </span>
                              <span className="text-sm text-slate-400 line-through">{formatRupiah(product.regularPrice)}</span>
                           </div>
                        )}

                        <div className="border-t border-slate-100 dark:border-slate-800 py-4 mb-4">
                           <h3 className="font-bold text-brand text-sm mb-2 uppercase tracking-wider">Detail Produk</h3>
                           <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                              {product.description}
                           </div>
                        </div>

                        {product.specifications && (
                           <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                              <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-2">Spesifikasi:</h4>
                              <div className="grid grid-cols-2 gap-y-1">
                                 {product.specifications.map((spec, i) => (
                                    <div key={i} className="text-sm">
                                       <span className="text-slate-500">{spec.label}:</span> <span className="font-medium text-slate-800 dark:text-slate-200">{spec.value}</span>
                                    </div>
                                 ))}
                              </div>
                           </div>
                        )}
                     </div>
                  </div>
                  
                  {/* Shop Info (Mock) */}
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6 flex items-center gap-4">
                     <div className="w-12 h-12 bg-brand rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                        A
                     </div>
                     <div>
                        <div className="flex items-center gap-2">
                           <h4 className="font-bold text-slate-800 dark:text-white">Azefine Official Store</h4>
                           <CheckCircle size={14} className="text-blue-500 fill-white"/>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                           <span className="w-2 h-2 bg-green-500 rounded-full"></span> Online
                           <span className="mx-1">•</span>
                           <MapPin size={12}/> Jakarta Selatan
                        </div>
                     </div>
                     <Button variant="outline" className="ml-auto !py-1.5 !px-4 text-xs font-bold border-brand text-brand">Follow</Button>
                  </div>
               </div>
            </div>

            {/* RIGHT COLUMN: Sticky Purchase Card (4/12) */}
            <div className="lg:col-span-4 relative">
               <div className="sticky top-24 bg-white dark:bg-slate-900 rounded-xl shadow-card border border-slate-200 dark:border-slate-800 p-5">
                  <h3 className="font-bold text-slate-800 dark:text-white mb-4">Atur Jumlah dan Catatan</h3>
                  
                  {product.stock > 0 ? (
                     <>
                        <div className="flex items-center gap-3 mb-4">
                           <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg p-1">
                              <button 
                                 onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                 className={`p-1 rounded ${quantity === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-brand hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                              >
                                 <Minus size={16}/>
                              </button>
                              <input 
                                 type="text" 
                                 value={quantity} 
                                 readOnly 
                                 className="w-12 text-center font-bold text-slate-800 dark:text-white bg-transparent outline-none"
                              />
                              <button 
                                 onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                 className={`p-1 rounded ${quantity >= product.stock ? 'text-slate-300 cursor-not-allowed' : 'text-brand hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                              >
                                 <Plus size={16}/>
                              </button>
                           </div>
                           <span className="text-xs text-slate-500">Stok Total: <strong>{product.stock}</strong></span>
                        </div>

                        <div className="flex justify-between items-center mb-6">
                           <span className="text-slate-500 text-sm">Subtotal</span>
                           <span className="font-bold text-lg text-slate-900 dark:text-white">{formatRupiah(currentPrice * quantity)}</span>
                        </div>

                        {/* Expandable Form Trigger */}
                        <div className="space-y-3">
                           {!user ? (
                              <Button onClick={() => navigate('/login', { state: { from: location } })} className="w-full font-bold">Login untuk Membeli</Button>
                           ) : (
                              <details className="group">
                                 <summary className="list-none">
                                    <Button className="w-full font-bold justify-center !py-3 mb-2 bg-brand hover:bg-brand-dark text-white">
                                       <ShoppingCart size={18} className="mr-2"/> Beli Langsung
                                    </Button>
                                 </summary>
                                 <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 animate-in slide-in-from-top-2">
                                    <form onSubmit={handleOrderSubmit} className="space-y-3">
                                       <div>
                                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Catatan</label>
                                          <input type="text" value={orderForm.notes} onChange={e => setOrderForm({...orderForm, notes: e.target.value})} className="w-full p-2 text-sm border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" placeholder="Warna, ukuran, dll..."/>
                                       </div>
                                       <div>
                                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Alamat</label>
                                          <textarea required rows={2} value={orderForm.address} onChange={e => setOrderForm({...orderForm, address: e.target.value})} className="w-full p-2 text-sm border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" placeholder="Alamat lengkap..."></textarea>
                                       </div>
                                       <div>
                                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">WhatsApp</label>
                                          <input required type="tel" value={orderForm.phone} onChange={e => setOrderForm({...orderForm, phone: e.target.value})} className="w-full p-2 text-sm border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700"/>
                                       </div>
                                       
                                       <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded border border-dashed border-slate-300 dark:border-slate-700 text-center">
                                          <p className="text-[10px] text-slate-500 mb-2">Transfer ke BCA: 1234567890</p>
                                          <label className="cursor-pointer inline-flex items-center gap-2 bg-white dark:bg-slate-700 border px-3 py-1.5 rounded text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50">
                                             <Upload size={12}/> {paymentProof ? 'Bukti Terlampir' : 'Upload Bukti'}
                                             <input type="file" className="hidden" accept="image/*" onChange={e => setPaymentProof(e.target.files ? e.target.files[0] : null)}/>
                                          </label>
                                       </div>

                                       <Button disabled={isSubmitting} className="w-full text-sm">
                                          {isSubmitting ? <Loader2 size={16} className="animate-spin"/> : 'Konfirmasi Pesanan'}
                                       </Button>
                                    </form>
                                 </div>
                              </details>
                           )}
                           
                           <div className="flex gap-2 justify-center mt-3">
                              <button className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand transition-colors">
                                 <MessageSquare size={14}/> Chat
                              </button>
                              <span className="text-slate-300">|</span>
                              <button className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand transition-colors">
                                 <Share2 size={14}/> Share
                              </button>
                           </div>
                        </div>
                     </>
                  ) : (
                     <div className="text-center py-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <span className="font-bold text-slate-500 text-sm">Stok Kosong</span>
                        <Button variant="outline" className="w-full mt-3 text-xs">Ingatkan Saya</Button>
                     </div>
                  )}
               </div>
            </div>

         </div>
      </div>
    </div>
  );
};

export default ProductDetail;