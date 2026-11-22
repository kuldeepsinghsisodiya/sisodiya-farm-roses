import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  User, 
  Lock, 
  Phone, 
  Mail, 
  Building2, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Flower2,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { registerCustomer, loginCustomer } from '../services/api';
import { Badge } from '../components/common/Badge';
import { FloralDivider } from '../components/common/FloralDivider';
import { farmConfig } from '../config/farmConfig';

export const CustomerAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useCart();

  // Redirect path (e.g. back to /cart if redirected from checkout)
  const redirectPath = new URLSearchParams(location.search).get('redirect') || '/my-orders';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [accountType, setAccountType] = useState('retail'); // 'retail' | 'wholesale'
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState(farmConfig.city || 'Dungarpur');
  const [pincode, setPincode] = useState(farmConfig.pincode || '314001');

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!loginIdentifier.trim() || !loginPassword) {
      setErrorMessage('Please enter your phone number or email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await loginCustomer({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
      });

      if (res.token && res.user) {
        login(res.token, res.user);
        showToast(`Welcome back, ${res.user.name}!`);
        navigate(redirectPath);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Registration
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !phone.trim() || !registerPassword) {
      setErrorMessage('Please fill in your name, mobile phone, and password.');
      return;
    }

    if (registerPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password: registerPassword,
        accountType,
        businessName: accountType === 'wholesale' ? businessName.trim() : '',
        savedAddress: {
          street: street.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
        },
      });

      if (res.token && res.user) {
        login(res.token, res.user);
        showToast(`Account created! Welcome to Sisodiya Farm Roses, ${res.user.name}.`);
        navigate(redirectPath);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. An account may already exist with this phone.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#c59231]/30 shadow-2xl p-6 sm:p-10 space-y-6">
        
        {/* Header Crest & Titles */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-full bg-[#14281D] text-[#eed37c] flex items-center justify-center mx-auto border border-[#c59231]/40 shadow-inner">
            <User className="w-7 h-7" />
          </div>
          <Badge variant="rose">Customer Portal</Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14281D]">
            {mode === 'login' ? 'Sign In to Your Account' : 'Create Farm Buyer Account'}
          </h1>
          <FloralDivider className="max-w-xs mx-auto my-1.5 opacity-80" />
          <p className="text-xs text-[#7f634b] max-w-sm mx-auto">
            {mode === 'login'
              ? 'Access past dawn harvest orders, live tracking, and quick reordering.'
              : 'Save delivery addresses, track consignments, and enjoy wholesale grower pricing.'}
          </p>
        </div>

        {/* Mode Toggle: Login vs Register */}
        <div className="grid grid-cols-2 p-1.5 bg-[#FAF7F2] rounded-2xl border border-[#c59231]/20 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
            }}
            className={`py-2.5 rounded-xl transition-all ${
              mode === 'login'
                ? 'bg-[#14281D] text-[#eed37c] shadow-sm'
                : 'text-[#68513e] hover:text-[#14281D]'
            }`}
          >
            Sign In (Existing)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
            }}
            className={`py-2.5 rounded-xl transition-all ${
              mode === 'register'
                ? 'bg-[#8B1E3F] text-white shadow-sm'
                : 'text-[#68513e] hover:text-[#8B1E3F]'
            }`}
          >
            New Account (Register)
          </button>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* FORM 1: LOGIN */}
        {/* ----------------------------------------------------------- */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#14281D] mb-1">
                Registered Mobile Phone or Email *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210 or your email"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F] text-[#14281D]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#14281D] mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F] text-[#14281D]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#14281D]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] font-bold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              {isLoading ? 'Verifying Credentials...' : 'Sign In to Farm Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* ----------------------------------------------------------- */
          /* FORM 2: CREATE ACCOUNT (RETAIL OR WHOLESALE) */
          /* ----------------------------------------------------------- */
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            
            {/* Account Type Selector */}
            <div>
              <label className="block font-semibold text-[#14281D] mb-1.5 uppercase tracking-wider text-[11px]">
                Choose Account Type:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div
                  onClick={() => setAccountType('retail')}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition ${
                    accountType === 'retail'
                      ? 'bg-rose-50/70 border-[#8B1E3F] text-[#14281D]'
                      : 'bg-[#FAF7F2] border-stone-200 text-[#68513e]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Flower2 className="w-4 h-4 text-[#8B1E3F]" />
                    <span className="font-bold">Retail Buyer</span>
                  </div>
                  <p className="text-[10px] text-[#7f634b] mt-0.5">
                    Fresh home vases, bouquets & gifts
                  </p>
                </div>

                <div
                  onClick={() => setAccountType('wholesale')}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition ${
                    accountType === 'wholesale'
                      ? 'bg-emerald-50/70 border-emerald-700 text-emerald-950'
                      : 'bg-[#FAF7F2] border-stone-200 text-[#68513e]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-800" />
                    <span className="font-bold">Florist / Event Planner</span>
                  </div>
                  <p className="text-[10px] text-[#7f634b] mt-0.5">
                    Wholesale lots (200+ stems), event crates
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#14281D] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maharana Pratap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#14281D] mb-1">10-Digit Mobile Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#14281D] mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#14281D] mb-1">Create Password (Min 6 chars) *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    className="w-full px-3 pr-9 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Wholesale Business Name (if florist selected) */}
            {accountType === 'wholesale' && (
              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  Florist / Event Decor Business Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Royal Marwar Florals & Decors"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3 py-2 bg-emerald-50/50 border border-emerald-300 rounded-xl focus:outline-none focus:border-emerald-600"
                />
              </div>
            )}

            {/* Default Delivery Address */}
            <div className="pt-2 border-t border-[#f4eee1] space-y-2">
              <span className="block font-semibold text-[#14281D] text-[11px] uppercase tracking-wider">
                Default Delivery Address (Auto-Fills Checkout)
              </span>
              <input
                type="text"
                placeholder="Street Address, Area, Landmark"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City (e.g. Dungarpur)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                />
                <input
                  type="text"
                  placeholder="PIN Code (e.g. 314001)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-[#8B1E3F] hover:bg-[#9F1239] text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              {isLoading ? 'Creating Your Account...' : 'Complete Registration & Access Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Guest Alternative Notice */}
        <div className="pt-4 border-t border-[#decab1]/40 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7f634b] gap-2">
          <span>Just want to check on a past order without logging in?</span>
          <Link
            to="/track-order"
            className="font-bold text-[#8B1E3F] hover:underline shrink-0"
          >
            Track Order as Guest →
          </Link>
        </div>

      </div>
    </div>
  );
};

export default CustomerAuth;
