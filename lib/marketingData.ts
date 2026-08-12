import { MarketingCopyData } from './types';

export const defaultMarketingCopy: MarketingCopyData = {
  hero: {
    headline: "A Landscape Plan You Can Actually Get Quoted",
    subheading: "Upload a photo of your yard and get more than a pretty render — region-matched plants, an itemized cost estimate, and a contractor-ready PDF, tailored to your budget and site.",
    primary_cta: "Get My Free Yard Plan",
    value_prop: "Every plan pairs your yard's exact microclimate, sunlight, and budget with a real itemized cost estimate — so you know what to expect before you call a single contractor."
  },
  how_it_works: [
    {
      step: 1,
      title: "Upload a Photo & Tell Us Your Brief",
      description: "Snap your yard and answer a quick questionnaire—ZIP code, sun exposure, maintenance tolerance, who uses the space, budget, and style—before we design anything."
    },
    {
      step: 2,
      title: "Review Your 3D Concept",
      description: "See your yard transformed into a photorealistic concept render built from your brief, with room to refine the space type and size."
    },
    {
      step: 3,
      title: "Get Region-Matched Plants & Costs",
      description: "Browse a 2D blueprint and nursery shopping list of species matched to your exact climate and sunlight, each priced out for your budget."
    },
    {
      step: 4,
      title: "Export Your Contractor-Ready Quote",
      description: "Download an itemized PDF estimate you can hand straight to a contractor, or save it for your own DIY build."
    }
  ],
  free_tier: {
    headline: "Everything You Need to Design Your Backyard",
    features: [
      "5 full 3D yard design projects",
      "Smart microclimate & native plant recommendations",
      "Interactive plant shopping lists and seasonal care guides"
    ],
    cta: "Start Free Today"
  },
  premium_tier: {
    headline: "For Homeowners & Pros Ready to Build",
    price: "$9.99/month",
    features: [
      "Unlimited 3D designs & instant style iterations",
      "Itemized contractor PDF cost estimates to prevent overpaying",
      "Pro CAD blueprint exports for seamless contractor handoffs",
      "Priority HD rendering & 3D virtual walkthroughs"
    ],
    cta: "Upgrade to Premium"
  },
  testimonials: [
    {
      quote: "Landscape Studio turned our patchy suburban yard into a tranquil patio retreat where our family gathers every evening. The nursery list saved us over $1,200 on hardscaping and plants!",
      author: "Marcus T., Homeowner",
      highlight: "Saved $1,200 on plants"
    },
    {
      quote: "As a professional landscape designer, showing photorealistic concepts alongside itemized material quotes doubled my project sign-up rate. It's my secret weapon.",
      author: "Elena R., Landscape Designer",
      highlight: "Doubled project sign-ups"
    },
    {
      quote: "The itemized cost breakdown let me compare our contractor's quote line-by-line — turns out we were about to overpay for hardscaping by 30%.",
      author: "David K., Homeowner",
      highlight: "Caught a 30% hardscaping overcharge"
    }
  ],
  pricing_section: {
    headline: "Simple, Honest Pricing. No Surprises.",
    subheading: "Explore your vision completely free, or unlock unlimited contractor-ready PDF quotes and blueprints whenever you are ready to build.",
    comparison_copy: "Our Free Tier gives you 5 full 3D yard designs with plant care guides. Upgrade to Premium for just $9.99/month to get unlimited projects, itemized contractor estimates, and professional CAD files."
  },
  faq: [
    {
      question: "Is this just a yard visualizer?",
      answer: "No — a pretty render is just the starting point. Every plan comes with a region-matched plant list, an itemized cost estimate, and a downloadable PDF built to hand to a contractor for a real bid, not just a picture to admire."
    },
    {
      question: "How does Landscape Studio ensure plants will thrive in my yard?",
      answer: "We pair hyper-local weather data with your ZIP code's USDA microclimate zone and sunlight patterns. Every plant suggested is guaranteed to naturally flourish in your specific soil and climate without wasted water or effort."
    },
    {
      question: "Can I use these designs with professional landscape contractors?",
      answer: "Absolutely! Our Premium PDF estimates include itemized square footages, plant counts, and material breakdowns so you can get fast, accurate bids from contractors without getting overcharged."
    },
    {
      question: "What if I have a small balcony, townhouse patio, or sloping yard?",
      answer: "Landscape Studio works on any outdoor space—from compact urban rooftop patios to multi-acre rural estates. You can customize sun levels, slope angles, and personal maintenance goals in seconds."
    }
  ],
  footer: {
    copyright: "© 2026 Landscape Studio Inc. All rights reserved.",
    links: {
      legal: ["Privacy Policy", "Terms of Service"],
      company: ["About Us", "Contact", "Landscape Blog"],
      social: ["Instagram", "Pinterest", "YouTube"]
    },
    tagline: "Helping homeowners and pros create breathtaking, sustainable outdoor spaces."
  }
};
