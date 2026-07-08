export type MockOffer = {
  store: string;
  network: "amazon" | "flipkart" | "croma" | "reliance" | "direct";
  price: number;
  originalPrice: number;
  coupon?: string;
  bankOffer?: string;
  shipping: string;
  inStock: boolean;
  url: string;
};

export type MockProduct = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: string;
  image: string;
  rating: number;
  reviews: number;
  specs: Record<string, string>;
  features: string[];
  pros: string[];
  cons: string[];
  bestFor: string[];
  aiSummary: string;
  tags: string[];
  editorPick?: boolean;
  seasonal?: boolean;
  trendingScore: number;
  stores: MockOffer[];
};

export const mockProducts: MockProduct[] = [
  {
    id: "p-1001",
    slug: "pixel-nova-8-5g",
    title: "Pixel Nova 8 5G",
    brand: "PixelWorks",
    category: "Smartphones",
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80",
    rating: 4.5,
    reviews: 1842,
    specs: {
      Display: "6.5 inch AMOLED, 120 Hz",
      Processor: "Octa-core 5G",
      Camera: "64 MP main with OIS",
      Battery: "5000 mAh",
      Storage: "128 GB"
    },
    features: ["120 Hz AMOLED", "Clean Android experience", "Fast charging", "Dual stereo speakers"],
    pros: ["Excellent display", "Reliable camera", "Long battery life"],
    cons: ["No charger in box", "Average macro camera"],
    bestFor: ["Students", "Social media creators", "Everyday 5G users"],
    aiSummary:
      "This phone is ideal for buyers who want a bright display, dependable camera, and all-day battery life without moving into premium flagship pricing.",
    tags: ["phone", "5g", "camera", "under 20000"],
    editorPick: true,
    trendingScore: 94,
    stores: [
      {
        store: "Amazon",
        network: "amazon",
        price: 18999,
        originalPrice: 24999,
        coupon: "NOVA1500",
        bankOffer: "10% instant bank discount",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.amazon.in/"
      },
      {
        store: "Flipkart",
        network: "flipkart",
        price: 19499,
        originalPrice: 24999,
        coupon: "SMARTBUY",
        bankOffer: "No-cost EMI available",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.flipkart.com/"
      }
    ]
  },
  {
    id: "p-1002",
    slug: "codebook-air-14",
    title: "CodeBook Air 14",
    brand: "Northstar",
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    rating: 4.6,
    reviews: 1260,
    specs: {
      Processor: "Intel Core i5 class",
      Memory: "16 GB RAM",
      Storage: "512 GB SSD",
      Weight: "1.28 kg",
      Battery: "Up to 12 hours"
    },
    features: ["Backlit keyboard", "16 GB memory", "Fast SSD", "USB-C charging"],
    pros: ["Great for coding", "Lightweight", "Strong battery life"],
    cons: ["Not built for AAA gaming", "Limited upgrade options"],
    bestFor: ["Coding", "Students", "Remote work"],
    aiSummary:
      "This laptop is ideal for students and developers because it balances portability, battery life, and enough memory for coding, browser tabs, and office work.",
    tags: ["laptop", "coding", "student", "office"],
    editorPick: true,
    trendingScore: 91,
    stores: [
      {
        store: "Croma",
        network: "croma",
        price: 58990,
        originalPrice: 72990,
        coupon: "LAPTOP3000",
        bankOffer: "Extra discount on select cards",
        shipping: "Store pickup available",
        inStock: true,
        url: "https://www.croma.com/"
      },
      {
        store: "Amazon",
        network: "amazon",
        price: 59990,
        originalPrice: 72990,
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.amazon.in/"
      }
    ]
  },
  {
    id: "p-1003",
    slug: "pulsebuds-pro-anc",
    title: "PulseBuds Pro ANC",
    brand: "SonicNest",
    category: "Audio",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    rating: 4.4,
    reviews: 3410,
    specs: {
      ANC: "Adaptive noise cancellation",
      Battery: "42 hours with case",
      Codec: "AAC and low-latency mode",
      Charging: "USB-C fast charge",
      WaterResistance: "IPX5"
    },
    features: ["Adaptive ANC", "Transparency mode", "Multipoint pairing", "Gaming mode"],
    pros: ["Strong noise cancellation", "Comfortable fit", "Good call quality"],
    cons: ["Case feels basic", "App equalizer is limited"],
    bestFor: ["Commutes", "Calls", "Workouts"],
    aiSummary:
      "These earbuds suit commuters and hybrid workers who need active noise cancellation, stable calls, and long battery life at a practical price.",
    tags: ["earbuds", "anc", "audio", "wireless"],
    seasonal: true,
    trendingScore: 88,
    stores: [
      {
        store: "Flipkart",
        network: "flipkart",
        price: 3499,
        originalPrice: 7999,
        coupon: "AUDIO500",
        bankOffer: "5% cashback on wallet cards",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.flipkart.com/"
      },
      {
        store: "Amazon",
        network: "amazon",
        price: 3699,
        originalPrice: 7999,
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.amazon.in/"
      }
    ]
  },
  {
    id: "p-1004",
    slug: "viewmax-27-gaming-monitor",
    title: "ViewMax 27 Gaming Monitor",
    brand: "ArcVision",
    category: "Gaming",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80",
    rating: 4.3,
    reviews: 892,
    specs: {
      Size: "27 inch",
      Resolution: "QHD",
      RefreshRate: "165 Hz",
      Panel: "IPS",
      Ports: "HDMI 2.1, DisplayPort"
    },
    features: ["165 Hz refresh rate", "QHD sharpness", "Height adjustable stand", "Low input lag"],
    pros: ["Smooth gameplay", "Sharp panel", "Good value"],
    cons: ["Speakers are basic", "HDR is entry-level"],
    bestFor: ["Gaming", "Creative work", "Dual monitor desks"],
    aiSummary:
      "This monitor is a strong pick for gamers who want smooth motion and QHD detail without paying flagship esports monitor prices.",
    tags: ["gaming monitor", "monitor", "qhd", "165hz"],
    trendingScore: 84,
    stores: [
      {
        store: "Amazon",
        network: "amazon",
        price: 21990,
        originalPrice: 32990,
        coupon: "GAME1500",
        bankOffer: "No-cost EMI available",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.amazon.in/"
      },
      {
        store: "Croma",
        network: "croma",
        price: 22990,
        originalPrice: 32990,
        shipping: "Store pickup available",
        inStock: true,
        url: "https://www.croma.com/"
      }
    ]
  },
  {
    id: "p-1005",
    slug: "homewash-8kg-inverter",
    title: "HomeWash 8 kg Inverter",
    brand: "PureHome",
    category: "Appliances",
    image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80",
    rating: 4.2,
    reviews: 740,
    specs: {
      Capacity: "8 kg",
      Type: "Front load",
      Motor: "Inverter motor",
      Programs: "15 wash programs",
      Warranty: "10 years on motor"
    },
    features: ["Steam wash", "Low vibration", "Quick wash", "Inverter efficiency"],
    pros: ["Good for families", "Energy efficient", "Quiet operation"],
    cons: ["Installation slot needed", "Longer cotton cycle"],
    bestFor: ["Families", "Energy savings", "Apartment use"],
    aiSummary:
      "This washing machine is suitable for a family because it offers an 8 kg capacity, efficient inverter motor, and wash programs for daily clothes and heavier loads.",
    tags: ["washing machine", "family", "appliance", "front load"],
    trendingScore: 76,
    stores: [
      {
        store: "Reliance Digital",
        network: "reliance",
        price: 31990,
        originalPrice: 42990,
        bankOffer: "Extra exchange bonus",
        shipping: "Installation included",
        inStock: true,
        url: "https://www.reliancedigital.in/"
      },
      {
        store: "Croma",
        network: "croma",
        price: 32990,
        originalPrice: 42990,
        coupon: "HOME2000",
        shipping: "Installation included",
        inStock: true,
        url: "https://www.croma.com/"
      }
    ]
  },
  {
    id: "p-1006",
    slug: "stridefit-smartwatch-s2",
    title: "StrideFit Smartwatch S2",
    brand: "VitaLoop",
    category: "Wearables",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    rating: 4.1,
    reviews: 2120,
    specs: {
      Display: "1.78 inch AMOLED",
      Battery: "Up to 8 days",
      Tracking: "Heart rate, SpO2, sleep",
      Calls: "Bluetooth calling",
      Build: "Aluminium frame"
    },
    features: ["AMOLED display", "Bluetooth calling", "Health tracking", "Workout modes"],
    pros: ["Bright screen", "Good health metrics", "Comfortable strap"],
    cons: ["App sync can be slow", "GPS uses phone"],
    bestFor: ["Fitness tracking", "Notifications", "Budget smartwatch buyers"],
    aiSummary:
      "This smartwatch works well for fitness-first users who want a sharp display, health tracking, and calling support without premium watch pricing.",
    tags: ["watch", "fitness", "wearable", "smartwatch"],
    seasonal: true,
    trendingScore: 79,
    stores: [
      {
        store: "Amazon",
        network: "amazon",
        price: 2999,
        originalPrice: 6999,
        coupon: "WATCH300",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.amazon.in/"
      },
      {
        store: "Flipkart",
        network: "flipkart",
        price: 3199,
        originalPrice: 6999,
        bankOffer: "5% instant discount",
        shipping: "Free delivery",
        inStock: true,
        url: "https://www.flipkart.com/"
      }
    ]
  }
];
