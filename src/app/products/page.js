'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart, PRODUCTS } from '@/context/CartContext';
import PromoBanner from '@/components/PromoBanner';
import ProductCard from '@/components/ProductCard';
import PageHero from '@/components/PageHero';
import './products.css';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Abby Saf',
    text: 'It’s been 2 weeks since I received my package and am so so in love with my pure honey. Really organic taste, packaging super great and delivery really fast and super professional customer service. Try Honeypalace Africa you’ll never buy anywhere else.',
    rating: 5
  },
  {
    id: 2,
    name: 'Jennise Wild',
    text: 'I started eating this honey few months ago and am already addicted, great taste and it feels purely organic with absolutely no impurities in it plus their super-fast delivery!!! Great honey ever!!!',
    rating: 5
  },
  {
    id: 3,
    name: 'Francis',
    text: 'Very fast response and delivery time. Very rich and quality. The packaging is absolutely great.',
    rating: 5
  }
];

const HONEY_TYPES = {
  multifloral: {
    id: 'multifloral',
    name: 'Multifloral Honey',
    subtitle: 'Nature’s Harmony in Every Drop',
    description: 'A symphony of nectar sourced from diverse wildflowers, our Multifloral Honey embodies the rich biodiversity of Ghana. Each drop captures the unique taste and aroma of our untouched landscapes, offering a versatile flavor profile perfect for sweetening beverages, drizzling over pancakes, or enhancing your health routines. Sustainably harvested and 100% unprocessed, this honey is nature\'s gift to your table.',
    features: [
      'Diverse Nutritional Benefits: Multifloral honey is rich in vitamins, minerals, and antioxidants, offering an immunity boost with every spoonful.',
      'Taste the Wild: Every drop is a reflection of the seasonal wildflowers, providing a distinct, dynamic flavor that changes subtly throughout the year.',
      'Sustainably Sourced: Our beekeepers use eco-friendly methods, ensuring the preservation of bees and their habitats.'
    ],
    usage: [
      'Sweeten your teas and coffees naturally.',
      'Drizzle over pancakes, waffles, or yogurt for a wholesome breakfast.',
      'Use it as a marinade or glaze for meats and vegetables.',
      'Create natural face masks and scrubs for glowing skin.'
    ],
    whyUs: [
      '100% Unprocessed: Retaining all natural enzymes, nutrients, and flavors.',
      'Tested and Certified: Adhering to global food safety standards.',
      'Directly Sourced: Supporting local beekeeping communities.'
    ],
    priceModifiers: {
      sachet: 0,
      'gallon-4.5l': 0,
      'gallon-2.5l': 0,
      'bottle-1l': 0,
      'bottle-500ml': 0,
      'bottle-250ml': 0
    }
  },
  moringa: {
    id: 'moringa',
    name: 'Moringa Honey',
    subtitle: 'Nourishment in Every Drop',
    description: 'Sourced from the delicate blossoms of the Moringa tree, often referred to as the "Tree of Life," our Moringa Honey is a treasure trove of natural wellness. Known for its exceptional health benefits, this honey combines the goodness of Moringa with the purity of unprocessed nectar, making it a perfect addition to your daily routine.',
    features: [
      'Power-Packed Nutrition: Moringa Honey is rich in essential vitamins, minerals, and antioxidants derived from Moringa flowers, renowned for their medicinal properties.',
      'Distinctive Flavor: A delicate, earthy sweetness with a hint of floral undertones makes this honey a unique culinary delight.',
      'Eco-Friendly Sourcing: Sustainably sourced to support biodiversity and environmental conservation.'
    ],
    usage: [
      'Mix into herbal teas for a soothing, healthful drink.',
      'Add a dollop to smoothies or oatmeal for a nutritious boost.',
      'Use as a natural remedy for sore throats and coughs.',
      'Incorporate into skincare routines for its antibacterial and moisturizing properties.'
    ],
    whyUs: [
      '100% Raw and Natural: Free from additives, preservatives, and processing.',
      'Premium Quality Assurance: Tested to meet international standards for purity and safety.',
      'Empowering Communities: Sourced from local beekeepers, promoting sustainable livelihoods.'
    ],
    priceModifiers: {
      sachet: 45,
      'gallon-4.5l': 110,
      'gallon-2.5l': 75,
      'bottle-1l': 55,
      'bottle-500ml': 45,
      'bottle-250ml': 25
    }
  },
  baobab: {
    id: 'baobab',
    name: 'Baobab Honey',
    image: '/assets/cloud/baobab-alley-showcases-majestic-trees-against-the-2024-12-05-22-55-14-utc-scaled_jt6ite.jpg',
    subtitle: 'The “Tree of Life” in Liquid Form',
    description: 'Sourced from the iconic Baobab trees of northern Ghana, our Baobab Honey is a rare gem that combines the unique sweetness of African flora with unmatched nutritional richness. This honey reflects the pristine beauty and cultural heritage of the region, offering a taste as vibrant as the communities that produce it.',
    features: [
      'A Taste of Africa: Subtle citrusy notes paired with a light floral aroma deliver an unparalleled taste experience.',
      'Rich in Nutrients: Packed with antioxidants, vitamins, and natural energy to support overall wellness.',
      'Cultural Heritage: Every jar tells the story of northern Ghana\'s resilient landscapes and traditional beekeeping practices.'
    ],
    usage: [
      'Enhance your baked goods with its delicate, fruity sweetness.',
      'Sweeten fresh juices or cocktails for a refreshing twist.',
      'Use as a glaze for meats, adding a unique flavor to savory dishes.',
      'Enjoy straight from the jar for a natural energy boost.'
    ],
    whyUs: [
      'Sustainably Sourced: Supporting local beekeepers and preserving the natural ecosystems of northern Ghana.',
      'Unprocessed and Pure: Our Baobab Honey retains all its natural enzymes, nutrients, and flavors.',
      'Community Empowerment: Each purchase contributes to economic growth in rural areas, creating sustainable livelihoods.'
    ],
    priceModifiers: {
      sachet: 50,
      'gallon-4.5l': 120,
      'gallon-2.5l': 80,
      'bottle-1l': 60,
      'bottle-500ml': 50,
      'bottle-250ml': 30
    }
  },
  neem: {
    id: 'neem',
    name: 'Neem Honey',
    image: '/assets/cloud/a-branch-of-neem-tree-leaves-natural-medicine-2024-09-23-04-05-49-utc-scaled_ft4ayi.jpg',
    subtitle: 'The Healing Nectar from Northern Ghana',
    description: 'Derived from the blossoms of neem trees native to the northern regions of Ghana, our Neem Honey is a testament to nature\'s ability to heal and nourish. Renowned for its medicinal properties and robust flavor, this honey is perfect for those who value wellness and authenticity.',
    features: [
      'Healing Properties: Neem Honey is celebrated for its antibacterial, antifungal, and anti-inflammatory benefits, making it a natural choice for health-conscious consumers.',
      'Distinctive Taste: A deep, earthy flavor with a slightly bitter edge that sets it apart from conventional honey varieties.',
      'Rich Heritage: Harvested sustainably from neem trees, a sacred plant in many cultures for its healing and purifying qualities.'
    ],
    usage: [
      'Stir into herbal teas to enhance flavor and boost health benefits.',
      'Use as a natural remedy for soothing sore throats and enhancing immunity.',
      'Incorporate into skincare routines as a natural cleanser or mask ingredient.',
      'Sweeten savory dishes for a unique depth of flavor.'
    ],
    whyUs: [
      'Unprocessed Purity: Free from additives, retaining all its natural enzymes and nutrients.',
      'Sustainably Sourced: Supporting rural beekeepers and protecting the biodiversity of northern Ghana.',
      'Wellness Focused: A product designed for those who value natural health remedies.'
    ],
    priceModifiers: {
      sachet: 45,
      'gallon-4.5l': 110,
      'gallon-2.5l': 75,
      'bottle-1l': 55,
      'bottle-500ml': 45,
      'bottle-250ml': 25
    }
  },
  mango: {
    id: 'mango',
    name: 'Mango Honey',
    image: '/assets/cloud/sapodilla-tree-with-young-fruit-and-green-leaves-2023-11-27-04-57-06-utc-scaled_dxm867.jpg',
    subtitle: 'Tropical Sweetness, Straight from Ghana',
    description: 'Sourced from the lush mango orchards of Ghana, our Mango Honey brings the tropics to your table. With a delicate floral aroma and the sweet undertones of ripe mango, this honey is a true celebration of nature’s bounty. Perfectly balanced and irresistibly smooth, it’s a treat for your taste buds and a boost to your wellness.',
    features: [
      'Tropical Origin: Infused with the essence of mango blossoms, this honey carries the richness of Ghana\'s tropical landscapes.',
      'Subtle Sweetness: A perfectly light and fruity flavor profile that adds a unique twist to traditional honey.',
      'Farm-to-Table Freshness: Carefully sourced from beekeepers in Ghana, ensuring authenticity and quality.'
    ],
    usage: [
      'Drizzle over fresh fruits or yogurt for a tropical twist.',
      'Sweeten smoothies and cocktails to elevate your beverages.',
      'Use in marinades or dressings for a hint of fruity sweetness.',
      'Perfect as a standalone spread on warm toast or biscuits.'
    ],
    whyUs: [
      'Uncompromised Quality: 100% pure and unprocessed, retaining its natural enzymes and nutrients.',
      'Sustainably Sourced: Supporting local beekeepers and promoting environmental stewardship.',
      'Flavorful Versatility: A unique honey that pairs well with both sweet and savory dishes.'
    ],
    priceModifiers: {
      sachet: 40,
      'gallon-4.5l': 100,
      'gallon-2.5l': 70,
      'bottle-1l': 50,
      'bottle-500ml': 40,
      'bottle-250ml': 20
    }
  },
  acacia: {
    id: 'acacia',
    name: 'Acacia Honey',
    image: '/assets/cloud/david-clode-jJWBM15E1AA-unsplash_nwqsmc.jpg',
    subtitle: 'Pure Elegance, Pure Honey',
    description: 'Our Acacia Honey, made from the blossoms of acacia trees, is loved for its light texture and delicate floral notes. It’s the perfect companion for teas, pastries, and gourmet recipes. A favorite for its clarity and smooth taste, it’s honey refined by nature.',
    features: [
      'Delicate Floral Flavor: Known for its mild, crisp taste with subtle floral notes, it offers a lighter sweetness than other varieties.',
      'High-Quality Purity: Naturally crystal-clear and refined, this honey is one of the purest forms of honey you can find.',
      'Nutrient-Rich: Packed with antioxidants, it supports healthy digestion and boosts the immune system.'
    ],
    usage: [
      'Use as a sweetener in teas, coffee, or herbal infusions for a more delicate flavor.',
      'Drizzle over oatmeal, granola, or fresh fruit for a gentle touch of sweetness.',
      'Perfect for mixing into salad dressings or yogurt for a balanced, natural sweetness.',
      'Apply as a skin mask for its moisturizing and soothing properties.'
    ],
    whyUs: [
      '100% Unprocessed: Our Acacia Honey is completely pure, with no additives or preservatives, ensuring the highest quality.',
      'Sustainably Sourced: sourced by local beekeepers who focus on sustainable practices, supporting the ecosystem and community development.',
      'Versatile and Pure: Ideal for daily use in various recipes or as a natural sweetener for health-conscious individuals.'
    ],
    priceModifiers: {
      sachet: 50,
      'gallon-4.5l': 120,
      'gallon-2.5l': 80,
      'bottle-1l': 60,
      'bottle-500ml': 50,
      'bottle-250ml': 30
    }
  },
  cashew: {
    id: 'cashew',
    name: 'Cashew Honey',
    image: '/assets/cloud/Gemini_Generated_Image_vdyzfzvdyzfzvdyz_qvgtew.png',
    subtitle: 'Nutty Sweet Perfection',
    description: 'Produced from the flowers of cashew trees, our Cashew Honey offers a unique nutty aroma and a rich golden hue. Ideal for drizzling over yogurt, bread, or even cheeses, this honey is a delightful addition to your culinary adventures.',
    features: [
      'Nutty and Sweet: Cashew Honey stands out for its mild nutty notes, delivering a warm and slightly caramelized sweetness.',
      'Rich in Nutrients: Packed with minerals like magnesium, potassium, and vitamins, this honey provides a healthy energy boost.',
      'Distinct Flavor: Perfect for those who love honey with an extra depth of flavor, Cashew Honey offers a refreshing change from the more traditional honey varieties.'
    ],
    usage: [
      'Perfect for drizzling over desserts like cakes, ice cream, or roasted nuts to enhance the flavor.',
      'Mix into smoothies or protein shakes for an energizing boost.',
      'Add to your morning cereal, porridge, or toast for a healthy start to your day.',
      'Use in baking as a natural sweetener that adds a unique nutty flavor.'
    ],
    whyUs: [
      'Uncompromised Purity: Like all our honeys, Cashew Honey is 100% pure and unprocessed, maintaining all of its natural nutrients.',
      'Sustainably Sourced: Collected by local beekeepers from cashew blossoms, supporting both the environment and the local economy.',
      'Unique Flavor: Its nutty undertones offer a distinctive alternative to traditional honey, making it perfect for adventurous palates.'
    ],
    priceModifiers: {
      sachet: 40,
      'gallon-4.5l': 100,
      'gallon-2.5l': 70,
      'bottle-1l': 50,
      'bottle-500ml': 40,
      'bottle-250ml': 20
    }
  }
};

