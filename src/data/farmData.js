// Farm Story, Operations and Business Data
// Integrates with centralized farmConfig.js

import { farmConfig } from '../config/farmConfig';

export const farmInfo = {
  businessName: farmConfig.farmName,
  tagline: farmConfig.tagline,
  subheading: `Family-Owned Rose Cultivation in ${farmConfig.city}, ${farmConfig.state}, India`,
  city: farmConfig.city,
  state: farmConfig.state,
  dailyProduction: farmConfig.dailyCapacity,
  soilType: "Mineral-rich semi-arid loam with precision drip fertigation",
  harvestTime: farmConfig.harvestTime,
  averageStemLength: "45 cm – 70 cm (Taj Mahal & Dutch Red Varieties)",
  flowerVarieties: ["Crimson Taj Mahal", "Royal Dutch Red", "Fragrant Desi Gulab"],
  
  // Real contact references with clean fallback prompts
  get phone() {
    return farmConfig.phone || `Phone: [Add in src/config/farmConfig.js]`;
  },
  get whatsapp() {
    return farmConfig.whatsappNumber || `WhatsApp: [Add in src/config/farmConfig.js]`;
  },
  get email() {
    return farmConfig.email || `Email: [Add in src/config/farmConfig.js]`;
  },
  get address() {
    return farmConfig.address || `Farm Estate, ${farmConfig.city}, ${farmConfig.state}, India`;
  },
  get pincode() {
    return farmConfig.pincode || "";
  },
  get operatingHours() {
    return farmConfig.operatingHours;
  },

  // Trust & Value pillars
  pillars: [
    {
      title: "Harvested at Dawn (5:00 AM)",
      description: "Cut before the sun rises in Dungarpur, sealing in natural moisture and sap for an extended vase life.",
      icon: "Sun"
    },
    {
      title: "500–1,000 Daily Stems",
      description: "Dedicated boutique capacity ensuring every stem receives individual inspection, dethorning, and grading.",
      icon: "Flower2"
    },
    {
      title: "Direct Grower Pricing",
      description: "Zero intermediate wholesalers or mandi auction delays. You receive roses fresh from our own rows.",
      icon: "Sparkles"
    },
    {
      title: "Sustainable Rajasthan Farming",
      description: "Harnessing climate-adaptive polyhouse technology and drip-irrigation to conserve water in Dungarpur.",
      icon: "Droplets"
    }
  ],

  // Farm-to-Customer 4-step process
  processSteps: [
    {
      step: "01",
      title: "5:00 AM Dawn Plucking",
      desc: "Our farm hands select roses at the ideal tight-spiral bud stage before harsh sunlight induces petal stress.",
      badge: "Morning Ritual"
    },
    {
      step: "02",
      title: "Mineral Hydration & Grading",
      desc: "Freshly cut stems rest in cold, mineralized water for 3 hours, then sorted into standard, royal, and estate lengths.",
      badge: "Quality Control"
    },
    {
      step: "03",
      title: "Botanical Casing & Gel Packs",
      desc: "Stems are sleeved in breathable corrugated liners with moisture pouches to prevent dehydration during transit.",
      badge: "Zero-Bruise Packaging"
    },
    {
      step: "04",
      title: "Direct Express Dispatch",
      desc: "Dispatched direct to local doorsteps, banquet halls, and regional florists within hours of harvesting.",
      badge: "Farm To Door"
    }
  ],

  // Wholesale tiers without fake fixed rates
  wholesaleTiers: [
    {
      tier: "Tier 1: Boutique Florist & Events",
      volume: "100 – 250 Stems",
      rateText: "Contact for Today's Farm Quote",
      leadTime: "24 Hours Advance Notice",
      idealFor: "Engagement ceremonies, private dinners, small florists",
      features: ["Graded stems (50cm/60cm)", "Bundled in 20-stem sleeves", "Hydration stem caps"]
    },
    {
      tier: "Tier 2: Grand Weddings & Banquets",
      volume: "250 – 500 Stems",
      rateText: "Volume Direct Grower Rate",
      leadTime: "48 Hours Advance Notice",
      popular: true,
      idealFor: "Wedding mandaps, venue decor, hotel lobby installations",
      features: ["Priority 60cm/70cm selection", "Refrigerated transport coordination", "Venue delivery window"]
    },
    {
      tier: "Tier 3: Full Harvest Commercial Lot",
      volume: "500 – 1,000+ Stems",
      rateText: "Exclusive Farm Block Reservation",
      leadTime: "3 to 5 Days Advance Booking",
      idealFor: "Destination wedding weekends, religious festivals, wholesale distributors",
      features: ["Full morning harvest allocation", "Direct farm manager hotline", "Dedicated transport coordination"]
    }
  ],

  faqs: [
    {
      q: "How fresh are Sisodiya Farm roses compared to market flowers?",
      a: "Standard wholesale flowers pass through farm brokers, city mandi auctions, cold storage delays, and retail shops—often taking 3 to 6 days before reaching you. Sisodiya Farm Roses are harvested at 5:00 AM on the day of dispatch directly from our Dungarpur, Rajasthan farm, giving you an extra 4 to 6 days of living vase life."
    },
    {
      q: "What is your daily rose production capacity?",
      a: "Our family farm currently yields approximately 500 to 1,000 fresh red roses every morning. Because we harvest daily, our inventory is truly limited and fresh—we never warehouse old cuts."
    },
    {
      q: "Do you deliver to weddings and events across Rajasthan and North India?",
      a: "Yes! For wholesale orders (100 to 1000+ stems), we coordinate cold-chain and specialized regional courier dispatches across Rajasthan (Dungarpur, Udaipur, Jaipur, Jodhpur, Kota) and neighboring regions."
    },
    {
      q: "How should I care for my roses after unboxing?",
      a: "Immediately trim the bottom 1 inch of stems at a 45-degree angle under cool water. Strip leaves that would sit below the vase water line, dissolve the provided flower food packet in clean room-temperature water, and display away from direct afternoon sun or air conditioning drafts."
    },
    {
      q: "How can I book wholesale or custom bulk quantities?",
      a: "You can submit an inquiry via our Wholesale page or reach out directly to our Farm Manager on WhatsApp. For orders of 500+ stems, we recommend reserving 2-4 days in advance to allocate that morning's harvest block."
    }
  ]
};
