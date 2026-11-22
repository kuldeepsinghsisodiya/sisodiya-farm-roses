import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  Sun, 
  Droplets, 
  Flower2, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  ArrowRight,
  Heart
} from 'lucide-react';
import { farmInfo } from '../data/farmData';
import { farmConfig } from '../config/farmConfig';
import { Badge } from '../components/common/Badge';
import { FloralDivider } from '../components/common/FloralDivider';

export const About = () => {
  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO HEADER */}
      <section className="relative min-h-[60vh] flex items-center justify-center bg-[#14281D] text-white overflow-hidden">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1548695607-9c73430ba065?auto=format&fit=crop&w=2000&q=80')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1C16] via-[#14281D]/85 to-transparent" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
          <Badge variant="gold">Rajasthan Estate • Family Grown</Badge>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-[#FAF7F2] drop-shadow-md">
            The Sisodiya Farm Heritage
          </h1>
          <FloralDivider className="opacity-90 max-w-xs mx-auto my-2" variant="gold" />
          <p className="font-serif italic text-xl sm:text-2xl text-[#EED37C]">
            A family passion for crimson blooms, nurtured in the golden soil of Rajasthan.
          </p>
          <p className="text-sm sm:text-base text-[#c5dcd0] max-w-2xl mx-auto font-light leading-relaxed">
            We are real growers. Rooted in Rajasthan, our family tends to every bush, pruning with patience and plucking at first light to yield 500 to 1,000 premier red roses every single day.
          </p>
        </div>
      </section>

      {/* 2. THE STORY OF OUR FAMILY FARM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-5">
            <Badge variant="rose">Our Origins</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14281D] leading-tight">
              From Rajasthan Soil to Living Petals
            </h2>
            <p className="text-sm text-[#68513e] leading-relaxed">
              Rajasthan is celebrated worldwide for its royal architecture and valor. Yet, tucked away in the fertile plains of Rajasthan lies an equally breathtaking marvel: acres of sheltered red rose canopies, where crisp desert night winds and bright daylight collaborate to create deep, velvety roses of unrivaled petal density.
            </p>
            <p className="text-sm text-[#68513e] leading-relaxed">
              Sisodiya Farm Roses was established with a singular objective: <strong>to connect discerning flower lovers directly to the grower</strong>. Conventional flower distribution relies on cold transit trucks, wholesale auction mandis, and multiple brokers—meaning flowers often reach you days after being severed from their roots.
            </p>
            <p className="text-sm text-[#68513e] leading-relaxed">
              By maintaining a focused daily output of <strong>500 to 1,000 roses</strong>, our family avoids industrial mass-shortcuts. Every bud is known to our hands, inspected for straightness of stem, and delivered while still brimming with dawn vitality.
            </p>

            <div className="pt-2 grid grid-cols-2 gap-4 border-t border-[#c59231]/30 text-xs">
              <div>
                <span className="font-serif text-2xl font-bold text-[#8B1E3F] block">500–1000</span>
                <span className="text-[#7f634b]">Fresh stems cut daily</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[#14281D] block">7–10 Days</span>
                <span className="text-[#7f634b]">Average vase life</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-[#c59231]/30 aspect-[4/5]">
              <img
                src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
                alt="Sisodiya Farm Roses Cultivation"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-[#14281D] text-white p-5 rounded-2xl border border-[#c59231]/40 shadow-xl max-w-xs hidden sm:block">
              <p className="font-serif font-bold text-sm text-[#eed37c]">Dedicated Rose Farming</p>
              <p className="text-[11px] text-[#c5dcd0] mt-1">Grown under climate-monitored polyhouses to guard against dust and petal scorching.</p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. THE 5:00 AM DAWN RITUAL */}
      <section id="process" className="bg-[#14281D] text-white py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
          
          <div className="max-w-2xl">
            <Badge variant="gold">The Morning Ritual</Badge>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight mt-2">
              Why We Pluck at 5:00 AM
            </h2>
            <p className="text-sm sm:text-base text-[#c5dcd0] mt-2 font-light">
              In floriculture, timing is everything. Plucking roses under the afternoon sun reduces vase longevity by half. Here is why our dawn ritual is non-negotiable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#1B382D] p-6 rounded-2xl border border-[#2c5445] space-y-3 shadow-md">
              <div className="w-12 h-12 rounded-xl bg-[#14281D] text-[#eed37c] flex items-center justify-center border border-[#c59231]/30">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">Full Cellular Turgidity</h3>
              <p className="text-xs text-[#c5dcd0] leading-relaxed">
                During the cool Rajasthan night, rose roots draw up water continuously without transpiration losses. At 5:00 AM, plant cell walls are fully pressurized with sap and mineral nutrients.
              </p>
            </div>

            <div className="bg-[#1B382D] p-6 rounded-2xl border border-[#2c5445] space-y-3 shadow-md">
              <div className="w-12 h-12 rounded-xl bg-[#14281D] text-[#eed37c] flex items-center justify-center border border-[#c59231]/30">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">The Ideal Bud Spiral</h3>
              <p className="text-xs text-[#c5dcd0] leading-relaxed">
                We harvest when outer guard petals have just relaxed into a tight, symmetrical spiral. This ensures the bloom gently opens over the subsequent 4 to 6 days in your vase.
              </p>
            </div>

            <div className="bg-[#1B382D] p-6 rounded-2xl border border-[#2c5445] space-y-3 shadow-md">
              <div className="w-12 h-12 rounded-xl bg-[#14281D] text-[#eed37c] flex items-center justify-center border border-[#c59231]/30">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">Immediate Mineral Deep-Soak</h3>
              <p className="text-xs text-[#c5dcd0] leading-relaxed">
                Within 15 minutes of cutting, stem bases are recut under water and immersed in cold, nutrient-balanced solutions to prevent embolism air-bubbles inside vascular channels.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. SUSTAINABILITY & DRIP IRRIGATION */}
      <section id="sustainability" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF7F2] p-8 sm:p-14 rounded-3xl border border-[#c59231]/30 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center shadow-sm">
          
          <div className="space-y-4">
            <Badge variant="forest">Water Conservation in Rajasthan</Badge>
            <h2 className="font-serif text-3xl font-bold text-[#14281D]">
              Respecting Rajasthan's Land & Water
            </h2>
            <p className="text-xs sm:text-sm text-[#68513e] leading-relaxed">
              Rajasthan farmers understand the value of every single water droplet. At Sisodiya Farm, we utilize automated sub-surface drip irrigation systems designed in collaboration with agricultural engineers.
            </p>
            <div className="space-y-2.5 text-xs text-[#68513e]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E3F]" />
                <span><strong>60% Water Savings:</strong> Precise root-zone hydration eliminates evaporative waste.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E3F]" />
                <span><strong>Organic Soil Enriched:</strong> Composted organic amendments foster rich microbial vitality.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E3F]" />
                <span><strong>Recyclable Packaging:</strong> Breathable corrugated sleeves and natural jute ties replace non-biodegradable plastics.</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=800&q=80"
              alt="Rose care"
              className="rounded-2xl object-cover h-48 w-full shadow-md"
            />
            <img
              src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80"
              alt="Rose blooms"
              className="rounded-2xl object-cover h-48 w-full shadow-md mt-6"
            />
          </div>

        </div>
      </section>

      {/* 5. LOCATION & CONTACT PLACEHOLDER DISCLOSURE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-[#c59231]/30 shadow-sm">
          <div className="max-w-2xl space-y-3">
            <h3 className="font-serif text-2xl font-bold text-[#14281D]">
              Farm Location & Verified Contact Details
            </h3>
            <p className="text-xs text-[#7f634b]">
              {farmConfig.farmName} operates on private family acreage in {farmConfig.city}, {farmConfig.state}, India. Update and manage your live contact information inside <code className="bg-[#f4eee1] px-1.5 py-0.5 rounded text-[#14281D]">src/config/farmConfig.js</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6 pt-6 border-t border-[#c59231]/20 text-xs">
            <div className="p-4 bg-white rounded-xl border border-[#c59231]/30 shadow-sm">
              <span className="font-bold text-[#14281D] block mb-1">Farm Postal Address:</span>
              <p className="text-[#68513e]">
                {farmConfig.address || `${farmConfig.farmName}, ${farmConfig.city}, ${farmConfig.state}, India`}
              </p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[#c59231]/30 shadow-sm">
              <span className="font-bold text-[#14281D] block mb-1">Direct Phone Number:</span>
              {farmConfig.phone ? (
                <a href={`tel:${farmConfig.phone}`} className="text-[#8B1E3F] font-semibold hover:underline block">
                  {farmConfig.phone}
                </a>
              ) : (
                <p className="text-[#eed37c]/90 italic bg-[#14281D] px-2 py-0.5 rounded inline-block text-[11px]">
                  Fill in src/config/farmConfig.js
                </p>
              )}
            </div>

            <div className="p-4 bg-white rounded-xl border border-[#c59231]/30 shadow-sm">
              <span className="font-bold text-[#14281D] block mb-1">Email Inquiries:</span>
              {farmConfig.email ? (
                <a href={`mailto:${farmConfig.email}`} className="text-[#8B1E3F] font-semibold hover:underline block">
                  {farmConfig.email}
                </a>
              ) : (
                <p className="text-[#eed37c]/90 italic bg-[#14281D] px-2 py-0.5 rounded inline-block text-[11px]">
                  Fill in src/config/farmConfig.js
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="bg-[#8B1E3F] hover:bg-[#9F1239] text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition shadow-md hover:scale-105"
            >
              Order From Today's Harvest
            </Link>
            <Link
              to="/wholesale"
              className="bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition border border-[#c59231]/40 hover:scale-105"
            >
              Wholesale Enquiries (200+)
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