const SIZES = [
  {
    id: 'sachet',
    name: 'Honey Sachet Box',
    basePrice: 225.00,
    category: 'sachet',
    image: '/assets/cloud/Sachet_j7a69r.jpg',
    spec: 'Box of 30'
  },
  {
    id: 'gallon-4.5l',
    name: '4.5L Honey Gallon',
    basePrice: 300.00,
    category: 'gallon',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg',
    spec: '4.5 Liters'
  },
  {
    id: 'gallon-2.5l',
    name: '2.5L Honey Gallon',
    basePrice: 170.00,
    category: 'gallon',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg',
    spec: '2.5 Liters'
  },
  {
    id: 'bottle-1l',
    name: '1L Honey Bottle',
    basePrice: 80.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg',
    spec: '1000 ml'
  },
  {
    id: 'bottle-500ml',
    name: '500ml Honey Bottle',
    basePrice: 45.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg',
    spec: '500 ml'
  },
  {
    id: 'bottle-250ml',
    name: '250ml Honey Bottle',
    basePrice: 25.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg',
    spec: '250 ml'
  }
];

export default function ProductsPage() {
  const router = useRouter();
  const { products, addToCart, setCartOpen } = useCart();
  
  const carouselTrackRef = useRef(null);

  // Live Google Reviews State & Carousel Logic
  const DEFAULT_REVIEWS = [
    { id: '1', name: 'Guy Hawkins', text: 'Impressed by the professionalism and attention to detail. Purest organic honey in Ghana.', rating: 5, relativeTime: '2 weeks ago' },
    { id: '2', name: 'Karla Lynn', text: 'A seamless experience from start to finish. Highly recommend their specialty honey!', rating: 5, relativeTime: '1 month ago' },
    { id: '3', name: 'Jane Cooper', text: 'Reliable and trustworthy. Made my wellness routine so much easier!', rating: 5, relativeTime: '3 months ago' }
  ];

  const [googleReviews, setGoogleReviews] = useState(DEFAULT_REVIEWS);
  const [googleRating] = useState(5.0);
  const [totalGoogleReviews, setTotalGoogleReviews] = useState(58);

  const reviewsTrackRef = useRef(null);

  const scrollReviews = (direction) => {
    if (reviewsTrackRef.current) {
      const cardWidth = 344;
      reviewsTrackRef.current.scrollBy({
        left: direction === 'prev' ? -cardWidth : cardWidth,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    async function fetchReviews() {
      try {
        const res = await fetch('/api/google-reviews');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.reviews && data.reviews.length > 0) {
            setGoogleReviews(data.reviews);
            if (data.totalReviews) setTotalGoogleReviews(data.totalReviews);
          }
        }
      } catch (err) {
        console.error('Error loading Google Reviews:', err);
      }
    }
    fetchReviews();
  }, []);

  const scrollCarousel = (direction) => {
    if (carouselTrackRef.current) {
      const scrollAmount = 340; // Card width + gap
      carouselTrackRef.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // State for filtering & searching
  const [activeTab, setActiveTab] = useState('multifloral');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInputValue, setSearchInputValue] = useState('');
  
  // Honey Matchmaker Quiz State
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState({ flavor: '', use: '', benefit: '' });
  const [resultProduct, setResultProduct] = useState(null);

  // Bulk Supply Quote Modal State
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({ name: '', company: '', email: '', phone: '', volume: '', message: '' });
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkSuccess, setBulkSuccess] = useState(false);

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setBulkLoading(true);
    try {
      const res = await fetch('/api/bulk-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bulkForm),
      });
      if (res.ok) {
        setBulkSuccess(true);
        setBulkForm({ name: '', company: '', email: '', phone: '', volume: '', message: '' });
      } else {
        alert('Something went wrong. Please try again.');
      }
    } catch (err) {
      alert('Network error. Please try again later.');
    } finally {
      setBulkLoading(false);
    }
  };

  // Accordion active toggles in Sidebar
  const [accordionActive, setAccordionActive] = useState({
    newArrival: true,
    bestSeller: false,
    onDiscount: false
  });
  
  // Recommendations slider index
  const viewportRef = useRef(null);

  // Testimonial carousel index
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  
  // Inject and cleanup the light theme body class
  useEffect(() => {
    document.body.classList.add('theme-light-shop');
    return () => {
      document.body.classList.remove('theme-light-shop');
    };
  }, []);

  // Compute category product counts based on SIZES
  const sachetCount = SIZES.filter(s => s.category === 'sachet').length;
  const gallonCount = SIZES.filter(s => s.category === 'gallon').length;
  const bottleCount = SIZES.filter(s => s.category === 'bottle').length;
  const specialtyCount = 1; // 500ml premium bottle is the Specialty Jar size

  // Deep search logic for anything about the honey
  const filteredCarouselProducts = Object.values(products || PRODUCTS).filter((product) => {
    if (product.isActive === false || (product.id && product.id.includes('test'))) return false;
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();

    if (product.name.toLowerCase().includes(query) || (product.spec && product.spec.toLowerCase().includes(query))) return true;

    const matchesHoneyType = Object.values(HONEY_TYPES).some((type) => {
      const textToSearch = [
        type.name,
        type.subtitle,
        type.description,
        ...(type.features || []),
        ...(type.usage || []),
        ...(type.whyUs || [])
      ].join(' ').toLowerCase();
      return textToSearch.includes(query);
    });

    return matchesHoneyType;
  });

  const filteredMonofloralTypes = Object.values(HONEY_TYPES).filter((type) => {
    if (type.id === 'multifloral') return false;
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    const textToSearch = [
      type.name,
      type.subtitle,
      type.description,
      ...(type.features || []),
      ...(type.usage || []),
      ...(type.whyUs || [])
    ].join(' ').toLowerCase();
    
    return textToSearch.includes(query);
  });

  // Action Handlers
  const handleAddToCart = (productId, customProduct) => {
    addToCart(productId, customProduct);
    setCartOpen(true);
  };


  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInputValue);
  };

  const handleQuizSubmit = (finalAnswers) => {
    const { flavor, use, benefit } = finalAnswers;
    let recommendedId = 'bottle-1l'; // fallback default
    
    if (benefit === 'relaxation') {
      recommendedId = 'acacia';
    } else if (benefit === 'immunity') {
      recommendedId = (flavor === 'herbal') ? 'moringa' : 'neem';
    } else if (benefit === 'digestion') {
      recommendedId = 'baobab';
    } else if (benefit === 'energy') {
      recommendedId = (use === 'cooking') ? 'mango' : 'cashew';
    } else {
      // Match by flavor/use fallback
      if (flavor === 'sweet') {
        recommendedId = 'bottle-500ml';
      } else if (flavor === 'tropical') {
        recommendedId = 'mango';
      } else if (flavor === 'woody') {
        recommendedId = 'baobab';
      } else {
        recommendedId = 'moringa';
      }
    }
    
    setResultProduct((products && products[recommendedId]) || PRODUCTS[recommendedId] || PRODUCTS['bottle-1l']);
    setQuizStep(4); // Show Result Step
  };


  const toggleAccordion = (section) => {
    setAccordionActive(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Recommendations data (Subset of best products)
  const recommendationProducts = [
    (products && products['gallon-2.5l']) || PRODUCTS['gallon-2.5l'],
    (products && products['bottle-1l']) || PRODUCTS['bottle-1l'],
    (products && products['sachet']) || PRODUCTS['sachet']
  ].filter(Boolean);

  const handlePrevRec = () => {
    if (viewportRef.current) {
      viewportRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const handleNextRec = () => {
    if (viewportRef.current) {
      viewportRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 1. Page Hero Banner */}
      <PageHero 
        title="OUR PRODUCTS" 
        breadcrumbs="Products" 
        tagline="Halal Certified · Ghana FDA Certified · Ghana Standards Authority Certified · Operating across Ghana since 2022"
        className="products-hero theme-dark-section" 
      />

      {/* 2. White Background Main Content Section */}
      <section className="shop-main-content">
        <div className="container">
          
          {/* Subheader: Title and Controls */}
          <div className="shop-subheader" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '40px', justifyContent: 'center' }}>
            <div className="pixel-controls-row" style={{ justifyContent: 'center' }}>
              <div className="pixel-filter-pills">
                <button 
                  className={`pixel-filter-pill ${activeTab === 'multifloral' ? 'active' : ''}`}
                  onClick={() => setActiveTab('multifloral')}
                >
                  Multifloral Honey
                </button>
                <button 
                  className={`pixel-filter-pill ${activeTab === 'monofloral' ? 'active' : ''}`}
                  onClick={() => setActiveTab('monofloral')}
                >
                  Monofloral Honey
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="pixel-search-wrapper">
                <input 
                  type="text" 
                  placeholder="Search by word or phrase..." 
                  value={searchInputValue}
                  onChange={(e) => setSearchInputValue(e.target.value)}
                />
                <button type="submit" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94a3b8' }}>
                  <i className="fas fa-search"></i>
                </button>
              </form>
            </div>
          </div>



          {/* Honey Matchmaker Quiz Modal */}
          {quizOpen && (
            <div className="matchmaker-modal-overlay">
              <div className="matchmaker-modal-card animate-scale-up">
                <button className="matchmaker-close-btn" onClick={() => setQuizOpen(false)} aria-label="Close Quiz">
                  <i className="fas fa-xmark"></i>
                </button>
                
                <div className="matchmaker-progress-bar-wrapper">
                  <div className="matchmaker-progress-bar-track">
                    <div 
                      className="matchmaker-progress-bar-thumb" 
                      style={{ width: `${(quizStep / 4) * 100}%` }}
                    ></div>
                  </div>
                  <span className="matchmaker-step-indicator">Step {quizStep} of 3</span>
                </div>

                {quizStep === 1 && (
                  <div className="matchmaker-step-content animate-fade-in">
                    <h3 className="matchmaker-question">1. Select your preferred flavor profile:</h3>
                    <div className="matchmaker-options-grid">
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.flavor === 'sweet' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, flavor: 'sweet' })); setQuizStep(2); }}
                      >
                        <i className="fas fa-droplet matchmaker-icon"></i>
                        <div className="text">
                          <strong>Sweet &amp; Mild</strong>
                          <span>Light, classic, floral nectar</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.flavor === 'herbal' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, flavor: 'herbal' })); setQuizStep(2); }}
                      >
                        <i className="fas fa-leaf matchmaker-icon"></i>
                        <div className="text">
                          <strong>Herbal &amp; Rich</strong>
                          <span>Bold, deep, medicinal botanicals</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.flavor === 'woody' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, flavor: 'woody' })); setQuizStep(2); }}
                      >
                        <i className="fas fa-tree matchmaker-icon"></i>
                        <div className="text">
                          <strong>Woody &amp; Earthy</strong>
                          <span>Caramelized, dark, robust forest tones</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.flavor === 'tropical' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, flavor: 'tropical' })); setQuizStep(2); }}
                      >
                        <i className="fas fa-lemon matchmaker-icon"></i>
                        <div className="text">
                          <strong>Tropical &amp; Zesty</strong>
                          <span>Fruity, tangy, seasonal blossoms</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {quizStep === 2 && (
                  <div className="matchmaker-step-content animate-fade-in">
                    <h3 className="matchmaker-question">2. How do you intend to use the honey?</h3>
                    <div className="matchmaker-options-grid">
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.use === 'wellness' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, use: 'wellness' })); setQuizStep(3); }}
                      >
                        <i className="fas fa-spoon matchmaker-icon"></i>
                        <div className="text">
                          <strong>Direct spoonful / Wellness</strong>
                          <span>Direct ingestion for health routine</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.use === 'tea' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, use: 'tea' })); setQuizStep(3); }}
                      >
                        <i className="fas fa-mug-hot matchmaker-icon"></i>
                        <div className="text">
                          <strong>Teas &amp; Beverages</strong>
                          <span>Perfect sweetener that blends smoothly</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.use === 'cooking' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, use: 'cooking' })); setQuizStep(3); }}
                      >
                        <i className="fas fa-fire-burner matchmaker-icon"></i>
                        <div className="text">
                          <strong>Baking &amp; Glazes</strong>
                          <span>Culinary pairings and roasting glazes</span>
                        </div>
                      </div>
                      <div 
                        className={`matchmaker-option-pill ${quizAnswers.use === 'skincare' ? 'active' : ''}`}
                        onClick={() => { setQuizAnswers(prev => ({ ...prev, use: 'skincare' })); setQuizStep(3); }}
                      >
                        <i className="fas fa-sparkles matchmaker-icon"></i>
                        <div className="text">
                          <strong>Skincare &amp; Healing</strong>
                          <span>Face masks, burns, or topical remedy</span>
                        </div>
                      </div>
                    </div>
                    <button className="matchmaker-back-btn" onClick={() => setQuizStep(1)}>
                      <i className="fas fa-arrow-left"></i> Back to Step 1
                    </button>
                  </div>
                )}

                {quizStep === 3 && (
                  <div className="matchmaker-step-content animate-fade-in">
                    <h3 className="matchmaker-question">3. What is your primary wellness goal?</h3>
                    <div className="matchmaker-options-grid">
                      <div 
                        className="matchmaker-option-pill"
                        onClick={() => {
                          const finalAnswers = { ...quizAnswers, benefit: 'immunity' };
                          setQuizAnswers(finalAnswers);
                          handleQuizSubmit(finalAnswers);
                        }}
                      >
                        <i className="fas fa-shield-halved matchmaker-icon"></i>
                        <div className="text">
                          <strong>Immune System Support</strong>
                          <span>Antioxidant defense &amp; cold remedy</span>
                        </div>
                      </div>
                      <div 
                        className="matchmaker-option-pill"
                        onClick={() => {
                          const finalAnswers = { ...quizAnswers, benefit: 'digestion' };
                          setQuizAnswers(finalAnswers);
                          handleQuizSubmit(finalAnswers);
                        }}
                      >
                        <i className="fas fa-seedling matchmaker-icon"></i>
                        <div className="text">
                          <strong>Digestive &amp; Gut Health</strong>
                          <span>Soothing enzymes and natural fibers</span>
                        </div>
                      </div>
                      <div 
                        className="matchmaker-option-pill"
                        onClick={() => {
                          const finalAnswers = { ...quizAnswers, benefit: 'energy' };
                          setQuizAnswers(finalAnswers);
                          handleQuizSubmit(finalAnswers);
                        }}
                      >
                        <i className="fas fa-bolt matchmaker-icon"></i>
                        <div className="text">
                          <strong>Natural Energy Boost</strong>
                          <span>Clean carbohydrates, quick stamina</span>
                        </div>
                      </div>
                      <div 
                        className="matchmaker-option-pill"
                        onClick={() => {
                          const finalAnswers = { ...quizAnswers, benefit: 'relaxation' };
                          setQuizAnswers(finalAnswers);
                          handleQuizSubmit(finalAnswers);
                        }}
                      >
                        <i className="fas fa-moon matchmaker-icon"></i>
                        <div className="text">
                          <strong>Relaxation &amp; Sleep</strong>
                          <span>Calming body before bed</span>
                        </div>
                      </div>
                    </div>
                    <button className="matchmaker-back-btn" onClick={() => setQuizStep(2)}>
                      <i className="fas fa-arrow-left"></i> Back to Step 2
                    </button>
                  </div>
                )}

                {quizStep === 4 && resultProduct && (
                  <div className="matchmaker-result-content animate-fade-in">
                    <span className="matchmaker-result-badge">Your Honey Match</span>
                    <h3 className="matchmaker-result-title">We found your perfect match!</h3>
                    
                    <div className="matchmaker-result-card">
                      <div className="result-card-left">
                        <img 
                          src={resultProduct.image} 
                          alt={resultProduct.name} 
                          className="result-image"
                          onError={(e) => { e.target.src = 'https://placehold.co/300x300/141006/ffa200?text=Premium+Honey'; }}
                        />
                      </div>
                      <div className="result-card-right">
                        <h4>{resultProduct.name}</h4>
                        <div className="result-card-meta">
                          <span className="result-card-category">{resultProduct.category}</span>
                          <span className="result-card-spec">{resultProduct.spec}</span>
                        </div>
                        <p className="result-card-desc">
                          {resultProduct.id === 'acacia' && "Acacia Honey is sweet, mild, and slow to crystallize. Ideal for teas and evening relaxation."}
                          {resultProduct.id === 'moringa' && "Moringa Honey combines rich, herbal forest nectars with organic moringa leaf properties for ultimate immune defense."}
                          {resultProduct.id === 'neem' && "Neem Honey is deep, dark, and highly medicinal. Formulated for direct spoonful wellness and skin healing."}
                          {resultProduct.id === 'baobab' && "Baobab Honey is caramelized and earthy, providing high dietary fiber and active digestive enzymes."}
                          {resultProduct.id === 'mango' && "Mango Honey is tangy and sweet, delivering rapid natural glycogen for stamina and morning beverages."}
                          {resultProduct.id === 'cashew' && "Cashew Honey has light tropical undertones and active enzymes that enhance metabolism and roast glazes."}
                          {resultProduct.id.includes('bottle') && "Our pure multifloral honey offers a balanced flavor and versatile daily uses."}
                          {resultProduct.id === 'sachet' && "Convenient and portable multifloral honey sachets for sweetness on the go."}
                        </p>
                        <div className="result-card-price">GHS {resultProduct.price.toFixed(2)}</div>
                      </div>
                    </div>

                    <div className="matchmaker-result-actions">
                      <button 
                        className="matchmaker-add-btn"
                        onClick={() => {
                          addToCart(resultProduct.id);
                          setQuizOpen(false);
                          setCartOpen(true);
                        }}
                      >
                        Add Match to Cart <i className="fas fa-cart-plus"></i>
                      </button>
                      <button 
                        className="matchmaker-restart-btn"
                        onClick={() => {
                          setQuizStep(1);
                          setQuizAnswers({ flavor: '', use: '', benefit: '' });
                          setResultProduct(null);
                        }}
                      >
                        Retake Quiz <i className="fas fa-rotate-right"></i>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bulk Supply Quote Modal */}
          {bulkModalOpen && (
            <div className="matchmaker-modal-overlay" style={{ zIndex: 10000 }}>
              <div className="matchmaker-modal-card animate-scale-up" style={{ maxWidth: '560px', padding: '40px', color: '#141006' }}>
                <button className="matchmaker-close-btn" onClick={() => { setBulkModalOpen(false); setBulkSuccess(false); }} aria-label="Close Modal" style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#141006' }}>
                  <i className="fas fa-xmark"></i>
                </button>

                {bulkSuccess ? (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(255,162,0,0.1)',
                      border: '2px solid #ffa200',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 24px auto'
                    }}>
                      <span style={{ fontSize: '32px', color: '#ffa200', fontWeight: 'bold' }}>✓</span>
                    </div>
                    <h3 style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: "'Tango Sans', sans-serif", color: '#141006', marginBottom: '12px', textTransform: 'uppercase' }}>
                      Request Received
                    </h3>
                    <p style={{ fontSize: '0.98rem', color: '#5d5a4f', lineHeight: '1.6', margin: '0 0 24px 0', fontFamily: "'Poppins', sans-serif" }}>
                      Thank you! Your inquiry has been forwarded to our procurement and accounts team. We will review your specifications and email you an invoice or quote within 24 hours.
                    </p>
                    <button 
                      onClick={() => { setBulkModalOpen(false); setBulkSuccess(false); }}
                      style={{
                        backgroundColor: '#141006',
                        color: '#ffffff',
                        border: 'none',
                        padding: '12px 30px',
                        borderRadius: '10px',
                        fontWeight: '600',
                        fontFamily: "'Poppins', sans-serif",
                        cursor: 'pointer'
                      }}
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: "'Tango Sans', sans-serif", color: '#141006', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Request Bulk Quote
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: '#5d5a4f', lineHeight: '1.5', margin: '0 0 28px 0', fontFamily: "'Poppins', sans-serif" }}>
                      Provide your organization details and volume requirements below. Our team will prepare a formal invoice/pricing sheet.
                    </p>

                    <form onSubmit={handleBulkSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Contact Name</label>
                          <input 
                            type="text" 
                            required 
                            value={bulkForm.name}
                            onChange={(e) => setBulkForm({ ...bulkForm, name: e.target.value })}
                            placeholder="e.g. Daniel Mensah"
                            style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", boxSizing: 'border-box' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Company / Organization</label>
                          <input 
                            type="text" 
                            required 
                            value={bulkForm.company}
                            onChange={(e) => setBulkForm({ ...bulkForm, company: e.target.value })}
                            placeholder="e.g. Accra Bakeries Ltd"
                            style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Email Address</label>
                          <input 
                            type="email" 
                            required 
                            value={bulkForm.email}
                            onChange={(e) => setBulkForm({ ...bulkForm, email: e.target.value })}
                            placeholder="e.g. buyer@company.com"
                            style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", boxSizing: 'border-box' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Phone Number</label>
                          <input 
                            type="tel" 
                            required 
                            value={bulkForm.phone}
                            onChange={(e) => setBulkForm({ ...bulkForm, phone: e.target.value })}
                            placeholder="e.g. +233 24 000 0000"
                            style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Estimated Volume & Container Size</label>
                        <input 
                          type="text" 
                          required 
                          value={bulkForm.volume}
                          onChange={(e) => setBulkForm({ ...bulkForm, volume: e.target.value })}
                          placeholder="e.g. 500 Litres in 25L Jerricans"
                          style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", boxSizing: 'border-box' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#71717a', marginBottom: '6px' }}>Additional Specifications / Destination</label>
                        <textarea 
                          rows="3"
                          value={bulkForm.message}
                          onChange={(e) => setBulkForm({ ...bulkForm, message: e.target.value })}
                          placeholder="Please detail packaging, certification requirements, or port of destination for export requests..."
                          style={{ width: '100%', padding: '12px', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '14px', fontFamily: "'Poppins', sans-serif", resize: 'vertical', boxSizing: 'border-box' }}
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={bulkLoading}
                        style={{
                          backgroundColor: '#ffa200',
                          color: '#000000',
                          border: 'none',
                          padding: '14px',
                          borderRadius: '10px',
                          fontWeight: '700',
                          fontFamily: "'Poppins', sans-serif",
                          fontSize: '15px',
                          cursor: 'pointer',
                          marginTop: '10px',
                          transition: 'opacity 0.2s ease'
                        }}
                      >
                        {bulkLoading ? 'Submitting request...' : 'Submit Quote Request'}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Modern Hero Section moved to top */}

          {/* Shop Tabs removed as they are now in the controls row above */}

          {activeTab === 'multifloral' ? (
            <div className="multifloral-section">
              {/* Multifloral Split Section */}
              <div className="multifloral-hero-split">
                <div className="multifloral-text-content">
                  <h2 className="multifloral-split-title">Experience the Symphony of Nature</h2>
                  <p className="multifloral-split-subtext">
                    A symphony of nectar sourced from diverse wildflowers, our Multifloral Honey embodies the rich biodiversity of Ghana. Each drop captures the unique taste and aroma of our untouched landscapes, offering a versatile flavor profile perfect for sweetening beverages, drizzling over pancakes, or enhancing your health routines. Sustainably harvested and 100% unprocessed, this honey is nature's gift to your table.
                  </p>
                </div>
                <div className="multifloral-image-content">
                  <img src="/assets/cloud/Gemini_Generated_Image_vdyzfzvdyzfzvdyz_qvgtew.png" alt="Multifloral Honey" />
                </div>
              </div>

              {/* Multifloral Feature Cards */}
              <div className="multifloral-features-grid">
                <div className="feature-card">
                  <div className="feature-icon-wrapper"><i className="fas fa-shield-heart"></i></div>
                  <h3>Diverse Nutritional Benefits</h3>
                  <p>Multifloral honey is rich in vitamins, minerals, and antioxidants, offering an immunity boost with every spoonful.</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon-wrapper"><i className="fas fa-leaf"></i></div>
                  <h3>Taste the Wild</h3>
                  <p>Every drop is a reflection of the seasonal wildflowers, providing a distinct, dynamic flavor that changes subtly throughout the year.</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon-wrapper"><i className="fas fa-seedling"></i></div>
                  <h3>Sustainably Sourced</h3>
                  <p>Our beekeepers use eco-friendly methods, ensuring the preservation of bees and their habitats.</p>
                </div>
              </div>


              {/* Bulk Honey Supply CTA Section (Alternative Design) */}
              <div className="bulk-supply-section" style={{
                backgroundColor: '#faf9f5',
                color: '#141006',
                borderRadius: '24px',
                padding: '50px',
                marginTop: '60px',
                marginBottom: '40px',
                border: '1px solid rgba(255, 162, 0, 0.3)',
                display: 'grid',
                gridTemplateColumns: '0.8fr 1.2fr',
                gap: '50px',
                alignItems: 'center',
                boxShadow: '0 10px 30px rgba(20, 16, 6, 0.04)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div className="bulk-left" style={{
                  borderRight: '1px solid rgba(20, 16, 6, 0.1)',
                  paddingRight: '40px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '24px'
                }}>
                  <div>
                    <h4 style={{ margin: '0 0 14px 0', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: '#ffa200', fontWeight: '800' }}>
                      Certified Quality Standards
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {['Halal Certified', 'Ghana FDA Certified', 'Ghana Standards Authority'].map((cert, index) => (
                        <span key={index} style={{
                          backgroundColor: '#ffffff',
                          color: '#5d5a4f',
                          fontSize: '11.5px',
                          fontWeight: '600',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid rgba(20,16,6,0.08)'
                        }}>
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ margin: '0 0 14px 0', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: '#ffa200', fontWeight: '800' }}>
                      Available Container Sizes
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {['250ml & 500ml Jars', '1L, 2.5L & 4.5L Gallons', '25L & 50L Jerricans', '250L Drums & IBCs'].map((size, index) => (
                        <div key={index} style={{ fontSize: '13px', fontWeight: '500', color: '#4a4a42', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#ffa200', fontWeight: '800' }}>✓</span> {size}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{ fontSize: '11px', color: '#8a887a', lineHeight: '1.5', margin: 0 }}>
                    * Fully documented for industrial procurement, local retail supply, and direct international export.
                  </div>
                </div>

                <div className="bulk-right" style={{ position: 'relative', zIndex: 2 }}>
                  <span style={{
                    display: 'inline-block',
                    backgroundColor: 'rgba(255, 162, 0, 0.1)',
                    color: '#ffa200',
                    fontSize: '11px',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    marginBottom: '16px'
                  }}>
                    Bulk Supply & Export
                  </span>
                  <h2 style={{
                    fontSize: 'clamp(28px, 3vw, 38px)',
                    fontFamily: "'Tango Sans', sans-serif",
                    fontWeight: '800',
                    color: '#141006',
                    margin: '0 0 14px 0',
                    textTransform: 'uppercase',
                    lineHeight: '1.15'
                  }}>
                    Bulk Honey Supply - Industrial & Export
                  </h2>
                  <h3 style={{
                    fontSize: '1.1rem',
                    color: '#ffa200',
                    fontFamily: "'Poppins', sans-serif",
                    fontWeight: '600',
                    margin: '0 0 16px 0'
                  }}>
                    Certified, traceable, and delivered at scale.
                  </h3>
                  <p style={{
                    fontSize: '0.94rem',
                    lineHeight: '1.65',
                    color: '#5d5a4f',
                    marginBottom: '16px',
                    fontFamily: "'Poppins', sans-serif"
                  }}>
                    The Honey Palace Africa supplies bulk raw honey to food manufacturers, pharmaceutical companies, cosmetics producers, bakeries, beverage brands, and international importers. Our honey is available in food-grade 250ml, 500ml, 1L, 2.5L, 4.5L, 25L, 50L, and 250L containers and jerricans, for retail and industrial clients. Every batch is traceable to its community of origin and tested against our quality framework.
                  </p>
                  <p style={{
                    fontSize: '0.94rem',
                    lineHeight: '1.65',
                    color: '#5d5a4f',
                    marginBottom: '16px',
                    fontFamily: "'Poppins', sans-serif"
                  }}>
                    Every batch is traceable to its community of origin, tested against our internal quality framework, and covered by our Halal, Ghana FDA, and Ghana Standards Authority certifications making us one of the very few Ghanaian honey suppliers who can meet the documentation requirements of international buyers and industrial procurement teams without delay.
                  </p>
                  <p style={{
                    fontSize: '0.94rem',
                    lineHeight: '1.65',
                    color: '#ffa200',
                    marginBottom: '24px',
                    fontFamily: "'Poppins', sans-serif",
                    fontWeight: '600'
                  }}>
                    Interested in a regular supply arrangement? We work with buyers on volume-based pricing, scheduled delivery agreements, and sample-first partnerships.
                  </p>
                  <button 
                    onClick={() => setBulkModalOpen(true)}
                    style={{
                      backgroundColor: '#141006',
                      color: '#ffffff',
                      border: 'none',
                      padding: '16px 36px',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '700',
                      fontFamily: "'Poppins', sans-serif",
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      boxShadow: '0 8px 20px rgba(20, 16, 6, 0.15)'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.backgroundColor = '#ffa200';
                      e.target.style.color = '#000000';
                      e.target.style.boxShadow = '0 12px 25px rgba(255, 162, 0, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'none';
                      e.target.style.backgroundColor = '#141006';
                      e.target.style.color = '#ffffff';
                      e.target.style.boxShadow = '0 8px 20px rgba(20, 16, 6, 0.15)';
                    }}
                  >
                    Request a Bulk Supply Quote ↗
                  </button>
                </div>
              </div>


              {/* Core Page Grid: Sidebar + Product Grid */}
              <div className="products-layout">
            
            {/* Sidebar Columns */}
            <aside className="products-sidebar">


            </aside>

            {/* Main Products Grid replaced with Carousel */}
            <main id="shop">
              <div className="carousel-container" style={{ margin: '40px 0' }}>
                <button className="carousel-btn prev" id="carousel-prev" aria-label="Previous Products" onClick={() => scrollCarousel('prev')}>
                  <i className="fas fa-chevron-left"></i>
                </button>

                <div className="carousel-track-wrapper">
                  <div className="carousel-track" ref={carouselTrackRef} id="carousel-track">
                    {filteredCarouselProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>

                <button className="carousel-btn next" id="carousel-next" aria-label="Next Products" onClick={() => scrollCarousel('next')}>
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </main>
          </div>
          </div>
          ) : (
            <div className="monofloral-section">
              {filteredMonofloralTypes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#71717a' }}>
                  <i className="fas fa-magnifying-glass" style={{ fontSize: '3rem', marginBottom: '20px', color: '#d4d4d8' }}></i>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#18181b', marginBottom: '8px' }}>No matches found</h3>
                  <p>Try clearing your search query to see all our Monofloral honey varieties.</p>
                </div>
              ) : (
                <div className="monofloral-alternating-list">
                  {filteredMonofloralTypes.map((type, index) => {
                    const isEven = index % 2 === 0;
                    return (
                      <div key={type.id} className={`monofloral-split-row ${isEven ? 'row-even' : 'row-odd'}`}>
                        {/* Text Side */}
                        <div className="monofloral-split-text">
                          <span className="cursive-accent">{type.name.split(' ')[0]}</span>
                          <h2>{type.name.toUpperCase()}</h2>
                          <p className="subtitle">{type.subtitle}</p>
                          <p className="description">{type.description}</p>
                          
                          <Link href={`/products/${type.id}`} className="read-more-btn">
                            Read More <i className="fas fa-arrow-right"></i>
                          </Link>
                        </div>

                        {/* Image Side */}
                        <div className="monofloral-split-image">
                          <div className={`blob-shape blob-${index % 3}`}>
                            <img src={type.image || PRODUCTS['bottle-500ml'].image} alt={type.name} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* ==========================================================================
           GOOGLE BUSINESS REVIEWS SECTION (Full Width Equal-Height Carousel)
           ========================================================================== */}
      <section className="reviews-section section-padding" style={{ backgroundColor: 'var(--clr-gold)', position: 'relative', marginBottom: '60px' }} data-theme="gold">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              backgroundColor: 'rgba(255, 255, 255, 0.9)', 
              padding: '6px 16px', 
              borderRadius: '30px', 
              fontSize: '0.85rem', 
              fontWeight: '700', 
              color: '#141006',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              marginBottom: '16px'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Verified Google Business Profile • {googleRating} ★ ({totalGoogleReviews}+ Reviews)</span>
            </div>
            <h2 style={{ fontSize: '2.5rem', fontFamily: "'Tango Sans', sans-serif", color: '#18181b', marginBottom: '16px' }}>Transformative Client Experiences</h2>
            <p style={{ color: '#18181b', fontSize: '1.1rem' }}>Hear directly from honey lovers, health enthusiasts, and commercial partners on Google.</p>
          </div>

          {/* Carousel Track Container */}
          <div style={{ position: 'relative', padding: '0 24px' }}>
            
            {/* Left Nav Button */}
            <button 
              onClick={() => scrollReviews('prev')}
              aria-label="Previous reviews"
              style={{
                position: 'absolute',
                left: '0px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#141006',
                color: '#ffa200',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                transition: 'transform 0.2s ease'
              }}
            >
              <i className="fas fa-chevron-left"></i>
            </button>

            {/* Carousel Scroll Track */}
            <div 
              ref={reviewsTrackRef}
              style={{
                display: 'flex',
                gap: '24px',
                overflowX: 'auto',
                scrollBehavior: 'smooth',
                padding: '10px 4px 30px 4px',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {googleReviews.map((rev) => {
                const isLongText = rev.text.length > 120;
                const displayText = isLongText ? rev.text.substring(0, 115) + '...' : rev.text;

                return (
                  <div key={rev.id} className="review-card" style={{
                    minWidth: '320px',
                    maxWidth: '360px',
                    height: '290px',
                    flex: '0 0 auto',
                    backgroundColor: '#ffffff',
                    borderRadius: '20px',
                    padding: '28px',
                    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div style={{ color: '#ffb400', fontSize: '15px', display: 'flex', gap: '2px' }}>
                          {'★'.repeat(rev.rating || 5)}
                        </div>
                        <span style={{ fontSize: '12px', color: '#888', fontWeight: '600' }}>{rev.relativeTime}</span>
                      </div>
                      <p style={{ color: '#222222', fontSize: '0.92rem', lineHeight: '1.6', marginBottom: '12px', fontStyle: 'normal', fontWeight: '500' }}>
                        "{displayText}"
                      </p>
                      {isLongText && (
                        <a 
                          href="https://maps.google.com/?q=The+Honey+Palace+Africa+Accra+Ghana" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          style={{ color: '#d97706', fontWeight: '700', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          Read full review on Google ↗
                        </a>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
                      {/* Stylized User Icon Avatar */}
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: '#141006',
                        color: '#ffa200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <i className="fas fa-user-circle" style={{ fontSize: '22px' }}></i>
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#111' }}>{rev.name}</h4>
                        <span style={{ fontSize: '12px', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ color: '#34A853', fontWeight: 'bold' }}>✓</span> Google Review
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Nav Button */}
            <button 
              onClick={() => scrollReviews('next')}
              aria-label="Next reviews"
              style={{
                position: 'absolute',
                right: '0px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#141006',
                color: '#ffa200',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                transition: 'transform 0.2s ease'
              }}
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: '30px' }}>
            <a 
              href="https://maps.google.com/?q=The+Honey+Palace+Africa+Accra+Ghana" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#141006',
                color: '#ffffff',
                padding: '12px 28px',
                borderRadius: '30px',
                fontSize: '0.9rem',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                transition: 'transform 0.2s ease'
              }}
            >
              Write or Read Reviews on Google Maps ↗
            </a>
          </div>
        </div>
      </section>

      <section className="shop-main-content" style={{ paddingTop: 0 }}>
        <div className="container">

          {/* 3. Explore Our Recommendations Slider Section */}
          <div className="recommendations-section">
            <div className="recommendations-header-row">
              <h2>Explore our recommendations</h2>
              <div className="recommendations-slider-arrows">
                <button className="slider-arrow-circle" onClick={handlePrevRec} aria-label="Previous Recommendation">
                  <i className="fas fa-chevron-left"></i>
                </button>
                <button className="slider-arrow-circle" onClick={handleNextRec} aria-label="Next Recommendation">
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>

            <div className="recommendations-viewport" ref={viewportRef}>
              <div className="recommendations-grid">
                {recommendationProducts.map((product) => {
                  return (
                    <div key={`rec-${product.id}`} className="shop-product-card">
                      <div className="product-image-container">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="product-image-item"
                          onError={(e) => {
                            e.target.src = 'https://placehold.co/300x300/141006/ffa200?text=Premium+Honey';
                          }}
                        />
                      </div>

                      <div className="product-details-box">
                        <div className="product-info-top" style={{ display: 'block' }}>
                          <h3 className="product-title-text" style={{ marginBottom: '4px' }}>{product.name}</h3>
                        </div>
                        
                        <div className="product-meta-row" style={{ marginBottom: '12px' }}>
                          <div className="rating-stars-gold">
                            <i className="fas fa-star"></i>
                            <span style={{ fontWeight: '700', color: '#18181b', marginLeft: '2px' }}>5.0</span>
                          </div>
                          <span>({product.spec})</span>
                        </div>

                        <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                          <span className="product-price-text">GHS {product.price.toFixed(2)}</span>
                        </div>

                        <div className="product-buttons-row" style={{ display: 'flex', width: '100%' }}>
                          <button 
                            className="product-btn-solid"
                            style={{ width: '100%' }}
                            onClick={() => handleAddToCart(product.id)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Promo Banner Section */}
          <PromoBanner />

        </div>
      </section>
    </>
  );
}
