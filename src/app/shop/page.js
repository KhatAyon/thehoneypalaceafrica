'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart, PRODUCTS } from '@/context/CartContext';
import PromoBanner from '@/components/PromoBanner';
import PageHero from '@/components/PageHero';
import './shop.css';

const HONEY_TYPES = {
  multifloral: {
    id: 'multifloral',
    name: 'Multifloral Honey',
    description: 'Our pure, wild-sourced multifloral honey is sourced from various medicinal tree blossoms across Africa, offering a balanced, rich flavor that is perfect for daily wellness and general sweetening.',
    priceModifiers: {
      sachet: 0,
      'gallon-4.5l': 0,
      'gallon-2.5l': 0,
      'bottle-1l': 0,
      'bottle-500ml': 0,
      'bottle-250ml': 0
    }
  },
  acacia: {
    id: 'acacia',
    name: 'Acacia Honey',
    image: '/assets/cloud/david-clode-jJWBM15E1AA-unsplash_nwqsmc.jpg',
    description: 'Acacia Honey is exceptionally light, sweet, and slow to crystallize. Sourced from organic acacia tree blossoms, it provides a mild flavor that is ideal for sweetening teas, beverages, and evening relaxation.',
    priceModifiers: {
      sachet: 50,
      'gallon-4.5l': 120,
      'gallon-2.5l': 80,
      'bottle-1l': 60,
      'bottle-500ml': 50,
      'bottle-250ml': 30
    }
  },
  moringa: {
    id: 'moringa',
    name: 'Moringa Honey',
    description: 'Infused with the natural benefits of organic moringa leaf properties, this rich, herbal forest nectar helps boost immunity, provides active antioxidants, and supports overall vitality.',
    priceModifiers: {
      sachet: 45,
      'gallon-4.5l': 110,
      'gallon-2.5l': 75,
      'bottle-1l': 55,
      'bottle-500ml': 45,
      'bottle-250ml': 25
    }
  },
  neem: {
    id: 'neem',
    name: 'Neem Honey',
    image: '/assets/cloud/a-branch-of-neem-tree-leaves-natural-medicine-2024-09-23-04-05-49-utc-scaled_ft4ayi.jpg',
    description: 'Neem Honey is deep, dark, and highly medicinal. Sourced from wild neem blossoms, it is traditionally used for direct spoonful wellness routines, digestive support, and topical skin remedies.',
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
    description: 'Baobab Honey is caramelized, woody, and earthy. It offers high dietary fiber and active digestive enzymes, making it a great natural digestif and gut-health support.',
    priceModifiers: {
      sachet: 50,
      'gallon-4.5l': 120,
      'gallon-2.5l': 80,
      'bottle-1l': 60,
      'bottle-500ml': 50,
      'bottle-250ml': 30
    }
  },
  mango: {
    id: 'mango',
    name: 'Mango Honey',
    description: 'Tangy, sweet, and bursting with tropical floral notes. Mango Honey delivers rapid natural glycogen for sustained stamina, perfect for pre-workout energy or a refreshing breakfast glaze.',
    priceModifiers: {
      sachet: 40,
      'gallon-4.5l': 100,
      'gallon-2.5l': 70,
      'bottle-1l': 50,
      'bottle-500ml': 40,
      'bottle-250ml': 20
    }
  },
  cashew: {
    id: 'cashew',
    name: 'Cashew Honey',
    description: 'Featuring light tropical undertones and active metabolic enzymes, Cashew Honey is a versatile culinary pairing, enhancing baking glazes, marinades, and gourmet cooking.',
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
    id: 'gallon-25l',
    name: '25L Honey Gallon',
    basePrice: 1380.00,
    regularPrice: 1500.00,
    discountPercent: 8,
    category: 'gallon',
    image: '/assets/cloud/gallon-25l.jpg',
    spec: '25 Liters • 8% OFF'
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

const DEFAULT_SHOP_BUNDLES = [
  {
    id: 'pkg-xmas-artisanal-duo',
    name: 'The Artisanal Duo',
    badge: '10% OFF • Save ₵13.50',
    description: 'Special artisan honey pairing featuring our signature Premium 500ml Jar and Hexagonal Premium 380ml Jar.',
    package_price: 121.50,
    regular_total: 135.00,
    savings: 13.50,
    discount_percent: 10,
    inStock: true,
    availableStock: 25,
    items: [
      { product_name: 'Premium 500ml Jar', quantity: 1, unit_price: 70, image: '/assets/cloud/jar-500ml.jpg' },
      { product_name: 'Hexagonal Premium Jar (380ml)', quantity: 1, unit_price: 65, image: '/assets/cloud/8_vpcun9.jpg' }
    ]
  },
  {
    id: 'pkg-xmas-family-value',
    name: 'Family Value Pack',
    badge: '10% OFF • Save ₵29.50',
    description: 'High-value household stock pairing a 2.5L gallon with essential family bottles.',
    package_price: 265.50,
    regular_total: 295.00,
    savings: 29.50,
    discount_percent: 10,
    inStock: true,
    availableStock: 30,
    items: [
      { product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg' },
      { product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg' },
      { product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg' }
    ]
  },
  {
    id: 'pkg-xmas-mega-family',
    name: 'The Mega Family Bundle',
    badge: '10% OFF • Save ₵59.50',
    description: 'Ultimate bulk reserve featuring 4.5L & 2.5L gallons alongside 1L & 500ml daily bottles.',
    package_price: 535.50,
    regular_total: 595.00,
    savings: 59.50,
    discount_percent: 10,
    inStock: true,
    availableStock: 15,
    items: [
      { product_name: '4.5L Honey Gallon', quantity: 1, unit_price: 300, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg' },
      { product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg' },
      { product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg' },
      { product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg' }
    ]
  },
  {
    id: 'pkg-xmas-ultimate-reserve',
    name: 'Ultimate Honey Reserve',
    badge: '10% OFF • Save ₵73',
    description: 'Complete connoisseur collection covering artisanal jars, retail bottles, and bulk commercial gallons.',
    package_price: 657.00,
    regular_total: 730.00,
    savings: 73.00,
    discount_percent: 10,
    inStock: true,
    availableStock: 10,
    items: [
      { product_name: 'Premium 500ml Jar', quantity: 1, unit_price: 70, image: '/assets/cloud/jar-500ml.jpg' },
      { product_name: 'Hexagonal Jar (380ml)', quantity: 1, unit_price: 65, image: '/assets/cloud/8_vpcun9.jpg' },
      { product_name: '4.5L Honey Gallon', quantity: 1, unit_price: 300, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg' },
      { product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg' },
      { product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg' },
      { product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg' }
    ]
  },
  {
    id: 'pkg-xmas-25l-gallon',
    name: '25L Honey Gallon (Wholesale)',
    badge: '8% OFF • Save ₵120',
    description: '25-Litre food-grade jerrican of 100% raw Ghanaian multifloral honey for commercial kitchens & bulk buyers.',
    package_price: 1380.00,
    regular_total: 1500.00,
    savings: 120.00,
    discount_percent: 8,
    inStock: true,
    availableStock: 20,
    items: [
      { product_name: '25L Honey Gallon', quantity: 1, unit_price: 1500, image: '/assets/cloud/gallon-25l.jpg' }
    ]
  }
];

export default function ShopPage() {
  // Bundles State
  const [bundles, setBundles] = useState(DEFAULT_SHOP_BUNDLES);
  const [loadingBundles, setLoadingBundles] = useState(false);

  useEffect(() => {
    async function loadBundles() {
      try {
        setLoadingBundles(true);
        const res = await fetch("/api/bundles");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.bundles) && data.bundles.length > 0) {
            setBundles(data.bundles);
          }
        }
      } catch (err) {
        console.error("Failed to load bundles:", err);
      } finally {
        setLoadingBundles(false);
      }
    }
    loadBundles();
  }, []);

  const router = useRouter();
  const { addToCart, setCartOpen, products } = useCart();

  const getProductPrice = (sizeId, basePrice) => {
    return products && products[sizeId] ? products[sizeId].price : basePrice;
  };
  
  // State for filtering & searching
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInputValue, setSearchInputValue] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery]);
  
  // Honey Matchmaker Quiz State
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState({ flavor: '', use: '', benefit: '' });
  const [resultProduct, setResultProduct] = useState(null);




  // Accordion active toggles in Sidebar
  const [accordionActive, setAccordionActive] = useState({
    newArrival: true,
    bestSeller: false,
    onDiscount: false
  });
  
  // Recommendations slider index

  
  // Inject and cleanup the light theme body class
  useEffect(() => {
    document.body.classList.add('theme-light-shop');
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      if (cat) {
        setActiveCategory(cat);
      }
    } catch (e) {}
    return () => {
      document.body.classList.remove('theme-light-shop');
    };
  }, []);

  // Combine static SIZES with any new products from the database
  const defaultShopFallback = '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg';
  const allSizes = [...SIZES];
  if (products) {
    Object.values(products).forEach(p => {
      if (p.id !== 'test-product' && !allSizes.find(s => s.id === p.id)) {
        allSizes.push({
          id: p.id,
          name: p.name || p.id,
          basePrice: p.price !== undefined ? Number(p.price) : 0,
          category: p.category || 'bottle',
          image: (p.image && typeof p.image === 'string' && p.image.trim() !== '') ? p.image : defaultShopFallback,
          spec: p.spec || ''
        });
      }
    });
  }

  // Compute category product counts based on allSizes
  const sachetCount = allSizes.filter(s => s.category === 'sachet').length;
  const gallonCount = allSizes.filter(s => s.category === 'gallon').length;
  const bottleCount = allSizes.filter(s => s.category === 'bottle').length;
  const specialtyCount = 1; // 500ml premium bottle is the Specialty Jar size

  // Filter products based on search & category selection
  const filteredSizes = allSizes.filter((size) => {
    // Hide deactivated products from inventory database
    if (products && products[size.id] && products[size.id].isActive === false) {
      return false;
    }

    // Search query matching (matches size name, spec, or any type name available for that size)
    const matchesSearch = searchQuery 
      ? size.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        size.spec.toLowerCase().includes(searchQuery.toLowerCase()) ||
        Object.values(HONEY_TYPES).some(type => 
          type.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
          type.priceModifiers[size.id] !== undefined
        )
      : true;
      
    // Category matching
    if (activeCategory === 'all') return matchesSearch;
    if (activeCategory === 'sachet') {
      return matchesSearch && size.category === 'sachet';
    }
    if (activeCategory === 'gallon') {
      return matchesSearch && size.category === 'gallon';
    }
    if (activeCategory === 'bottle') {
      return matchesSearch && size.category === 'bottle';
    }
    if (activeCategory === 'specialty') {
      // Specialty jars category shows the 500ml customizable bottle
      return matchesSearch && size.id === 'bottle-500ml';
    }
    
    return matchesSearch;
  });

  // Calculate Pagination
  const totalPages = Math.ceil(filteredSizes.length / itemsPerPage);
  const currentItems = filteredSizes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Action Handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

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



  return (
    <>
      {/* Hero Banner */}
      <PageHero title="SHOP" className="shop-hero theme-dark-section" />

      {/* 2. White Background Main Content Section */}
      <section className="shop-main-content">
        <div className="container">
          
          {/* Subheader: Title and Search Pill */}
          <div className="shop-subheader">
            <h2>Give All You Need</h2>
            <form onSubmit={handleSearchSubmit} className="shop-search-wrapper">
              <input
                type="text"
                placeholder="Search on Honey Palace..."
                className="shop-search-input"
                value={searchInputValue}
                onChange={(e) => setSearchInputValue(e.target.value)}
              />
              <button type="submit" className="shop-search-btn">
                Search
              </button>
            </form>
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

          {/* Core Page Grid: Sidebar + Product Grid */}
          <div className="shop-layout">
            
            {/* Sidebar Columns */}
            <aside className="shop-sidebar">
              {/* Honey Matchmaker Banner (Moved to Sidebar) */}
              <div className="matchmaker-sidebar-banner">
                <div className="matchmaker-sidebar-icon"><i className="fas fa-wand-magic-sparkles"></i></div>
                <h3 className="shop-matchmaker-title">Find Your Match</h3>
                <p className="shop-matchmaker-desc">Not sure which honey fits your needs? Take our 1-min quiz!</p>
                <button 
                  className="matchmaker-sidebar-btn" 
                  onClick={() => { 
                    setQuizOpen(true); 
                    setQuizStep(1); 
                    setQuizAnswers({ flavor: '', use: '', benefit: '' }); 
                    setResultProduct(null); 
                  }}
                >
                  Start Quiz
                </button>
              </div>

              <h3 className="sidebar-title">Category</h3>
              
              <ul className="category-list">
                <li 
                  className={`category-item ${activeCategory === 'bundles' ? 'active' : ''}`}
                  onClick={() => { setActiveCategory('bundles'); setSearchQuery(''); setSearchInputValue(''); }}
                  style={{ background: activeCategory === 'bundles' ? '#000000' : 'rgba(255, 162, 0, 0.08)', border: '1.5px solid #ffa200', borderRadius: '14px', marginBottom: '8px', padding: '10px 14px' }}
                >
                  <div className="category-item-left">
                    <i className="fas fa-fire" style={{ color: "#ef4444" }}></i>
                    <span style={{ fontWeight: 800, color: activeCategory === 'bundles' ? '#ffa200' : '#18181b' }}>🎄 Christmas Deals</span>
                  </div>
                  <span className="category-badge" style={{ background: "#ef4444", color: "#ffffff", fontWeight: 900 }}>{bundles.length}</span>
                </li>
                <li 
                  className={`category-item ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => { setActiveCategory('all'); setSearchQuery(''); setSearchInputValue(''); }}
                >
                  <div className="category-item-left">
                    <i className="fas fa-boxes-stacked"></i>
                    <span>All Products</span>
                  </div>
                  <span className="category-badge">{SIZES.length}</span>
                </li>

                <li 
                  className={`category-item ${activeCategory === 'sachet' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('sachet')}
                >
                  <div className="category-item-left">
                    <i className="fas fa-box-open"></i>
                    <span>Sachet Boxes</span>
                  </div>
                  <span className="category-badge" style={{ background: '#71717a' }}>{sachetCount}</span>
                </li>

                <li 
                  className={`category-item ${activeCategory === 'gallon' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('gallon')}
                >
                  <div className="category-item-left">
                    <i className="fas fa-fill-drip"></i>
                    <span>Honey Gallons</span>
                  </div>
                  <span className="category-badge" style={{ background: '#71717a' }}>{gallonCount}</span>
                </li>

                <li 
                  className={`category-item ${activeCategory === 'bottle' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('bottle')}
                >
                  <div className="category-item-left">
                    <i className="fas fa-bottle-water"></i>
                    <span>Honey Bottles</span>
                  </div>
                  <span className="category-badge" style={{ background: '#71717a' }}>{bottleCount}</span>
                </li>

                <li 
                  className={`category-item ${activeCategory === 'specialty' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('specialty')}
                >
                  <div className="category-item-left">
                    <i className="fas fa-award"></i>
                    <span>Specialty Jars</span>
                  </div>
                  <span className="category-badge" style={{ background: '#71717a' }}>{specialtyCount}</span>
                </li>
              </ul>

              {/* Sidebar Filters Accordions */}
              <div className="sidebar-accordion-group">
                <div>
                  <div 
                    className={`sidebar-accordion-header ${accordionActive.newArrival ? 'active' : ''}`}
                    onClick={() => toggleAccordion('newArrival')}
                  >
                    <span>New Arrival</span>
                    <i className="fas fa-chevron-down"></i>
                  </div>
                  {accordionActive.newArrival && (
                    <div style={{ padding: '10px 0 0 10px', fontSize: '0.85rem', color: '#71717a', lineHeight: '1.6' }}>
                      Check out our freshest organic yields and brand new sustainable beekeeping products.
                    </div>
                  )}
                </div>

                <div>
                  <div 
                    className={`sidebar-accordion-header ${accordionActive.bestSeller ? 'active' : ''}`}
                    onClick={() => toggleAccordion('bestSeller')}
                  >
                    <span>Best Seller</span>
                    <i className="fas fa-chevron-down"></i>
                  </div>
                  {accordionActive.bestSeller && (
                    <div style={{ padding: '10px 0 0 10px', fontSize: '0.85rem', color: '#71717a', lineHeight: '1.6' }}>
                      Our 1L Bottles and Premium Sachet Boxes are customer favorites across the continent!
                    </div>
                  )}
                </div>

                <div>
                  <div 
                    className={`sidebar-accordion-header ${accordionActive.onDiscount ? 'active' : ''}`}
                    onClick={() => toggleAccordion('onDiscount')}
                  >
                    <span>On Discount</span>
                    <i className="fas fa-chevron-down"></i>
                  </div>
                  {accordionActive.onDiscount && (
                    <div style={{ padding: '10px 0 0 10px', fontSize: '0.85rem', color: '#71717a', lineHeight: '1.6' }}>
                      No active discount campaigns right now. Subscribing to our newsletter gives you first access to sales!
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* Main Products Grid */}
            <main>
              {activeCategory === 'bundles' ? (
                <div>
                  <div className="bundle-hero-banner">
                    <div className="bundle-hero-content">
                      <div className="bundle-hero-tags">
                        <div className="bundle-pill-badge">
                          <i className="fas fa-gift" style={{ color: "#ffffff" }}></i>
                          <span style={{ color: "#ffffff", fontWeight: 800 }}>Special Value Packs</span>
                        </div>
                      </div>
                      <h2 className="bundle-hero-title" style={{ color: "#000000", fontWeight: 900, opacity: 1, margin: "0 0 6px 0" }}>
                        Curated Honey Bundles & Combos
                      </h2>
                      <p className="bundle-hero-desc" style={{ color: "#000000", fontWeight: 600, opacity: 1, margin: 0 }}>
                        Hand-crafted pairings with special bundle savings and fast delivery across Ghana.
                      </p>
                    </div>
                  </div>

                  {bundles.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0", color: "#71717a", background: "#fff", borderRadius: "24px", border: "1px dashed #d4d4d8" }}>
                      <i className="fas fa-gift" style={{ fontSize: "3rem", marginBottom: "16px", color: "#d4d4d8" }}></i>
                      <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#18181b", marginBottom: "6px" }}>No Bundles Available Right Now</h3>
                      <p style={{ fontSize: "0.9rem" }}>Check back soon or explore our single jars and bottles below.</p>
                      <button 
                        onClick={() => setActiveCategory("all")}
                        className="product-btn-solid" 
                        style={{ display: "inline-block", width: "auto", marginTop: "16px", padding: "10px 24px" }}
                      >
                        Browse All Honey
                      </button>
                    </div>
                  ) : (
                    <div className="shop-product-grid">
                      {bundles.map(bundle => {
                        const isOut = !bundle.inStock;
                        return (
                          <div 
                            key={bundle.id} 
                            className="shop-product-card"
                            onClick={() => router.push(`/bundles/${bundle.id}`)}
                            style={{ cursor: "pointer", border: "1.5px solid #fef08a", position: "relative" }}
                          >
                            {/* Badges */}
                            <div style={{ position: "absolute", top: "12px", left: "12px", zIndex: 2 }}>
                              <span className="bundle-capsule-badge" style={{ background: "#000000", border: "1.5px solid #ffa200", color: "#ffffff", fontSize: "0.72rem", fontWeight: 900, textTransform: "uppercase", padding: "5px 12px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "5px", boxShadow: "0 2px 8px rgba(0,0,0,0.25)" }}>
                                <i className="fas fa-gift" style={{ color: "#ffffff", fontSize: "0.75rem" }}></i>
                                <span style={{ color: "#ffffff", fontWeight: 900 }}>Bundle</span>
                              </span>
                            </div>
                            {bundle.savings > 0 && (
                              <div style={{ position: "absolute", top: "12px", right: "12px", zIndex: 2 }}>
                                <span className="bundle-savings-badge" style={{ background: "#d07b00", color: "#ffffff", fontSize: "0.72rem", fontWeight: 900, padding: "5px 12px", borderRadius: "999px", display: "inline-block", boxShadow: "0 2px 8px rgba(208, 123, 0, 0.3)" }}>
                                  Save ₵{Number(bundle.savings).toFixed(0)} ({bundle.discount_percent}% OFF)
                                </span>
                              </div>
                            )}

                            {/* Montage Preview of Included Products */}
                            <div className="product-image-container" style={{ background: "linear-gradient(135deg, rgba(254, 243, 199, 0.4) 0%, #fff 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", flexWrap: "wrap", maxWidth: "100%" }}>
                                {bundle.items.map((it, idx) => (
                                  <React.Fragment key={idx}>
                                    {idx > 0 && <span style={{ fontWeight: 900, color: "#ffa200", fontSize: "0.85rem", margin: "0 1px" }}>+</span>}
                                    <div style={{ position: "relative" }}>
                                      <img 
                                        src={it.image || defaultShopFallback} 
                                        alt={it.product_name} 
                                        style={{ 
                                          width: bundle.items.length > 5 ? "44px" : bundle.items.length > 3 ? "52px" : "60px", 
                                          height: bundle.items.length > 5 ? "44px" : bundle.items.length > 3 ? "52px" : "60px", 
                                          objectFit: "contain", 
                                          background: "#fff", 
                                          borderRadius: "14px", 
                                          border: "1px solid #fde68a", 
                                          padding: "4px" 
                                        }} 
                                      />
                                      <span className="bundle-qty-badge" style={{ position: "absolute", top: "-5px", right: "-5px", background: "#000000", border: "1px solid #ffa200", color: "#ffffff", fontSize: "0.68rem", fontWeight: 900, padding: "2px 6px", borderRadius: "999px", boxShadow: "0 2px 6px rgba(0,0,0,0.25)", lineHeight: 1 }}>
                                        <span style={{ color: "#ffffff", fontWeight: 900 }}>{it.quantity}x</span>
                                      </span>
                                    </div>
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>

                            <div className="product-details-box">
                              <h3 className="product-title-text" style={{ marginBottom: "6px" }}>{bundle.name}</h3>
                              
                              <p style={{ fontSize: "0.75rem", color: "#71717a", marginBottom: "10px", lineHeight: "1.4", minHeight: "32px" }}>
                                Includes: {bundle.items.map(it => `${it.quantity}x ${it.product_name}`).join(", ")}
                              </p>

                              <div style={{ marginBottom: "12px", textAlign: "center" }}>
                                <span className="product-price-text" style={{ fontSize: "1.25rem", fontWeight: 900, color: "#18181b" }}>
                                  ₵{Number(bundle.package_price).toFixed(2)}
                                </span>
                                {bundle.regular_total > bundle.package_price && (
                                  <span style={{ textDecoration: "line-through", color: "#a1a1aa", fontSize: "0.85rem", marginLeft: "8px" }}>
                                    ₵{Number(bundle.regular_total).toFixed(2)}
                                  </span>
                                )}
                              </div>

                              <div style={{ display: "flex", gap: "8px" }}>
                                <button 
                                  className="product-btn-solid" 
                                  style={{ flex: 1, background: isOut ? "#e4e4e7" : "#ffa200", color: isOut ? "#a1a1aa" : "#000", cursor: isOut ? "not-allowed" : "pointer", padding: "10px 14px", fontSize: "0.85rem" }}
                                  disabled={isOut}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (isOut) return;
                                    addToCart(`bundle-${bundle.id}`, {
                                      id: `bundle-${bundle.id}`,
                                      name: bundle.name,
                                      price: bundle.package_price,
                                      image: bundle.items[0]?.image || defaultShopFallback,
                                      spec: `${bundle.items.length} Items Combo`
                                    });
                                  }}
                                >
                                  {isOut ? "Out of Stock" : "Add to Cart"}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : filteredSizes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0', color: '#71717a' }}>
                  <i className="fas fa-magnifying-glass" style={{ fontSize: '3rem', marginBottom: '20px', color: '#d4d4d8' }}></i>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#18181b', marginBottom: '8px' }}>No products found</h3>
                  <p>Try clearing your search query or choosing another category filter.</p>
                  <button 
                    onClick={() => { setActiveCategory('all'); setSearchQuery(''); setSearchInputValue(''); }}
                    className="product-btn-solid" 
                    style={{ display: 'inline-block', width: 'auto', marginTop: '20px', padding: '12px 30px' }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {activeCategory === 'all' && bundles.length > 0 && (
                    <div className="theme-dark-section" style={{ background: '#0a0a0a', border: '1.5px solid #ffa200', borderRadius: '20px', padding: '20px', marginBottom: '28px', color: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#dc2626', color: '#fff', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', padding: '3px 10px', borderRadius: '999px', letterSpacing: '0.5px', marginBottom: '6px' }}>
                            <i className="fas fa-gift"></i> Christmas Deals • Sat 19th – 31st Dec
                          </div>
                          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#ffffff' }}>
                            Special Christmas Bundles &amp; Combos
                          </h3>
                          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#d4d4d8' }}>
                            10% OFF all curated bundles &amp; 8% OFF 25L Gallons from Sat, 19th Dec until Dec 31.
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setActiveCategory('bundles')}
                            className="product-btn-solid"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '0.8rem', background: '#ffa200', color: '#000', fontWeight: 800, cursor: 'pointer' }}
                          >
                            <span>View All {bundles.length} Bundles</span>
                            <i className="fas fa-arrow-right"></i>
                          </button>
                          <Link
                            href="/christmas"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700, borderRadius: '999px', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.2)' }}
                          >
                            <span>Dedicated Deals Page</span>
                            <i className="fas fa-external-link-alt" style={{ fontSize: '0.7rem' }}></i>
                          </Link>
                        </div>
                      </div>

                      {/* Mini preview row of the top deals */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        {bundles.slice(0, 4).map(bundle => (
                          <div 
                            key={bundle.id}
                            onClick={() => router.push(`/bundles/${bundle.id}`)}
                            style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '14px', padding: '12px', cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 900, color: '#ffa200', background: 'rgba(255,162,0,0.15)', padding: '2px 8px', borderRadius: '999px' }}>
                                  {bundle.badge || `Save ₵${Number(bundle.savings || 0).toFixed(0)}`}
                                </span>
                              </div>
                              <h4 style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 800, color: '#ffffff' }}>{bundle.name}</h4>
                              <p style={{ margin: 0, fontSize: '0.75rem', color: '#a1a1aa', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {bundle.description}
                              </p>
                            </div>
                            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #27272a' }}>
                              <div>
                                <span style={{ fontSize: '1rem', fontWeight: 900, color: '#ffa200' }}>₵{Number(bundle.package_price).toFixed(2)}</span>
                                {bundle.regular_total > bundle.package_price && (
                                  <span style={{ fontSize: '0.75rem', color: '#71717a', textDecoration: 'line-through', marginLeft: '6px' }}>₵{Number(bundle.regular_total).toFixed(2)}</span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToCart(`bundle-${bundle.id}`, {
                                    id: `bundle-${bundle.id}`,
                                    name: bundle.name,
                                    price: bundle.package_price,
                                    image: bundle.items?.[0]?.image || defaultShopFallback,
                                    spec: `${bundle.items?.length || 2} Items Combo`
                                  });
                                  setCartOpen(true);
                                }}
                                style={{ background: '#ffa200', color: '#000', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                              >
                                + Add
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="shop-product-grid">
                    {currentItems.map((size) => {
                      return (
                        <div key={size.id} className="shop-product-card" onClick={() => router.push(`/shop/${size.id}`)} style={{ cursor: 'pointer' }}>
                          <div className="product-image-container">
                            <img
                              src={(size.image && typeof size.image === 'string' && size.image.trim() !== '') ? size.image : '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg'}
                              alt={size.name}
                              className="product-image-item"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg';
                              }}
                            />
                          </div>

                          <div className="product-details-box">
                            <div className="product-info-top" style={{ display: 'block' }}>
                              <h3 className="product-title-text" style={{ marginBottom: '4px' }}>{size.name}</h3>
                            </div>
                            
                            <div className="product-meta-row" style={{ marginBottom: '12px' }}>
                              <div className="rating-stars-gold">
                                <i className="fas fa-star"></i>
                                <span style={{ fontWeight: '700', color: '#18181b', marginLeft: '2px' }}>5.0</span>
                              </div>
                              <span>({size.spec})</span>
                            </div>

                            <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                              <span className="product-price-text">From GHS {getProductPrice(size.id, size.basePrice).toFixed(2)}</span>
                              {size.regularPrice && (
                                <span style={{ fontSize: '0.8rem', color: '#a1a1aa', textDecoration: 'line-through', marginLeft: '8px' }}>
                                  GHS {size.regularPrice.toFixed(2)}
                                </span>
                              )}
                            </div>

                            <div className="product-buttons-row" style={{ display: 'flex', width: '100%' }}>
                              <button 
                                className="product-btn-solid"
                                style={{ width: '100%' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/shop/${size.id}`);
                                }}
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination Section */}
                  {totalPages > 0 && (
                    <div className="shop-pagination">
                      <span 
                        className="pagination-button-arrow" 
                        style={{ opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                      >
                        <i className="fas fa-arrow-left"></i> Previous
                      </span>
                      
                      <div className="pagination-numbers-list">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <span 
                            key={page} 
                            className={`pagination-item-num ${currentPage === page ? 'active' : ''}`}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </span>
                        ))}
                      </div>

                      <span 
                        className="pagination-button-arrow"
                        style={{ opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
                        onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                      >
                        Next <i className="fas fa-arrow-right"></i>
                      </span>
                    </div>
                  )}
                </>
              )}
            </main>

          </div>


        </div>
      </section>

      {/* 4. Promo Banner Section */}
      <PromoBanner />
    </>
  );
}
