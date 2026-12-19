import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Button, Card } from '../components/UI';
import { ArrowLeft, Calendar, User, Clock, Share2, Tag, ArrowRight } from 'lucide-react';
import { MarkdownRenderer } from '../src/components/MarkdownRenderer';

const BlogPostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { posts, user } = useData();
  const navigate = useNavigate();

  const post = posts.find((p) => p.id === id);
  const isDraft = post ? (post.status || 'published') === 'draft' : false;

  if (!post || (isDraft && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Artikel Tidak Ditemukan</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8">Maaf, artikel yang Anda cari tidak tersedia atau telah dihapus.</p>
        <Button onClick={() => navigate('/blog')}>Kembali ke Blog</Button>
      </div>
    );
  }

  // Filter related published posts based on category
  const relatedPosts = posts
    .filter(p => p.category === post.category && p.id !== post.id && (p.status || 'published') === 'published')
    .slice(0, 3);

  // Safe fallback image (avoids NaN from parseInt on IDs like 'b1')
  const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1504384308090-c54be3852633?auto=format&fit=crop&w=1200&q=80',
  ];
  const idSeed = Array.from(post.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const imageUrl = post.imageUrl || FALLBACK_IMAGES[idSeed % FALLBACK_IMAGES.length];

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen transition-colors duration-300">
      {/* Progress Bar (Mock) */}
      <div className="fixed top-0 left-0 w-full h-1 bg-slate-100 z-50">
        <div className="h-full bg-brand w-1/3"></div>
      </div>

      {/* Hero Image / Header */}
      <div className="relative h-[400px] md:h-[500px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/60 z-10"></div>
        <img 
          src={imageUrl} 
          alt={post.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex flex-col justify-end pb-12 md:pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
             <Link to="/blog" className="inline-flex items-center text-white/80 hover:text-white mb-6 text-sm font-bold tracking-wide uppercase transition-colors">
                <ArrowLeft size={16} className="mr-2"/> Kembali ke Blog
             </Link>
             <div className="flex items-center gap-2 mb-4">
                <span className="bg-brand text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{post.category}</span>
             </div>
             <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight max-w-4xl">{post.title}</h1>
             
             <div className="flex flex-wrap items-center gap-6 text-slate-200 text-sm font-medium">
                <div className="flex items-center gap-2">
                   <div className="w-8 h-8 rounded-full bg-white text-brand flex items-center justify-center font-bold uppercase">
                      {post.author.charAt(0)}
                   </div>
                   <span>{post.author}</span>
                </div>
                <div className="flex items-center gap-2">
                   <Calendar size={16} /> {post.date}
                </div>
                <div className="flex items-center gap-2">
                   <Clock size={16} /> 5 min read
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-10 relative z-30">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
           
           {/* Main Content */}
           <div className="lg:w-[70%]">
              <Card className="p-8 md:p-12 shadow-2xl">
                 {isDraft && (
                    <div className="mb-6 px-4 py-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-xs font-bold">
                       Pratinjau Draft — artikel ini hanya terlihat oleh Admin.
                    </div>
                 )}
                 <p className="text-xl md:text-2xl font-serif text-slate-600 dark:text-slate-300 leading-relaxed mb-10 border-l-4 border-brand pl-6 italic">
                    {post.excerpt}
                 </p>
                 
                 <MarkdownRenderer
                    content={post.content}
                    fallbackAlt={post.title}
                    className="prose prose-lg md:prose-xl dark:prose-invert prose-headings:font-bold prose-headings:text-slate-900 dark:prose-headings:text-white prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-a:text-brand prose-img:rounded-xl max-w-none"
                 />

                 <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                       <span className="text-sm font-bold text-slate-500 mr-2 self-center">Tags:</span>
                       {post.tags && post.tags.map(tag => (
                          <span key={tag} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full text-xs font-medium">#{tag}</span>
                       ))}
                       {!post.tags && <span className="text-slate-400 text-xs italic">No tags</span>}
                    </div>
                    <div className="flex gap-2">
                       <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-brand transition-colors" title="Share">
                          <Share2 size={20}/>
                       </button>
                    </div>
                 </div>
              </Card>
           </div>

           {/* Sidebar */}
           <div className="lg:w-[30%] space-y-8">
              <div className="sticky top-24">
                 {/* Author Card */}
                 <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-8">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-4 uppercase text-xs tracking-wider">Penulis</h3>
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xl shadow-lg">
                          {post.author.charAt(0)}
                       </div>
                       <div>
                          <div className="font-bold text-slate-900 dark:text-white">{post.author}</div>
                          <div className="text-xs text-slate-500">Tech Lead & Writer</div>
                       </div>
                    </div>
                 </div>

                 {/* Related Posts */}
                 {relatedPosts.length > 0 && (
                   <div className="mb-8">
                      <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                          <Tag size={18} className="text-brand"/> Artikel Terkait
                      </h3>
                      <div className="space-y-4">
                        {relatedPosts.map(rp => (
                          <Link key={rp.id} to={`/blog/${rp.id}`} className="block group">
                            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand/50 transition-all">
                              <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-brand line-clamp-2 mb-1">{rp.title}</h4>
                              <p className="text-xs text-slate-500">{rp.date}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                   </div>
                 )}

                 {/* CTA */}
                 <div className="bg-gradient-to-br from-brand/10 to-transparent rounded-2xl p-6 border border-brand/20">
                    <h4 className="font-bold text-brand-dark dark:text-brand-light mb-2 text-lg">Butuh Solusi Serupa?</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                       Jika artikel ini relevan dengan masalah bisnis Anda, konsultasikan kebutuhan teknologi Anda bersama tim ahli kami.
                    </p>
                    <Button onClick={() => navigate('/contact')} className="w-full text-sm font-bold shadow-lg shadow-brand/20">Hubungi Kami</Button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default BlogPostDetail;