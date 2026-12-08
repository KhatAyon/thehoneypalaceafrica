import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import '../products.css';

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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  }
};

export default async function HoneyDetailPage({ params }) {
  const { id } = await params;
  const honey = HONEY_TYPES[id];

  if (!honey) {
    notFound();
  }

  // Get image URL dynamically from honey variety object or use standard fallback
  const imageUrl = honey.image || '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg';

  return (
    <>
      {/* Sleek Black Hero Banner */}
      <PageHero title={honey.name} className="shop-hero theme-dark-section" />

      {/* Main Content Section */}
      <section className="shop-main-content">
        <div className="container">
          
          <div style={{ marginBottom: '40px' }}>
            <Link href="/products" className="read-more-btn" style={{ fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <i className="fas fa-arrow-left"></i> Back to Products
            </Link>
          </div>

          <div className="monofloral-split-row" style={{ marginBottom: '80px', gap: '80px' }}>
            {/* Image Side - utilizing the blob design to "fill the shape" */}
            <div className="monofloral-split-image" style={{ flex: '1' }}>
              <div className="blob-shape blob-0" style={{ width: '100%', maxWidth: '500px', aspectRatio: '1', overflow: 'hidden', padding: '0', borderRadius: '120px 0 120px 0' }}>
                <img src={imageUrl} alt={honey.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>

            {/* Text Side */}
            <div className="monofloral-split-text" style={{ flex: '1.2' }}>
              <span className="cursive-accent" style={{ display: 'block', marginBottom: '12px', fontSize: '2rem', color: 'var(--clr-gold)' }}>
                {honey.name.split(' ')[0]}
              </span>
              <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '16px', color: '#18181b', lineHeight: '1.2' }}>
                {honey.subtitle}
              </h2>
              <p style={{ fontSize: '1.1rem', color: '#52525b', lineHeight: '1.8', marginBottom: '32px', textAlign: 'justify' }}>
                {honey.description}
              </p>
              
              <Link href={`/shop/bottle-500ml?type=${honey.id}`} className="read-more-btn" style={{ padding: '16px 32px', backgroundColor: 'var(--clr-gold)', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', letterSpacing: '1px' }}>
                Purchase Now <i className="fas fa-shopping-cart"></i>
              </Link>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', marginTop: '60px' }}>
            
            {/* Nutritional Benefits */}
            <div style={{ background: '#fafafa', padding: '40px', borderRadius: '16px', border: '1px solid #e4e4e7' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: '#18181b', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <i className="fas fa-heartbeat" style={{ color: 'var(--clr-gold)' }}></i> Nutritional Benefits
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {honey.features.map((feature, i) => {
                  const [title, desc] = feature.split(':');
                  return (
                    <li key={i} style={{ position: 'relative', paddingLeft: '24px', marginBottom: '16px', lineHeight: '1.6', color: '#52525b' }}>
                      <i className="fas fa-check" style={{ position: 'absolute', left: 0, top: '4px', color: 'var(--clr-gold)', fontSize: '0.9rem' }}></i>
                      {desc ? (
                        <>
                          <strong style={{ color: '#18181b' }}>{title}:</strong>{desc}
                        </>
                      ) : (
                        feature
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Usage */}
            <div style={{ background: '#fafafa', padding: '40px', borderRadius: '16px', border: '1px solid #e4e4e7' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: '#18181b', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <i className="fas fa-utensils" style={{ color: 'var(--clr-gold)' }}></i> How to Use
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {honey.usage.map((use, i) => (
                  <li key={i} style={{ position: 'relative', paddingLeft: '24px', marginBottom: '16px', lineHeight: '1.6', color: '#52525b' }}>
                    <i className="fas fa-check" style={{ position: 'absolute', left: 0, top: '4px', color: 'var(--clr-gold)', fontSize: '0.9rem' }}></i>
                    {use}
                  </li>
                ))}
              </ul>
            </div>

            {/* Why Choose Us */}
            <div style={{ background: '#fafafa', padding: '40px', borderRadius: '16px', border: '1px solid #e4e4e7' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: '#18181b', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <i className="fas fa-shield-alt" style={{ color: 'var(--clr-gold)' }}></i> Why Choose Us
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {honey.whyUs.map((reason, i) => {
                  const [title, desc] = reason.split(':');
                  return (
                    <li key={i} style={{ position: 'relative', paddingLeft: '24px', marginBottom: '16px', lineHeight: '1.6', color: '#52525b' }}>
                      <i className="fas fa-check" style={{ position: 'absolute', left: 0, top: '4px', color: 'var(--clr-gold)', fontSize: '0.9rem' }}></i>
                      {desc ? (
                        <>
                          <strong style={{ color: '#18181b' }}>{title}:</strong>{desc}
                        </>
                      ) : (
                        reason
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
