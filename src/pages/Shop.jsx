import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Search, Sparkles, ArrowUpDown, Flower2, Check, Clock, RefreshCw } from 'lucide-react';
import { products as localProducts, categories } from '../data/products';
import { fetchProducts } from '../services/api';
import { useCart } from '../context/CartContext';
import { Badge } from '../components/common/Badge';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';
import { FloralDivider } from '../components/common/FloralDivider';

export const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedStemCount, setSelectedStemCount] = useState('all');
  
  // Real products fetched from MongoDB Backend API
  const [productList, setProductList] = useState(localProducts);
  const [loading, setLoading] = useState(false);
  const [isBackendLive, setIsBackendLive] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, [selectedCategory]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts({ category: selectedCategory });
      if (data && data.length > 0) {
        // Map backend schema to UI format
        const mapped = data.map((item) => ({
          ...item,
          id: item._id || item.id,
          images: item.image ? [item.image] : (item.images || [localProducts[0].images[0]]),
          stems: item.stemsCount || item.stems || 20,
          stemLengthDefault: (item.stemLengths && item.stemLengths[0]) || item.stemLengthDefault || '60cm Royal',
        }));
        setProductList(mapped);
        setIsBackendLive(true);
      } else {
        setProductList(localProducts);
      }
    } catch (e) {
      console.warn('Using local catalog fallback');
      setProductList(localProducts);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  const filteredProducts = useMemo(() => {
    return productList
      .filter((item) => {
        const matchesCategory =
          selectedCategory === 'all' || item.category === selectedCategory;
        const matchesSearch =
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.tagline && item.tagline.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const stems = typeof item.stems === 'number' ? item.stems : (item.stemsCount || 20);
        const matchesStemCount =
          selectedStemCount === 'all' ||
          (selectedStemCount === 'under25' && stems <= 25) ||
          (selectedStemCount === '50' && stems === 50) ||
          (selectedStemCount === '100' && stems === 100) ||
          (selectedStemCount === '200plus' && (stems >= 200 || item.category === 'wholesale'));

        return matchesCategory && matchesSearch && matchesStemCount;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'stems') {
          const stemsA = typeof a.stems === 'number' ? a.stems : 0;
          const stemsB = typeof b.stems === 'number' ? b.stems : 0;
          return stemsB - stemsA;
        }
        return 0; // featured default
      });
  }, [productList, selectedCategory, searchQuery, sortBy, selectedStemCount]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-[#14281D] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl border border-[#c59231]/40">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="gold">Rajasthan Estate Harvest</Badge>
            {isBackendLive && (
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-700/50">
                ● Live Farm DB Connected
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#FAF7F2]">
            Shop Fresh Farm Roses
          </h1>
          <p className="text-sm sm:text-base text-[#c5dcd0] font-light">
            Every rose in this catalog is grown on our family estate in Rajasthan and cut at 5:00 AM on the day of dispatch. Hand-tied bunches, grand anniversary arrangements, sacred puja petals, and wholesale event crates.
          </p>
          <div className="pt-2 flex items-center gap-6 text-xs text-[#eed37c]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> 5 AM Daily Cut
            </span>
            <span>•</span>
            <span>Zero Cold-Storage Delays</span>
            <span>•</span>
            <span>7–10 Days Vase Life</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#c59231]/30 shadow-sm space-y-4">
        
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#c59231]/20 pb-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#8B1E3F] text-white shadow-md'
                  : 'bg-white text-[#14281D] hover:bg-[#f4eee1] border border-[#c59231]/20'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search, Stem Count & Sort Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-center">
          
          {/* Search bar */}
          <div className="relative sm:col-span-1 lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search red roses, bouquets, crates..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
            />
          </div>

          {/* Stem Count Filter */}
          <div>
            <select
              value={selectedStemCount}
              onChange={(e) => setSelectedStemCount(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-white border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F] text-[#14281D]"
            >
              <option value="all">All Stem Counts</option>
              <option value="under25">12 – 25 Stems (Retail)</option>
              <option value="50">50 Stems (Signature)</option>
              <option value="100">100 Stems (Grand)</option>
              <option value="200plus">200+ Stems (Wholesale)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-white border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F] text-[#14281D]"
            >
              <option value="featured">Sort: Farm Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="stems">Stem Count: Highest First</option>
            </select>
          </div>

        </div>
      </div>

      {/* Results Count & Refresh */}
      <div className="flex items-center justify-between text-xs text-[#7f634b] px-1">
        <p>Showing <strong className="text-[#14281D] font-semibold">{filteredProducts.length}</strong> fresh harvest offerings</p>
        <div className="flex items-center gap-3">
          <button
            onClick={loadProducts}
            disabled={loading}
            className="flex items-center gap-1 text-[#8B1E3F] hover:underline font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Live Farm Stock</span>
          </button>
          {(searchQuery || selectedCategory !== 'all' || selectedStemCount !== 'all') && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setSelectedStemCount('all');
              }}
              className="text-[#8B1E3F] hover:underline font-semibold"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid or Clean Empty Catalog Notice */}
      {productList.length === 0 ? (
        <div className="bg-[#FAF7F2] p-12 sm:p-16 rounded-3xl border border-[#c59231]/30 text-center space-y-4 max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#14281D]/10 text-[#8B1E3F] flex items-center justify-center mx-auto">
            <Flower2 className="w-8 h-8" />
          </div>
          <Badge variant="rose">Dawn Harvest In Progress</Badge>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#14281D]">
            Fresh harvest catalog updating soon
          </h3>
          <p className="text-sm text-[#7f634b] leading-relaxed max-w-md mx-auto">
            We are preparing today's morning harvest of 500–1,000 fresh red roses in {farmConfig.city}, {farmConfig.state}. Contact us directly on WhatsApp for today's live rates and custom bunch allocations.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={getWhatsAppUrl(`Hello ${farmConfig.farmName}! Could you share today's live harvest availability and rates?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition shadow-md hover:scale-105"
            >
              Contact on WhatsApp for Live Rates
            </a>
            <Link
              to="/admin"
              className="bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition hover:scale-105 border border-[#c59231]/40"
            >
              Add Products (Farm Owner)
            </Link>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-[#FAF7F2] p-16 rounded-2xl border border-[#c59231]/30 text-center space-y-3">
          <Flower2 className="w-12 h-12 text-[#8B1E3F] mx-auto opacity-70" />
          <h3 className="font-serif text-xl font-bold text-[#14281D]">No matching rose harvest found</h3>
          <p className="text-xs text-[#7f634b] max-w-sm mx-auto">
            Try adjusting your search query or reset your filter criteria to view our daily fresh red rose arrangements.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setSelectedStemCount('all');
            }}
            className="mt-2 bg-[#8B1E3F] text-white px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-[#9F1239] transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const displayImage = product.image || (product.images && product.images[0]) || localProducts[0].images[0];
            const stemsCount = product.stemsCount || product.stems || 20;

            return (
              <div
                key={product.id || product._id}
                className="group bg-[#FAF7F2] rounded-2xl overflow-hidden border border-[#c59231]/30 hover:border-[#c59231] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/5] overflow-hidden bg-[#f4eee1]">
                  <img
                    src={displayImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant={product.category === 'luxury' ? 'gold' : product.category === 'wholesale' ? 'forest' : 'rose'}>
                      {product.badge || 'Farm Fresh'}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-[11px] flex justify-between items-center">
                    <span>{product.stemLengthDefault || '60cm Royal'}</span>
                    <span className="text-[#eed37c] font-semibold">{stemsCount} {product.unit || 'Stems'}</span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#14281D] group-hover:text-[#8B1E3F] transition-colors leading-snug">
                      <Link to={`/product/${product.id || product._id}`}>
                        {product.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#7f634b] mt-1 line-clamp-2">
                      {product.tagline || product.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-[#c59231]/20 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-[#9b7b5b] uppercase font-semibold">
                        Direct Farm Rate {product.stock !== undefined && `(${product.stock} left today)`}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-lg font-bold text-[#8B1E3F]">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-stone-400 line-through">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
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
            );
          })}
        </div>
      )}

      {/* Farm Direct Note */}
      <div className="p-6 bg-[#FAF7F2] rounded-2xl border border-[#c59231]/30 text-xs text-[#68513e] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="font-bold text-[#14281D] block">Need customized event counts or 500+ stems?</span>
          <span>We allocate whole farm harvest blocks for weddings and events in Rajasthan & North India.</span>
        </div>
        <Link
          to="/wholesale"
          className="bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] px-4 py-2 rounded-full font-semibold shrink-0 uppercase tracking-wider text-[11px] border border-[#c59231]/40"
        >
          Wholesale Inquiry Desk
        </Link>
      </div>

    </div>
  );
};
