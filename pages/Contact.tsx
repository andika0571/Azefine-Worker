import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { SectionTitle, Button, Card } from '../components/UI';
import { Mail, MapPin, Phone, Clock, ArrowRight, MessageSquare, Briefcase, ShoppingBag, BookOpen, Send, Globe, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Contact: React.FC = () => {
  const { content, addContactMessage, showNotification } = useData();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Konsultasi Layanan',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API delay
    setTimeout(() => {
      addContactMessage({
        id: Date.now().toString(),
        ...formData,
        created_at: new Date().toISOString(),
        status: 'new'
      });

      console.log("Integrasi Monix: Sending message payload to internal CRM system...");
      
      showNotification("Pesan berhasil dikirim! Tim kami akan menghubungi Anda.", "success");
      setFormData({ name: '', email: '', phone: '', subject: 'Konsultasi Layanan', message: '' });
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen transition-colors duration-300">
      
      {/* SECTION 1: PAGE INTRO */}
      <section className="bg-slate-50 dark:bg-slate-950 py-20 border-b border-slate-200 dark:border-slate-800">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6">
               Hubungi <span className="text-brand">Azefine Worker</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
               Punya pertanyaan tentang layanan atau ingin memulai kerja sama? Kami siap mendengarkan. Gunakan form di bawah atau hubungi kami melalui jalur resmi.
            </p>
         </div>
      </section>

      {/* SECTION 2: CONTACT INFORMATION */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 flex flex-col items-center text-center hover:border-brand transition-colors h-full">
               <div className="w-12 h-12 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4"><MapPin size={24}/></div>
               <h4 className="font-bold text-slate-900 dark:text-white mb-2">Alamat Kantor</h4>
               <p className="text-sm text-slate-500 dark:text-slate-400">{content.contactInfo.address}</p>
            </Card>
            
            <Card className="p-6 flex flex-col items-center text-center hover:border-brand transition-colors h-full">
               <div className="w-12 h-12 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4"><Mail size={24}/></div>
               <h4 className="font-bold text-slate-900 dark:text-white mb-2">Email Resmi</h4>
               <p className="text-sm text-slate-500 dark:text-slate-400">{content.contactInfo.email}</p>
            </Card>

            <Card className="p-6 flex flex-col items-center text-center hover:border-brand transition-colors h-full">
               <div className="w-12 h-12 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4"><Phone size={24}/></div>
               <h4 className="font-bold text-slate-900 dark:text-white mb-2">WhatsApp / Telepon</h4>
               <p className="text-sm text-slate-500 dark:text-slate-400">{content.contactInfo.phone}</p>
            </Card>

            <Card className="p-6 flex flex-col items-center text-center hover:border-brand transition-colors h-full">
               <div className="w-12 h-12 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4"><Clock size={24}/></div>
               <h4 className="font-bold text-slate-900 dark:text-white mb-2">Jam Operasional</h4>
               <p className="text-sm text-slate-500 dark:text-slate-400">{content.contactInfo.hours}</p>
            </Card>
         </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-12">
         
         {/* SECTION 3: CONTACT FORM */}
         <div className="lg:w-2/3">
            <Card className="p-8 md:p-10 shadow-xl border-t-4 border-t-brand">
               <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <MessageSquare className="text-brand"/> Kirim Pesan
               </h3>
               <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nama Lengkap</label>
                        <input 
                           required 
                           type="text" 
                           value={formData.name}
                           onChange={e => setFormData({...formData, name: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand outline-none dark:text-white transition-all"
                           placeholder="Nama Anda"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email</label>
                        <input 
                           required 
                           type="email" 
                           value={formData.email}
                           onChange={e => setFormData({...formData, email: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand outline-none dark:text-white transition-all"
                           placeholder="email@domain.com"
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nomor HP / WhatsApp</label>
                        <input 
                           required 
                           type="tel" 
                           value={formData.phone}
                           onChange={e => setFormData({...formData, phone: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand outline-none dark:text-white transition-all"
                           placeholder="0812..."
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Tujuan Kontak</label>
                        <div className="relative">
                           <select 
                              value={formData.subject}
                              onChange={e => setFormData({...formData, subject: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand outline-none dark:text-white transition-all appearance-none"
                           >
                              <option>Konsultasi Layanan</option>
                              <option>Pertanyaan Produk</option>
                              <option>Kerja Sama / Partnership</option>
                              <option>Lainnya</option>
                           </select>
                           <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                              <ArrowRight className="rotate-90" size={16}/>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Pesan Anda</label>
                     <textarea 
                        required 
                        rows={5}
                        value={formData.message}
                        onChange={e => setFormData({...formData, message: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand outline-none dark:text-white transition-all resize-none"
                        placeholder="Ceritakan kebutuhan Anda..."
                     ></textarea>
                  </div>

                  <Button disabled={isSubmitting} className="w-full md:w-auto py-3 px-8 text-lg shadow-xl shadow-brand/20">
                     {isSubmitting ? 'Mengirim...' : <><Send size={18} className="mr-2"/> Kirim Pesan</>}
                  </Button>
               </form>
            </Card>
         </div>

         {/* RIGHT COLUMN */}
         <div className="lg:w-1/3 space-y-8">
            
            {/* SECTION 4: QUICK ACTION LINKS */}
            <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
               <h4 className="font-bold text-slate-900 dark:text-white mb-4 text-lg">Jalan Pintas</h4>
               <div className="space-y-3">
                  <button onClick={() => navigate('/services')} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand group transition-all">
                     <span className="flex items-center gap-3 font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand">
                        <Briefcase size={18}/> Lihat Layanan
                     </span>
                     <ArrowRight size={16} className="text-slate-400 group-hover:text-brand"/>
                  </button>
                  <button onClick={() => navigate('/store')} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand group transition-all">
                     <span className="flex items-center gap-3 font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand">
                        <ShoppingBag size={18}/> Kunjungi Toko
                     </span>
                     <ArrowRight size={16} className="text-slate-400 group-hover:text-brand"/>
                  </button>
                  <button onClick={() => navigate('/blog')} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand group transition-all">
                     <span className="flex items-center gap-3 font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand">
                        <BookOpen size={18}/> Baca Blog
                     </span>
                     <ArrowRight size={16} className="text-slate-400 group-hover:text-brand"/>
                  </button>
               </div>
            </div>

            {/* SECTION 5: ADDITIONAL INFO */}
            <div className="p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
               <h4 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                  <Globe size={18} className="text-brand"/> Coverage Area
               </h4>
               <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Azefine Worker melayani klien di seluruh Indonesia. Untuk layanan fisik (Instalasi Jaringan/Hardware), area jangkauan utama kami adalah <strong>Jabodetabek</strong>.
               </p>
               <div className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-lg w-fit">
                  <CheckCircle size={14}/> Remote Service Available
               </div>
            </div>

         </div>
      </div>

      {/* SECTION 6: FINAL NOTE */}
      <section className="py-12 bg-slate-50 dark:bg-slate-900 text-center border-t border-slate-200 dark:border-slate-800">
         <div className="max-w-2xl mx-auto px-4">
            <p className="text-slate-500 dark:text-slate-400 italic">
               "Kami berkomitmen untuk merespons setiap pesan secepat mungkin. Setiap kebutuhan bisnis Anda akan ditangani secara profesional dan rahasia."
            </p>
         </div>
      </section>

    </div>
  );
};

export default Contact;