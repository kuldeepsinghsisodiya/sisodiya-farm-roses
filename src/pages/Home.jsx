import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Droplets, 
  ShieldCheck, 
  Flower2, 
  Truck, 
  Sun, 
  CheckCircle2, 
  Star, 
  Heart,
  MessageCircle
} from 'lucide-react';
import { fetchProducts } from '../services/api';
import { farmInfo } from '../data/farmData';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';
import { useCart } from '../context/CartContext';
import { Badge } from '../components/common/Badge';
import { FloralDivider } from '../components/common/FloralDivider';

export const Home = () => {
  const { addToCart } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroImageSrc, setHeroImageSrc] = useState('/images/hero-roses.jpg');
  const fallbackHeroUrl = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=2600&q=90';

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        if (data && data.length > 0) {
          const mapped = data.map((item) => ({
            ...item,
            id: item._id || item.id,
            images: item.image ? [item.image] : (item.images || []),
            stems: item.stemsCount || item.stems || 20,
            stemLengthDefault: (item.stemLengths && item.stemLengths[0]) || '60cm Royal',
          }));
          setFeaturedProducts(mapped.slice(0, 4));
        } else {
          setFeaturedProducts([]);
        }
      })
      .catch(() => setFeaturedProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-[#0F1C16]">
        {/* Invisible image element to handle graceful fallback if local file fails */}
        <img 
          src="/images/hero-roses.jpg" 
          alt="Preload hero" 
          className="hidden" 
          onError={() => setHeroImageSrc(fallbackHeroUrl)}
        />

        {/* High-Resolution Full-Bleed Background Image */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
          style={{
            backgroundImage: `url('${heroImageSrc}'), url('${fallbackHeroUrl}')`,
          }}
        >
          {/* Multi-layered luxury dark-emerald and deep-burgundy gradient overlays */}
          {/* Layer 1: Directional Luxury Tint (rgba(15, 28, 22, 0.78) to rgba(60, 12, 24, 0.65)) */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(15, 28, 22, 0.82) 0%, rgba(20, 40, 29, 0.78) 45%, rgba(60, 12, 24, 0.68) 100%)'
            }}
          />

          {/* Layer 2: Radial Vignette centering warmth on headline */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 50% 36%, rgba(139, 30, 63, 0.28) 0%, rgba(15, 28, 22, 0.65) 55%, rgba(10, 20, 15, 0.92) 100%)'
            }}
          />

          {/* Layer 3: Top & Bottom atmospheric shading */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(10, 20, 15, 0.55) 0%, transparent 25%, transparent 75%, rgba(15, 28, 22, 0.95) 100%)'
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-white space-y-6">
          
          {/* Farm Origin Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-[#14281D]/85 border border-amber-400/35 backdrop-blur-md text-[#eed37c] text-xs font-semibold tracking-wider uppercase animate-fade-in shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Family-Owned Farm in {farmConfig.city}, {farmConfig.state} • Daily Yield {farmConfig.dailyCapacity}</span>
          </div>

          {/* Ornamental Divider Above Headline */}
          <FloralDivider className="opacity-90 max-w-md mx-auto" variant="gold" />

          {/* Main Title & Tagline */}
          <div className="space-y-3">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#FAF7F2] drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
              {farmConfig.farmName}
            </h1>
            <p className="font-serif italic text-2xl sm:text-3xl lg:text-4xl text-[#F3E5AB] tracking-wide drop-shadow-[0_2px_12px_rgba(212,175,55,0.45)]">
              {farmConfig.tagline}
            </p>
          </div>

          {/* Ornamental Divider Below Headline */}
          <FloralDivider className="opacity-90 max-w-md mx-auto" variant="gold" />

          {/* Value proposition paragraph */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#d8e8df] font-light leading-relaxed drop-shadow-sm">
            Cultivated under Dungarpur’s generous sunshine and cool desert night breezes. Handpicked at 5:00 AM dawn, hydrated in mineral water, and delivered directly to your doorstep with living freshness and zero mandi delays.
          </p>

          {/* Action CTAs with subtle hover lift and glow */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
            <Link
              to="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-[#FAF7F2] font-semibold text-sm tracking-wider uppercase border border-rose-400/40 hover:border-amber-300/70 luxury-btn-crimson"
            >
              <span>Shop Fresh Roses</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/wholesale"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-[#F5E6BE] font-semibold text-sm tracking-wider uppercase border border-amber-400/50 hover:border-amber-300 luxury-btn-wholesale"
            >
              <Flower2 className="w-4 h-4 text-[#eed37c]" />
              <span>Wholesale Orders (200+)</span>
            </Link>
          </div>

          {/* Key Stat Badges - Subtle Floating Glassmorphism Bar */}
          <div className="pt-8 max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-[#0F1C16]/85 via-[#14281D]/80 to-[#3C0C18]/85 backdrop-blur-md rounded-2xl p-3.5 sm:p-5 border border-amber-400/20 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left">
                
                <div className="glass-metric-card p-3 sm:p-4 rounded-xl">
                  <div className="flex items-center gap-1.5 text-[#eed37c] text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Harvest Time</span>
                  </div>
                  <span className="font-serif text-base sm:text-lg font-bold text-white block mt-1">5:00 AM Dawn</span>
                  <span className="text-[10px] text-[#9bc2b0] block">Peak Hydration</span>
                </div>

                <div className="glass-metric-card p-3 sm:p-4 rounded-xl">
                  <div className="flex items-center gap-1.5 text-[#eed37c] text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest">
                    <Flower2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Daily Capacity</span>
                  </div>
                  <span className="font-serif text-base sm:text-lg font-bold text-white block mt-1">500–1000 Stems</span>
                  <span className="text-[10px] text-[#9bc2b0] block">Boutique Harvest</span>
                </div>

                <div className="glass-metric-card p-3 sm:p-4 rounded-xl">
                  <div className="flex items-center gap-1.5 text-[#eed37c] text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest">
                    <Droplets className="w-3.5 h-3.5 text-amber-400" />
                    <span>Living Vase Life</span>
                  </div>
                  <span className="font-serif text-base sm:text-lg font-bold text-white block mt-1">7 to 10 Days</span>
                  <span className="text-[10px] text-[#9bc2b0] block">Mineral Deep-Soak</span>
                </div>

                <div className="glass-metric-card p-3 sm:p-4 rounded-xl">
                  <div className="flex items-center gap-1.5 text-[#eed37c] text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Middlemen</span>
                  </div>
                  <span className="font-serif text-base sm:text-lg font-bold text-emerald-400 block mt-1">Zero (Direct)</span>
                  <span className="text-[10px] text-emerald-300/80 block">Zero Mandi Delays</span>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* Bottom subtle wave separator into warm cream #FAF7F2 */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#FAF7F2] to-transparent pointer-events-none" />
      </section>

      {/* 2. VALUE PILLARS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-[#FAF7F2] p-6 sm:p-8 rounded-2xl shadow-xl border border-[#c59231]/30">
          
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#8B1E3F]/10 text-[#8B1E3F] flex items-center justify-center shrink-0">
              <Sun className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#14281D] text-base">Dawn Plucked</h3>
              <p className="text-xs text-[#7f634b] mt-1 leading-relaxed">
                Plucked at 5:00 AM before sunlight causes moisture loss, sealing hydration inside stem veins.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#14281D]/10 text-[#14281D] flex items-center justify-center shrink-0">
              <Flower2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#14281D] text-base">500–1,000 Daily Stems</h3>
              <p className="text-xs text-[#7f634b] mt-1 leading-relaxed">
                Strict boutique volume ensuring each stem is manually graded for petal count and symmetry.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#c59231]/15 text-[#8a5922] flex items-center justify-center shrink-0">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#14281D] text-base">{farmConfig.city} Terroir</h3>
              <p className="text-xs text-[#7f634b] mt-1 leading-relaxed">
                High diurnal temperature shifts intensify natural anthocyanin for richer velvet crimson reds.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#8B1E3F]/10 text-[#8B1E3F] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#14281D] text-base">48 Hours Fresher</h3>
              <p className="text-xs text-[#7f634b] mt-1 leading-relaxed">
                Shipped directly from our farm rows without passing through wholesale auctions or storage.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. FEATURED PRODUCTS COLLECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B1E3F] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Today’s Farm Selection</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14281D]">
              Featured Fresh Harvests
            </h2>
            <p className="text-sm text-[#7f634b] mt-1">
              Cut to order from our {farmConfig.city} rose rows every morning.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B1E3F] hover:text-[#9F1239] group self-start md:self-end"
          >
            <span>View All Arrangements</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Clean Notice when no products are in DB yet */}
        {featuredProducts.length === 0 ? (
          <div className="bg-[#FAF7F2] p-10 sm:p-14 rounded-3xl border border-[#c59231]/30 text-center space-y-4 max-w-2xl mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#14281D]/10 text-[#8B1E3F] flex items-center justify-center mx-auto">
              <Flower2 className="w-8 h-8" />
            </div>
            <Badge variant="rose">Live Harvest Notice</Badge>
            <h3 className="font-serif text-2xl font-bold text-[#14281D]">
              Fresh harvest catalog updating soon
            </h3>
            <p className="text-sm text-[#7f634b] leading-relaxed max-w-md mx-auto">
              Today's morning cut is underway at our {farmConfig.city} farm. Contact us directly on WhatsApp for live rates, stem availability, and custom bunches.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={getWhatsAppUrl(`Hello ${farmConfig.farmName}! I would like to check today's live harvest availability and rates.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition shadow-md"
              >
                Contact on WhatsApp for Live Rates
              </a>
              <Link
                to="/admin"
                className="bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition"
              >
                Add Products (Farm Owner)
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="group bg-[#FAF7F2] rounded-2xl overflow-hidden border border-[#c59231]/30 hover:border-[#c59231] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF7F2]">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant={product.category === 'luxury' ? 'gold' : 'rose'}>
                      {product.badge || 'Farm Fresh'}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-[11px] flex justify-between items-center">
                    <span>{product.stemLengthDefault}</span>
                    <span className="text-[#eed37c] font-semibold">{product.stems} Stems</span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#14281D] group-hover:text-[#8B1E3F] transition-colors leading-snug">
                      <Link to={`/product/${product.id}`}>
                        {product.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#7f634b] mt-1 line-clamp-2">
                      {product.tagline || product.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-[#c59231]/20 flex items-center justify-between">
                    <div>
                      <span className="block text-[11px] text-[#9b7b5b]">Direct Farm Rate</span>
                      <span className="font-serif text-lg font-bold text-[#8B1E3F]">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(product, 1)}
                      className="p-2.5 rounded-full bg-[#14281D] hover:bg-[#8B1E3F] text-white transition-colors duration-200"
                      title="Add to Basket"
                      aria-label={`Add ${product.name} to Basket`}
                    >
                      <Flower2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. WHY CHOOSE OUR FARM SECTION (DEEP FOREST GREEN) */}
      <section className="bg-[#14281D] text-white py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1B382D] text-[#eed37c] text-xs font-semibold uppercase tracking-wider border border-[#c59231]/40 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Sisodiya Difference</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                Why Choose Sisodiya Farm Roses?
              </h2>

              <p className="text-[#c5dcd0] text-base leading-relaxed font-light">
                Most commercial roses spend days traversing cold-storage trucks and wholesale mandis. At Sisodiya Farm, we operate our own estate in {farmConfig.city}, {farmConfig.state} with a focused production of 500 to 1,000 roses daily, ensuring unmatched freshness.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#8B1E3F] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Harvested at 5:00 AM Dawn</h4>
                    <p className="text-xs text-[#c5dcd0]">Cut when cellular turgidity is at its peak, locking in sap before daytime transpiration occurs.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#8B1E3F] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Dungarpur Microclimate</h4>
                    <p className="text-xs text-[#c5dcd0]">The wide temperature variance produces denser, thicker petals and vibrant crimson pigmentation.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#8B1E3F] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Micro-Drip Fertigation</h4>
                    <p className="text-xs text-[#c5dcd0]">Precision root hydration cuts water usage by 60%, honoring Rajasthan's precious resources.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#eed37c] hover:underline"
                >
                  <span>Read our complete farm story</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-[#c59231]/40 aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1548695607-9c73430ba065?auto=format&fit=crop&w=1200&q=80"
                  alt={`${farmConfig.farmName} in ${farmConfig.city}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1C16] via-transparent to-transparent opacity-85" />
                <div className="absolute bottom-6 left-6 right-6 p-4 bg-[#14281D]/85 backdrop-blur-md rounded-xl border border-white/10">
                  <p className="font-serif text-lg font-bold text-white">Daily Production: {farmConfig.dailyCapacity}</p>
                  <p className="text-xs text-[#c5dcd0] mt-0.5">Harvested, graded & dispatched directly from {farmConfig.city}, {farmConfig.state}.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. FARM-TO-CUSTOMER PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="cream" className="mb-2">From Soil To Vase</Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14281D]">
            The Sisodiya Farm-To-Door Process
          </h2>
          <p className="text-sm text-[#7f634b] mt-2">
            How our dawn plucking ritual ensures your roses arrive 48 hours fresher than market alternatives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {farmInfo.processSteps.map((step) => (
            <div
              key={step.step}
              className="bg-[#FAF7F2] p-6 rounded-2xl border border-[#c59231]/30 shadow-sm relative flex flex-col justify-between hover:shadow-md hover:border-[#c59231]/60 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-serif text-3xl font-extrabold text-[#c59231]">
                    {step.step}
                  </span>
                  <Badge variant="rose" className="text-[10px]">
                    {step.badge}
                  </Badge>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#14281D] mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-[#68513e] leading-relaxed">
                  {step.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#c59231]/20 text-[11px] font-semibold text-[#8B1E3F] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Harvest step verified</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. WHOLESALE & WEDDINGS BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#8B1E3F] via-[#601224] to-[#14281D] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl border border-amber-400/40">
          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 text-[#eed37c] text-xs font-semibold tracking-wider uppercase border border-[#c59231]/30">
              Weddings • Temples • Florists • Event Decors
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Wholesale Rose Consignments (200 – 1,000+ Stems)
            </h2>
            <p className="text-sm sm:text-base text-rose-100 font-light leading-relaxed">
              Planning an event or wedding in Dungarpur, Udaipur, Jaipur, or North India? Reserve entire morning harvest lots direct from {farmConfig.farmName} at grower wholesale rates.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF7F2] text-[#8B1E3F] hover:bg-white font-bold text-xs uppercase tracking-wider transition shadow-lg hover:scale-105"
              >
                <span>View Wholesale Tiers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={getWhatsAppUrl(`Hello ${farmConfig.farmName}! I would like to inquire about wholesale roses (200+ stems) for an event.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] border border-[#c59231]/60 font-semibold text-xs uppercase tracking-wider transition hover:scale-105"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Instant WhatsApp Quote</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. VERIFIED REVIEWS COMMITMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF7F2] p-8 sm:p-12 rounded-3xl border border-[#c59231]/30 text-center space-y-3 shadow-sm max-w-3xl mx-auto">
          <Badge variant="forest">Genuine Client Feedback Policy</Badge>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14281D]">
            Authentic Customer Impressions
          </h2>
          <p className="text-xs sm:text-sm text-[#7f634b] leading-relaxed">
            As a genuine family-owned farm, we do not post fabricated reviews. Customer feedback and wedding decorator testimonials will be featured here as verified orders are delivered across Rajasthan.
          </p>
        </div>
      </section>

      {/* 8. 100% FRESHNESS GUARANTEE STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF7F2] rounded-2xl p-6 sm:p-8 border border-[#c59231]/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#14281D] text-[#eed37c] flex items-center justify-center shrink-0 border border-[#c59231]/30">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#14281D]">
                Sisodiya 100% Farm Freshness Guarantee
              </h3>
              <p className="text-xs text-[#68513e] max-w-xl mt-0.5">
                Every stem is cut within hours of transit. If any blooms are damaged in transit, we will replace your order or issue an immediate resolution.
              </p>
            </div>
          </div>

          <Link
            to="/contact"
            className="shrink-0 bg-[#8B1E3F] hover:bg-[#9F1239] text-white px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition shadow-md hover:scale-105"
          >
            Have a Question? Contact Us
          </Link>
        </div>
      </section>

    </div>
  );
};
