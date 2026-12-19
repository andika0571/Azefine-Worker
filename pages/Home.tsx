import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button, Card, SectionTitle } from '../components/UI';
import { 
  ArrowRight, Zap, Shield, Layers, 
  CheckCircle, XCircle, AlertTriangle, Hexagon,
  TrendingUp, Activity, LayoutTemplate,
  Clock, Users, Target, Award, BarChart3, PieChart
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminToolbar, SideEditor, EditorGroup, EditorInput, EditorTextarea, SectionWrapper, EditorSelect } from '../components/AdminUI';
import { HomepageSectionVisibility, SectionStyle } from '../types';
import { ServiceIcon } from '../src/components/ServiceIcon';

const Home: React.FC = () => {
  const { content, updateContent, services, products, posts } = useData();
  const navigate = useNavigate();
  const activeServices = [...services]
    .filter(s => s.isActive !== false)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const publishedProducts = [...products]
    .filter(p => p.status === 'published')
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const publishedPosts = [...posts]
    .filter(p => (p.status || 'published') === 'published')
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const formatRupiah = (num: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
  
  // Admin Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  // Helper parsing
  const parseList = (text: string) => text ? text.split('\n').filter(i => i.trim() !== '') : [];

  // Update Handlers
  const handleContentChange = (key: string, value: any) => {
    updateContent({ [key]: value });
  };

  const handleStyleChange = (sectionId: string, styleKey: keyof SectionStyle, value: any) => {
     const currentStyles = content.sectionStyles || {};
     const sectionStyle = currentStyles[sectionId] || { variant: 'default', align: 'center', padding: 'normal' };
     
     updateContent({
        sectionStyles: {
           ...currentStyles,
           [sectionId]: { ...sectionStyle, [styleKey]: value }
        }
     });
  };

  const openSettings = (id: string) => {
     setActiveSectionId(id);
  };

  // --- Dynamic Style Helper ---
  const getSectionClasses = (id: string) => {
     const style = content.sectionStyles?.[id] || { variant: 'default', padding: 'normal' };
     let classes = "transition-all duration-500 ";
     
     // Padding
     if (style.padding === 'compact') classes += "py-16 ";
     else if (style.padding === 'loose') classes += "py-32 ";
     else classes += "py-24 ";

     // Variant
     if (style.variant === 'dark') classes += "bg-darkbg text-white ";
     else if (style.variant === 'brand') classes += "bg-brand text-white ";
     else if (style.variant === 'alternate') classes += "bg-slate-50 dark:bg-cardbg border-y border-slate-100 dark:border-slate-800 ";
     else classes += "bg-white dark:bg-darkbg ";

     return classes;
  };

  const getAlignClass = (id: string) => {
     const align = content.sectionStyles?.[id]?.align || 'center';
     if (align === 'left') return 'text-left items-start';
     if (align === 'right') return 'text-right items-end';
     return 'text-center items-center';
  };

  // --- COMPONENT MAPPING ---
  // We define the sections as render functions to pass props easily
  const SECTION_COMPONENTS: Record<string, React.ReactNode> = {
     
     hero: (
        <div className={`relative overflow-hidden ${getSectionClasses('hero')} !pt-32 !pb-32`}>
           {/* Dynamic Background based on Style - UPDATED WITH GRADIENTS */}
           <div className="absolute inset-0 z-0 pointer-events-none">
              {content.sectionStyles?.hero?.variant === 'brand' ? (
                 <div className="absolute inset-0 bg-brand-gradient opacity-95"></div>
              ) : (
                 <>
                    <div className="absolute inset-0 bg-hero-gradient dark:bg-hero-gradient-dark"></div>
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]"></div>
                    {/* Decorative Blobs */}
                    <div className="absolute right-0 top-0 h-[500px] w-[500px] bg-brand/10 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen animate-pulse"></div>
                    <div className="absolute left-0 bottom-0 h-[400px] w-[400px] bg-accent/10 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-screen"></div>
                 </>
              )}
           </div>
           
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className={`flex flex-col lg:flex-row gap-16 ${content.sectionStyles?.hero?.align === 'center' ? 'items-center text-center' : 'items-center text-left'}`}>
                 <div className={`lg:w-1/2 ${content.sectionStyles?.hero?.align === 'center' ? 'lg:w-2/3 mx-auto' : ''}`}>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-sm font-bold text-brand dark:text-brand-light mb-6 shadow-sm animate-in fade-in slide-in-from-bottom-5 duration-700">
                        <Zap size={16} className="fill-brand/20"/>
                        {content.heroBadge || 'Solusi Teknologi Terintegrasi'}
                    </div>
                    <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1] text-slate-900 dark:text-white drop-shadow-sm">
                       {content.heroTitle}
                    </h1>
                    <p className="text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-xl mb-10 leading-relaxed mx-auto lg:mx-0 font-medium">
                       {content.heroSubtitle}
                    </p>
                    <div className={`flex flex-col sm:flex-row gap-4 ${content.sectionStyles?.hero?.align === 'center' ? 'justify-center' : ''}`}>
                       <Button onClick={() => navigate('/contact')} variant="primary" className="!px-8 !py-4 text-base shadow-glow hover:shadow-glow/80">
                          {content.heroPrimaryCta || 'Konsultasi Kebutuhan'} <ArrowRight size={18} className="ml-2"/>
                       </Button>
                       <Button onClick={() => navigate('/services')} variant="outline" className="!px-8 !py-4 text-base backdrop-blur-sm bg-white/30 dark:bg-black/10 border-slate-300 dark:border-slate-600 hover:bg-white">
                          {content.heroSecondaryCta || 'Eksplorasi Layanan'}
                       </Button>
                    </div>
                 </div>
                 
                 {/* Visual is only shown if aligned left/right to save space in center mode */}
                 {content.sectionStyles?.hero?.align !== 'center' && (
                    <div className="lg:w-1/2 relative hidden lg:block perspective-1000">
                       <div className="relative w-full h-[500px] flex items-center justify-center transform-style-3d hover:rotate-y-[-5deg] transition-transform duration-700">
                          
                          {/* 3D COMPOSITION BASE */}
                          <div className="absolute w-[450px] h-[350px] bg-white/40 dark:bg-slate-800/40 rounded-[40px] transform rotate-x-[20deg] rotate-z-[-10deg] shadow-2xl border border-white/40 backdrop-blur-md -z-10 bottom-0 left-10"></div>

                          {/* 3D BARS CONTAINER */}
                          <div className="flex items-end gap-6 z-10 transform translate-y-10">
                             
                             {/* Bar 1 */}
                             <div className="group relative w-16 h-40 bg-slate-200 dark:bg-slate-700 rounded-2xl shadow-float transition-all duration-500 hover:-translate-y-4">
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/40 rounded-2xl"></div>
                             </div>

                             {/* Bar 2 */}
                             <div className="group relative w-16 h-64 bg-teal-200 dark:bg-teal-900 rounded-2xl shadow-float transition-all duration-500 hover:-translate-y-6">
                                <div className="absolute inset-0 bg-gradient-to-tr from-teal-400/20 to-white/40 rounded-2xl"></div>
                             </div>

                             {/* Bar 3 (Main) */}
                             <div className="group relative w-20 h-80 bg-brand-gradient rounded-2xl shadow-glow transition-all duration-500 hover:-translate-y-8 hover:scale-105">
                                {/* Glow */}
                                <div className="absolute -inset-1 bg-brand blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20 rounded-2xl z-10"></div>
                                
                                {/* Icon Inside */}
                                <div className="absolute top-6 left-1/2 -translate-x-1/2 text-white z-20">
                                   <Hexagon size={32} className="animate-pulse fill-white/20"/>
                                </div>
                             </div>

                             {/* Bar 4 */}
                             <div className="group relative w-16 h-56 bg-accent rounded-2xl shadow-lg opacity-90 transition-all duration-500 hover:-translate-y-4">
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-white/40 rounded-2xl"></div>
                             </div>

                          </div>

                          {/* Floating Glass Cards */}
                          <div className="absolute top-20 right-0 animate-[bounce_5s_infinite]">
                             <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/50 dark:border-slate-600 flex items-center gap-3 w-48">
                                <div className="p-2.5 bg-green-100 text-green-600 rounded-xl">
                                   <TrendingUp size={20}/>
                                </div>
                                <div>
                                   <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{content.heroStatGrowthLabel || 'Growth'}</div>
                                   <div className="text-lg font-bold text-slate-900 dark:text-white">{content.heroStatGrowthValue || '+125%'}</div>
                                </div>
                             </div>
                          </div>

                          <div className="absolute bottom-20 -left-10 animate-[bounce_4s_infinite] delay-1000">
                             <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/50 dark:border-slate-600 flex items-center gap-3 w-48">
                                <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
                                   <Activity size={20}/>
                                </div>
                                <div>
                                   <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{content.heroStatStatusLabel || 'Status'}</div>
                                   <div className="text-sm font-bold text-slate-900 dark:text-white">{content.heroStatStatusValue || 'System Optimized'}</div>
                                </div>
                             </div>
                          </div>

                       </div>
                    </div>
                 )}
              </div>
           </div>
        </div>
     ),

     problemSolution: (
        <section className={getSectionClasses('problemSolution')}>
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className={`mb-16 ${getAlignClass('problemSolution')}`}>
                 <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Transformasi Bisnis</h2>
                 <div className="w-16 h-1.5 bg-brand-gradient rounded-full mt-4 mx-auto lg:mx-0"></div>
                 <p className="opacity-70 mt-4 text-lg">Dari kendala manual menjadi sistem otomatis.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-11 gap-8 items-center">
                 <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2 mb-6 text-red-500 font-bold uppercase tracking-wider text-sm">
                       <AlertTriangle size={18}/> Problems
                    </div>
                    {parseList(content.problemsList).map((prob, idx) => (
                       <div key={idx} className="bg-white dark:bg-cardbg p-5 border-l-4 border-red-500 shadow-sm rounded-r-xl hover:shadow-md transition-shadow">
                          <div className="flex items-start gap-4">
                             <div className="mt-1 text-red-500 bg-red-50 dark:bg-red-900/20 p-1.5 rounded-full"><XCircle size={16}/></div>
                             <p className="text-base font-medium text-slate-700 dark:text-slate-300">{prob}</p>
                          </div>
                       </div>
                    ))}
                 </div>

                 <div className="lg:col-span-1 flex justify-center py-8 lg:py-0">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                        <ArrowRight size={24} className="hidden lg:block"/>
                        <ArrowRight size={24} className="lg:hidden rotate-90"/>
                    </div>
                 </div>

                 <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2 mb-6 text-brand font-bold uppercase tracking-wider text-sm">
                       <CheckCircle size={18}/> Solutions
                    </div>
                    {parseList(content.solutionsList).map((sol, idx) => (
                       <div key={idx} className="bg-brand-gradient p-[1px] rounded-xl shadow-lg shadow-brand/10">
                           <div className="bg-white dark:bg-cardbg p-5 rounded-[11px] flex items-center gap-4 h-full">
                              <div className="p-2 bg-brand/10 text-brand rounded-lg"><Zap size={20}/></div>
                              <p className="font-bold text-base text-slate-800 dark:text-white">{sol}</p>
                           </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </section>
     ),

     capabilities: (
        <section className={getSectionClasses('capabilities')}>
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionTitle title="Lingkup Kapabilitas" subtitle="Ekosistem layanan yang saling mendukung." align={content.sectionStyles?.capabilities?.align === 'left' ? 'left' : 'center'} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {parseList(content.capabilitiesList).map((cap, idx) => (
                    <Card key={idx} className="p-8 flex items-start gap-4 group transition-all duration-300 hover:-translate-y-1">
                       <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-2xl text-slate-600 dark:text-slate-400 group-hover:bg-brand-gradient group-hover:text-white transition-all shadow-sm">
                          <Layers size={24}/>
                       </div>
                       <div>
                          <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">{cap}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Solusi terintegrasi untuk hasil maksimal.</p>
                       </div>
                    </Card>
                 ))}
                 <Link to="/services" className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-brand hover:bg-brand/5 dark:hover:bg-brand/10 transition-all group">
                    <div className="w-12 h-12 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <ArrowRight size={24}/>
                    </div>
                    <span className="font-bold text-brand">Lihat Selengkapnya</span>
                 </Link>
              </div>
           </div>
        </section>
     ),

     process: (
         <section className={getSectionClasses('process')}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
               <div className={`mb-16 ${getAlignClass('process')}`}>
                  <h2 className="text-3xl font-extrabold mb-4 text-slate-900 dark:text-white">Proses Kerja</h2>
                  <div className="w-16 h-1.5 bg-brand-gradient rounded-full mt-4 mb-6"></div>
                  <p className="opacity-70 max-w-2xl text-lg">Transparan, terstruktur, dan berorientasi hasil.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  {parseList(content.processSteps).map((step, idx) => {
                     const [title, desc] = step.split(':').map(s => s.trim());
                     return (
                        <div key={idx} className="relative group p-6 rounded-2xl hover:bg-white dark:hover:bg-cardbg hover:shadow-xl transition-all duration-300 border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                           <div className="absolute top-0 left-6 -mt-3 text-6xl font-black text-slate-100 dark:text-slate-800 -z-10 group-hover:text-brand/10 transition-colors">
                              0{idx + 1}
                           </div>
                           <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center font-bold text-xl mb-6 shadow-md border border-slate-100 dark:border-slate-700 text-brand group-hover:scale-110 transition-transform">
                              {idx + 1}
                           </div>
                           <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{title || step}</h3>
                           <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc || 'Deskripsi tahapan kerja.'}</p>
                        </div>
                     );
                  })}
               </div>
            </div>
         </section>
     ),

     services: (
        <section className={getSectionClasses('services')}>
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionTitle
                 title="Layanan Unggulan"
                 subtitle="Solusi praktis lintas bidang untuk mendukung operasional bisnis Anda."
                 align={content.sectionStyles?.services?.align === 'left' ? 'left' : 'center'}
              />
              {activeServices.length === 0 ? (
                 <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    Belum ada layanan yang aktif.
                 </div>
              ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {activeServices.slice(0, 3).map((service) => (
                       <Card
                          key={service.id}
                          className="p-8 flex flex-col h-full cursor-pointer hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
                          onClick={() => navigate('/services')}
                       >
                          {service.image && (
                             <div className="-mx-8 -mt-8 mb-6 h-40 overflow-hidden bg-slate-100 dark:bg-slate-800">
                                <img src={service.image} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                             </div>
                          )}
                          <div className="flex items-start justify-between mb-4">
                             <span className="text-xs font-bold uppercase tracking-wider text-brand bg-brand/10 px-2.5 py-1 rounded">
                                {service.category}
                             </span>
                             <ServiceIcon name={service.icon} size={20} className="text-slate-300 group-hover:text-brand transition-colors" />
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-brand transition-colors">
                             {service.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 flex-grow">
                             {service.description}
                          </p>
                          <div className="pt-4 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between text-sm">
                             <span className="font-bold text-slate-500 dark:text-slate-400">{service.priceStart || 'Custom'}</span>
                             <span className="text-brand dark:text-brand-light font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                                Detail <ArrowRight size={16} />
                             </span>
                          </div>
                       </Card>
                    ))}
                 </div>
              )}
              <div className="text-center mt-12">
                 <Button variant="outline" onClick={() => navigate('/services')}>
                    Lihat Semua Layanan <ArrowRight size={16} className="ml-2" />
                 </Button>
              </div>
           </div>
        </section>
     ),

     products: (
        <section className={getSectionClasses('products')}>
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionTitle
                 title="Produk Pilihan"
                 subtitle="Perangkat dan perlengkapan siap pakai untuk menunjang kerja tim Anda."
                 align={content.sectionStyles?.products?.align === 'left' ? 'left' : 'center'}
              />
              {publishedProducts.length === 0 ? (
                 <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    Belum ada produk yang dipublikasikan.
                 </div>
              ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {publishedProducts.slice(0, 4).map((product) => (
                       <Card
                          key={product.id}
                          className="overflow-hidden flex flex-col h-full cursor-pointer hover:-translate-y-1 transition-all duration-300 group"
                          onClick={() => navigate(`/store/${product.id}`)}
                       >
                          <div className="aspect-square bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                             <img
                                src={product.images?.[0] || 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=500&q=60'}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                             />
                             <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                {product.featured && (
                                   <span className="bg-brand text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                      Unggulan
                                   </span>
                                )}
                                {product.promoPrice && (
                                   <span className="bg-accent text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                      Promo
                                   </span>
                                )}
                             </div>
                          </div>
                          <div className="p-5 flex flex-col flex-grow">
                             <span className="text-[11px] font-bold uppercase tracking-wider text-brand dark:text-brand-light mb-1">
                                {product.category}
                             </span>
                             <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 mb-3 group-hover:text-brand transition-colors">
                                {product.name}
                             </h3>
                             <div className="mt-auto">
                                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                                   {formatRupiah(product.promoPrice || product.regularPrice)}
                                </div>
                                {product.promoPrice && (
                                   <div className="text-xs text-slate-400 line-through">
                                      {formatRupiah(product.regularPrice)}
                                   </div>
                                )}
                             </div>
                          </div>
                       </Card>
                    ))}
                 </div>
              )}
              <div className="text-center mt-12">
                 <Button variant="outline" onClick={() => navigate('/store')}>
                    Kunjungi Toko <ArrowRight size={16} className="ml-2" />
                 </Button>
              </div>
           </div>
        </section>
     ),

     blog: (
        <section className={getSectionClasses('blog')}>
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionTitle
                 title="Artikel & Insight"
                 subtitle="Tips praktis seputar teknologi, sistem, dan efisiensi operasional bisnis."
                 align={content.sectionStyles?.blog?.align === 'left' ? 'left' : 'center'}
              />
              {publishedPosts.length === 0 ? (
                 <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    Belum ada artikel yang diterbitkan.
                 </div>
              ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {publishedPosts.slice(0, 3).map((post) => (
                       <Card
                          key={post.id}
                          className="overflow-hidden flex flex-col h-full cursor-pointer hover:-translate-y-1 transition-all duration-300 group"
                          onClick={() => navigate(`/blog/${post.id}`)}
                       >
                          <div className="h-48 bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                             <img
                                src={post.imageUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80'}
                                alt={post.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                             />
                             <span className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white text-xs font-bold px-3 py-1 rounded-full">
                                {post.category}
                             </span>
                          </div>
                          <div className="p-6 flex flex-col flex-grow">
                             <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                {post.date} • {post.author}
                             </div>
                             <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-brand transition-colors">
                                {post.title}
                             </h3>
                             <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 flex-grow">
                                {post.excerpt}
                             </p>
                             <span className="text-sm font-bold text-brand dark:text-brand-light flex items-center gap-1 group-hover:gap-2 transition-all">
                                Baca Artikel <ArrowRight size={16} />
                             </span>
                          </div>
                       </Card>
                    ))}
                 </div>
              )}
              <div className="text-center mt-12">
                 <Button variant="outline" onClick={() => navigate('/blog')}>
                    Lihat Semua Artikel <ArrowRight size={16} className="ml-2" />
                 </Button>
              </div>
           </div>
        </section>
     ),

     whyUs: (
         <section className={getSectionClasses('whyUs')}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className={`max-w-3xl mx-auto mb-16 ${getAlignClass('whyUs')}`}>
                  <h2 className="text-3xl lg:text-4xl font-extrabold mb-4 text-slate-900 dark:text-white">
                     Kenapa Memilih <span className="text-brand">Azefine?</span>
                  </h2>
                  <p className="text-lg opacity-70">
                     Partner eksekusi yang menjembatani kebutuhan teknis dan operasional.
                  </p>
               </div>

               {/* Standard Grid Layout */}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {parseList(content.whyUsPoints).map((point, idx) => {
                     const [title, desc] = point.split(':').map(s => s.trim());
                     const Icons = [Shield, Clock, Target, Users, Award, Zap];
                     const Icon = Icons[idx % Icons.length];

                     return (
                        <div key={idx} className="group bg-white dark:bg-cardbg p-8 rounded-2xl border border-slate-100 dark:border-slate-800 hover:shadow-float hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center h-full relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand to-accent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                           
                           <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700/50 rounded-2xl flex items-center justify-center mb-6 text-slate-400 group-hover:text-white group-hover:bg-brand-gradient transition-all shadow-sm group-hover:shadow-glow">
                              <Icon size={32}/>
                           </div>
                           <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{title || 'Keunggulan'}</h3>
                           <p className="opacity-70 leading-relaxed text-sm text-slate-600 dark:text-slate-400">{desc || point}</p>
                        </div>
                     );
                  })}

                  <div className="group bg-brand-gradient p-8 rounded-2xl shadow-glow hover:-translate-y-2 transition-all flex flex-col items-center text-center h-full justify-center text-white">
                     <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm">
                        <Hexagon size={32} className="animate-pulse"/>
                     </div>
                     <h3 className="text-xl font-bold mb-3">Future Ready</h3>
                     <p className="opacity-90 leading-relaxed text-sm">Teknologi kami dirancang untuk scalability dan update jangka panjang.</p>
                  </div>
               </div>
            </div>
         </section>
     ),

     cta: (
         <section className={getSectionClasses('cta') + " relative overflow-hidden"}>
            {/* Background enhancement */}
            <div className="absolute inset-0 bg-brand-gradient opacity-95"></div>
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            
            <div className={`max-w-4xl mx-auto px-4 relative z-10 ${getAlignClass('cta')} text-white`}>
               <h2 className="text-3xl md:text-5xl font-extrabold mb-8 tracking-tight drop-shadow-md">{content.finalCtaTitle}</h2>
               <p className="text-xl opacity-90 mb-12 max-w-2xl font-medium leading-relaxed">{content.finalCtaSubtitle}</p>
               <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <Button variant="white" onClick={() => navigate('/contact')} className="!px-10 !py-4 text-lg shadow-xl hover:scale-105">Konsultasi Sekarang</Button>
                  <Button onClick={() => navigate('/contact')} className="bg-transparent border-2 border-white text-white hover:bg-white/10 !px-10 !py-4 text-lg">Hubungi Kami</Button>
               </div>
            </div>
         </section>
     )
  };

  return (
    <div className="overflow-x-hidden min-h-screen">
      <AdminToolbar onEdit={() => setIsEditing(!isEditing)} isEditing={isEditing} />

      {/* --- SIDE EDITOR PANEL --- */}
      <SideEditor 
         isOpen={isEditing && activeSectionId !== null} 
         onClose={() => setActiveSectionId(null)} 
         title={`Edit ${activeSectionId ? activeSectionId.charAt(0).toUpperCase() + activeSectionId.slice(1) : ''}`}
      >
         {activeSectionId === 'hero' && (
            <>
               <EditorGroup label="Layout & Style">
                  <div className="grid grid-cols-2 gap-2">
                     <EditorSelect 
                        label="Variant"
                        value={content.sectionStyles?.hero?.variant} 
                        onChange={(e) => handleStyleChange('hero', 'variant', e.target.value)}
                     >
                        <option value="default">Clean White</option>
                        <option value="alternate">Soft Gray</option>
                        <option value="dark">Dark Mode</option>
                        <option value="brand">Brand Gradient</option>
                     </EditorSelect>
                     <EditorSelect 
                        label="Align"
                        value={content.sectionStyles?.hero?.align} 
                        onChange={(e) => handleStyleChange('hero', 'align', e.target.value)}
                     >
                        <option value="left">Left (Split)</option>
                        <option value="center">Center (Focus)</option>
                     </EditorSelect>
                  </div>
               </EditorGroup>
               <EditorGroup label="Content">
                  <EditorInput value={content.heroTitle} onChange={(e) => handleContentChange('heroTitle', e.target.value)} placeholder="Headline"/>
                  <EditorTextarea value={content.heroSubtitle} onChange={(e) => handleContentChange('heroSubtitle', e.target.value)} placeholder="Subheadline"/>
               </EditorGroup>
            </>
         )}

         {activeSectionId === 'problemSolution' && (
            <>
               <EditorGroup label="Style">
                  <EditorSelect value={content.sectionStyles?.problemSolution?.variant} onChange={(e) => handleStyleChange('problemSolution', 'variant', e.target.value)}>
                     <option value="default">White</option>
                     <option value="alternate">Gray</option>
                  </EditorSelect>
               </EditorGroup>
               <EditorGroup label="List Data">
                  <EditorTextarea rows={6} value={content.problemsList} onChange={(e) => handleContentChange('problemsList', e.target.value)} placeholder="Masalah..."/>
                  <EditorTextarea rows={6} value={content.solutionsList} onChange={(e) => handleContentChange('solutionsList', e.target.value)} placeholder="Solusi..."/>
               </EditorGroup>
            </>
         )}

         {activeSectionId === 'capabilities' && (
            <EditorGroup label="Content">
               <EditorTextarea rows={8} value={content.capabilitiesList} onChange={(e) => handleContentChange('capabilitiesList', e.target.value)} />
            </EditorGroup>
         )}

         {activeSectionId === 'process' && (
            <EditorGroup label="Steps (Title:Desc)">
               <EditorTextarea rows={8} value={content.processSteps} onChange={(e) => handleContentChange('processSteps', e.target.value)} />
            </EditorGroup>
         )}

         {activeSectionId === 'whyUs' && (
            <EditorGroup label="Points">
               <EditorTextarea rows={8} value={content.whyUsPoints} onChange={(e) => handleContentChange('whyUsPoints', e.target.value)} />
            </EditorGroup>
         )}

         {activeSectionId === 'cta' && (
            <EditorGroup label="Text">
               <EditorInput value={content.finalCtaTitle} onChange={(e) => handleContentChange('finalCtaTitle', e.target.value)} />
               <EditorTextarea value={content.finalCtaSubtitle} onChange={(e) => handleContentChange('finalCtaSubtitle', e.target.value)} />
            </EditorGroup>
         )}
         
         {!['hero', 'problemSolution', 'capabilities', 'process', 'whyUs', 'cta'].includes(activeSectionId || '') && (
            <p className="text-sm text-slate-500 italic">No specific text settings for this section. Configure styles via layout controls.</p>
         )}
      </SideEditor>

      {/* --- RENDER SECTIONS DYNAMICALLY --- */}
      <div className="flex flex-col">
         {content.sectionOrder.map((sectionId) => {
            const component = SECTION_COMPONENTS[sectionId];
            if (!component) return null;

            return (
               <SectionWrapper 
                  key={sectionId} 
                  id={sectionId} 
                  isEditing={isEditing}
                  onEditSettings={() => openSettings(sectionId)}
               >
                  {component}
               </SectionWrapper>
            );
         })}
      </div>
    </div>
  );
};

export default Home;