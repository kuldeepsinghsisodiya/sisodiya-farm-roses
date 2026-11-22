import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Clock, 
  Droplets, 
  ShieldCheck, 
  Flower2, 
  Truck, 
  Sun, 
  Check, 
  Minus, 
  Plus, 
  ArrowLeft,
  Calendar,
  MessageCircle,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { Badge } from '../components/common/Badge';
import { fetchProductById } from '../services/api';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();

  const [product, setProduct] = useState(() => {
    return products.find((p) => p.id === id) || products[0];
  });

  useEffect(() => {
    // If not found in local products, attempt fetch from MongoDB backend API
    const local = products.find((p) => p.id === id);
    if (local) {
      setProduct(local);
    } else {
      fetchProductById(id).then((data) => {
        if (data) {
          setProduct({
            ...data,
            id: data._id || data.id,
            images: data.image ? [data.image] : (data.images || [products[0].images[0]]),
            stems: data.stemsCount || data.stems || 20,
            stemLengthDefault: (data.stemLengths && data.stemLengths[0]) || '60cm Royal',
            lengths: data.stemLengths || ['50cm', '60cm Royal', '70cm Estate'],
            availableDaily: data.stock !== undefined ? data.stock : 150,
          });
        }
      }).catch(() => {});
    }
  }, [id]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedLength, setSelectedLength] = useState(
    product.stemLengthDefault || (product.lengths && product.lengths[0]) || "60cm Royal"
  );
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('care');

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) {
      setPincodeStatus({ valid: false, message: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }
    // Check if pincode belongs to Rajasthan (starts with 30-34) or North India (11, 12, 13, 14, 20, 24, etc.)
    const startsWith = pincode.substring(0, 2);
    const isRajasthan = ['30', '31', '32', '33', '34'].includes(startsWith);
    
    if (isRajasthan) {
      setPincodeStatus({
        valid: true,
        message: 'Direct Express Farm Dispatch Available! Delivery in 24 hours from dawn harvest.'
      });
    } else {
      setPincodeStatus({
        valid: true,
        message: 'Regional Cold-Chain Courier Dispatch Available! Estimated delivery in 24–48 hours.'
      });
    }
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedLength);
    navigate('/cart');
  };

  const handleWhatsAppOrder = () => {
    const text = encodeURIComponent(
      `Hello Sisodiya Farm Roses, I'd like to order "${product.name}" (${quantity} unit(s), Stem Length: ${selectedLength}). Total: ₹${(product.price * quantity).toLocaleString('en-IN')}. Please confirm dispatch availability.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#7f634b]">
        <Link to="/" className="hover:text-[#132820]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#132820]">Shop Roses</Link>
        <span>/</span>
        <span className="text-[#132820] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Gallery Column */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#f4eee1] border border-[#decab1] shadow-lg">
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute top-4 left-4">
              <Badge variant={product.category === 'luxury' ? 'gold' : 'rose'}>
                {product.badge}
              </Badge>
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white text-xs flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-[#eed37c]">
                <Sun className="w-3.5 h-3.5" />
                {product.harvestTime}
              </span>
              <span className="font-semibold">{product.stems} Stems</span>
            </div>
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                    selectedImage === idx
                      ? 'border-[#83142e] shadow-md scale-105'
                      : 'border-[#decab1] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details Column */}
        <div className="space-y-6">
          
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8a5922] uppercase tracking-wider mb-1">
              <span>Sisodiya Farm • Rajasthan, India</span>
              <span>•</span>
              <span className="text-emerald-700 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Cut To Order
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#132820] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#7f634b] mt-1 italic font-serif">
              {product.tagline}
            </p>
          </div>

          {/* Pricing */}
          <div className="bg-[#faf7f0] p-4 rounded-2xl border border-[#decab1] flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-bold text-[#83142e]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-stone-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#7f634b] mt-0.5 block">
                Taxes included • Direct grower rate with zero mandi commissions
              </span>
            </div>

            <div className="text-right">
              <span className="inline-block px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200">
                In Stock ({product.availableDaily} stems today)
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-[#68513e] leading-relaxed">
            {product.description}
          </p>

          {/* Stem Length / Grade Selector */}
          {product.lengths && product.lengths.length > 1 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#132820] uppercase tracking-wider">
                Select Stem Grade / Length:
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.lengths.map((len) => (
                  <button
                    key={len}
                    onClick={() => setSelectedLength(len)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide border transition-all ${
                      selectedLength === len
                        ? 'bg-[#132820] text-[#eed37c] border-[#132820] shadow-sm'
                        : 'bg-white text-[#132820] border-[#decab1] hover:border-[#83142e]'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Freshness Specs Pill Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-white rounded-xl border border-[#decab1]/70 text-xs">
              <span className="text-[#9b7b5b] block text-[10px] uppercase">Vase Life</span>
              <span className="font-bold text-[#132820]">{product.vaseLife}</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-[#decab1]/70 text-xs">
              <span className="text-[#9b7b5b] block text-[10px] uppercase">Bloom Size</span>
              <span className="font-bold text-[#132820]">{product.bloomDiameter}</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-[#decab1]/70 text-xs col-span-2 sm:col-span-1">
              <span className="text-[#9b7b5b] block text-[10px] uppercase">Aroma</span>
              <span className="font-bold text-[#132820]">{product.fragrance}</span>
            </div>
          </div>

          {/* Quantity & Add to Cart Controls */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-4 items-center">
              <div className="flex items-center border border-[#decab1] rounded-xl bg-white p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-[#68513e] hover:text-[#83142e] transition"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold text-sm text-[#132820]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-[#68513e] hover:text-[#83142e] transition"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => addToCart(product, quantity, selectedLength)}
                className="flex-1 bg-[#83142e] hover:bg-[#9f1239] text-white py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2"
              >
                <Flower2 className="w-4 h-4" />
                <span>Add To Basket</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleBuyNow}
                className="w-full bg-[#132820] hover:bg-[#254b3c] text-[#eed37c] py-3 rounded-xl font-semibold text-xs uppercase tracking-wider transition"
              >
                Direct Buy Now
              </button>

              <button
                onClick={handleWhatsAppOrder}
                className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-3 rounded-xl font-semibold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Inquire via WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Delivery & Pincode Checker */}
          <div className="p-4 bg-white rounded-2xl border border-[#decab1] space-y-3 text-xs">
            <label className="font-bold text-[#132820] flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#83142e]" />
              Check Farm Dispatch to Your Pincode:
            </label>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength="6"
                placeholder="Enter 6-digit PIN code (e.g. 302001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 bg-[#faf7f0] border border-[#decab1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#83142e]"
              />
              <button
                type="submit"
                className="bg-[#132820] text-white px-4 py-2 rounded-lg font-semibold uppercase tracking-wider text-[11px] hover:bg-[#254b3c] transition"
              >
                Check
              </button>
            </form>
            {pincodeStatus && (
              <p
                className={`text-[11px] font-medium leading-relaxed ${
                  pincodeStatus.valid ? 'text-emerald-800' : 'text-red-600'
                }`}
              >
                {pincodeStatus.message}
              </p>
            )}
          </div>

          {/* Accordion Tabs for Care & Guarantee */}
          <div className="border-t border-[#decab1] pt-6 space-y-3">
            <div className="border border-[#decab1] rounded-xl overflow-hidden bg-white">
              <button
                onClick={() => setActiveTab(activeTab === 'care' ? '' : 'care')}
                className="w-full p-4 text-left font-serif font-bold text-sm text-[#132820] flex items-center justify-between"
              >
                <span>Rose Care & Longevity Ritual</span>
                <ChevronDown className={`w-4 h-4 text-[#8a5922] transition-transform ${activeTab === 'care' ? 'rotate-180' : ''}`} />
              </button>
              {activeTab === 'care' && (
                <div className="p-4 pt-0 text-xs text-[#68513e] space-y-2 border-t border-[#f4eee1]">
                  <p>1. <strong>Trim Stems:</strong> Cut 1 inch off the stem at a 45-degree angle under cold running water.</p>
                  <p>2. <strong>Clean Vase:</strong> Wash vase thoroughly and fill with fresh cool water; dissolve provided flower food.</p>
                  <p>3. <strong>Water Change:</strong> Change water every 48 hours and re-snip stems slightly.</p>
                  <p>4. <strong>Placement:</strong> Keep in a cool room away from direct desert sun or warm electronics.</p>
                </div>
              )}
            </div>

            <div className="border border-[#decab1] rounded-xl overflow-hidden bg-white">
              <button
                onClick={() => setActiveTab(activeTab === 'packaging' ? '' : 'packaging')}
                className="w-full p-4 text-left font-serif font-bold text-sm text-[#132820] flex items-center justify-between"
              >
                <span>Transit Packaging & Freshness Assurance</span>
                <ChevronDown className={`w-4 h-4 text-[#8a5922] transition-transform ${activeTab === 'packaging' ? 'rotate-180' : ''}`} />
              </button>
              {activeTab === 'packaging' && (
                <div className="p-4 pt-0 text-xs text-[#68513e] space-y-2 border-t border-[#f4eee1]">
                  <p>• <strong>Hydration Pouch:</strong> Stems are wrapped in a moisture gel cap during transit so roses continue drinking water.</p>
                  <p>• <strong>Corrugated Cushioning:</strong> Stiff craft sleeves prevent petals from touching cardboard and bruising.</p>
                  <p>• <strong>Bloom Guarantee:</strong> 100% damage-free delivery or complimentary immediate reshipment.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Related Products */}
      <div className="border-t border-[#decab1] pt-12 space-y-6">
        <h3 className="font-serif text-2xl font-bold text-[#132820]">
          You May Also Like From Our Farm
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {relatedProducts.map((rel) => (
            <div
              key={rel.id}
              className="bg-white rounded-2xl overflow-hidden border border-[#decab1]/70 p-4 flex gap-4 items-center hover:shadow-md transition group"
            >
              <img
                src={rel.images[0]}
                alt={rel.name}
                className="w-20 h-20 object-cover rounded-xl shrink-0 group-hover:scale-105 transition"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-serif text-sm font-bold text-[#132820] truncate group-hover:text-[#83142e] transition">
                  <Link to={`/product/${rel.id}`}>{rel.name}</Link>
                </h4>
                <p className="text-[11px] text-[#7f634b]">{rel.stems} Stems • {rel.stemLengthDefault}</p>
                <p className="text-xs font-bold text-[#83142e] mt-1">₹{rel.price.toLocaleString('en-IN')}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
