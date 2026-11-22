import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, Sparkles, Phone, MessageCircle, KeyRound, User, LogOut } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { farmInfo } from '../../data/farmData';
import { farmConfig, getWhatsAppUrl } from '../../config/farmConfig';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartItems, setIsCartOpen, subtotal } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on page transition
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop Roses', path: '/shop' },
    { name: 'Wholesale Orders', path: '/wholesale', highlight: true },
    { name: 'Track Order', path: '/track-order' },
    { name: 'About Our Farm', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#faf7f0]/95 backdrop-blur-md shadow-md py-3.5 border-b border-[#decab1]/40'
          : 'bg-[#faf7f0] py-5 border-b border-[#decab1]/25'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo & Crest */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-full bg-[#132820] flex items-center justify-center border border-[#c59231]/40 shadow-sm transition-transform group-hover:scale-105">
              <span className="text-[#c59231] font-serif font-bold text-xl leading-none">S</span>
            </div>
            <div>
              <span className="block font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#132820] group-hover:text-[#83142e] transition-colors">
                Sisodiya Farm Roses
              </span>
              <span className="block text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-[#8a5922]">
                Est. {farmConfig.city}, {farmConfig.state} • Fresh Red Roses
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium tracking-wide transition-all relative py-1 ${
                    isActive
                      ? 'text-[#83142e] font-semibold'
                      : 'text-[#1c2923] hover:text-[#83142e]'
                  } ${
                    link.highlight
                      ? 'px-3 py-1 rounded-full bg-[#132820] !text-[#eed37c] hover:!bg-[#254b3c]'
                      : ''
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.name}
                    {isActive && !link.highlight && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#83142e] rounded-full animate-fade-in" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Icons & Cart */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Direct WhatsApp Action Link */}
            <a
              href={getWhatsAppUrl(`Hello ${farmConfig.farmName}, I would like to inquire about fresh red roses from your ${farmConfig.city} farm.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-[#254b3c] hover:text-[#132820] bg-[#e1ede6]/60 hover:bg-[#c5dcd0] px-3 py-1.5 rounded-full border border-[#9bc2b0]/40 transition"
              title="Chat with Farm Manager"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>Farm WhatsApp</span>
            </a>

            {/* Customer Account / My Orders */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/my-orders"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#132820] text-[#eed37c] hover:bg-[#254b3c] transition shadow-sm text-xs font-semibold"
                  title="View Your Rose Orders"
                >
                  <User className="w-3.5 h-3.5 text-[#eed37c]" />
                  <span className="hidden sm:inline">
                    {user?.name ? user.name.split(' ')[0] : 'My Orders'}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="hidden lg:block p-1.5 rounded-full text-stone-500 hover:text-rose-600 hover:bg-[#decab1]/30 transition"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#132820] hover:bg-[#decab1]/30 border border-[#decab1]/60 transition"
                title="Customer Login / Sign Up"
              >
                <User className="w-3.5 h-3.5 text-[#83142e]" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {/* Farm Admin Portal Link */}
            <Link
              to="/admin"
              className="p-2 rounded-full text-[#132820] hover:bg-[#decab1]/30 hover:text-[#83142e] transition flex items-center gap-1"
              title="Farm Owner Admin Portal (PIN Protected)"
            >
              <KeyRound className="w-4 h-4 text-[#8a5922]" />
              <span className="hidden xl:inline text-xs font-semibold text-[#8a5922]">Portal</span>
            </Link>

            {/* Shopping Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full text-[#132820] hover:bg-[#decab1]/30 hover:text-[#83142e] transition flex items-center gap-2 group"
              aria-label="View Shopping Basket"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-[#132820] group-hover:text-[#83142e] transition-colors" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#83142e] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                    {totalItemsCount}
                  </span>
                )}
              </div>
              {subtotal > 0 && (
                <span className="hidden sm:inline text-xs font-semibold text-[#132820]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-[#132820] hover:bg-[#decab1]/30 transition"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-[#83142e]" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#faf7f0] border-b border-[#decab1] px-4 pt-3 pb-6 space-y-3 animate-fade-in shadow-xl">
          <div className="p-3 bg-[#f4eee1] rounded-lg mb-2 text-xs text-[#68513e]">
            <p className="font-semibold text-[#132820] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c59231]" />
              Direct from Rajasthan Farm
            </p>
            <p className="mt-0.5">500–1000 daily stems • Wholesale & Retail orders</p>
          </div>

          <div className="space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-base font-medium transition ${
                    isActive
                      ? 'bg-[#83142e] text-white font-semibold'
                      : 'text-[#132820] hover:bg-[#f4eee1]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/my-orders"
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-base font-medium transition flex items-center gap-2 ${
                      isActive
                        ? 'bg-[#132820] text-[#eed37c] font-semibold'
                        : 'text-[#132820] hover:bg-[#f4eee1]'
                    }`
                  }
                >
                  <User className="w-4 h-4 text-[#eed37c]" />
                  <span>My Orders ({user?.name || 'Account'})</span>
                </NavLink>
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-rose-700 hover:bg-[#f4eee1] flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-base font-medium transition flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#83142e] text-white font-semibold'
                      : 'text-[#132820] hover:bg-[#f4eee1]'
                  }`
                }
              >
                <User className="w-4 h-4 text-[#83142e]" />
                <span>Customer Login / Register</span>
              </NavLink>
            )}

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-base font-medium transition flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#132820] text-[#eed37c] font-semibold'
                    : 'text-[#8a5922] hover:bg-[#f4eee1]'
                }`
              }
            >
              <KeyRound className="w-4 h-4 text-[#8a5922]" />
              <span>Farm Owner Admin Portal</span>
            </NavLink>
          </div>

          <div className="pt-3 border-t border-[#decab1]/40 flex flex-col gap-2">
            <a
              href={getWhatsAppUrl(`Hello ${farmConfig.farmName}, I'm reaching out from your website.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#132820] text-[#faf7f0] py-2.5 rounded-lg font-medium text-sm hover:bg-[#254b3c] transition"
            >
              <MessageCircle className="w-4 h-4 text-[#c59231]" />
              Inquire via WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
