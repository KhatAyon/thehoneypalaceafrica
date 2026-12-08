import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SEED_ARTICLES = [
  {
    id: "cashew-honey-perfection",
    slug: "cashew-honey-perfection",
    type: "blog",
    title: "Cashew Honey: Nutty Sweet Perfection!",
    subtitle: "Understand the richness of sustainably harvested cashew honey with floral notes and living enzymes.",
    content: "## A Taste of the Northern Savannahs\n\nCashew blossom honey is one of West Africa\x27s best-kept secrets. Sourced directly from sustainably managed cashew orchards in Ghana\x27s Upper West and Northern regions, this honey embodies rich amber clarity and a subtle, buttery sweetness.\n\n> \"Every jar of Cashew Honey supports rural farm families who partner with our outgrower beekeeping program.\"\n\n### Why Raw Unfiltered Honey Matters\nCommercial honey is frequently over-heated, stripping it of its living bee propolis, pollen grains, and medicinal enzymes. At The Honey Palace, our raw harvesting protocol guarantees zero heat treatment and zero sugar adulteration. What the bees seal into the comb is exactly what arrives on your breakfast table.",
    author: "Khatayon Buluse",
    authorRole: "Master Beekeeper",
    readTime: "4 Min Read",
    imageUrl: "https://images.unsplash.com/photo-1587049352851-8d4e89134a4c?auto=format&fit=crop&w=800&q=80",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
    category: "Varieties",
    isFeatured: true,
    isTopPick: true,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "acacia-honey-pure-elegance",
    slug: "acacia-honey-pure-elegance",
    type: "blog",
    title: "Acacia Honey: Pure Elegance in Every Drop!",
    subtitle: "Dive into the gentle sweetness of wild Acacia nectar, renowned for remaining fluid and pure.",
    content: "## The Gentle Giant of Wild Nectars\n\nAcacia trees blossom in short, intense bursts across the Sahel fringe. Bees foraging on wild Acacia produce an exceptionally pure, light-hued nectar that remains fluid for months without rapid crystallization.\n\n### Health & Wellness Highlights\n- **Gentle on Digestion**: Mild natural acidity aids gut flora.\n- **Natural Sweetener**: Perfect in green teas and natural smoothies without overpowering delicate flavors.",
    author: "Sarah Devis",
    authorRole: "Quality Lead",
    readTime: "10 Min Read",
    imageUrl: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80",
    avatar: "https://i.pravatar.cc/150?img=5",
    category: "Varieties",
    isFeatured: false,
    isTopPick: true,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "mango-honey-sweetness",
    slug: "mango-honey-sweetness",
    type: "blog",
    title: "Mango Honey: A Taste of Ghana\x27s Tropical Sweetness!",
    subtitle: "Golden richness harvested from the lush fruit orchards of the Eastern Region during peak flowering.",
    content: "## Tropical Blossoms in a Jar\n\nMango blossom honey features a delightfully rounded, fruity profile. When mango groves burst into flower along the Volta basin, bees collect golden nectar that creates an unmistakable tropical aroma.",
    author: "Micheal Smith",
    authorRole: "Field Agronomist",
    readTime: "14 Min Read",
    imageUrl: "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=800&q=80",
    avatar: "https://i.pravatar.cc/150?img=11",
    category: "Varieties",
    isFeatured: false,
    isTopPick: true,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "neem-honey-healing-elixir",
    slug: "neem-honey-healing-elixir",
    type: "blog",
    title: "Neem Honey: Northern Ghana\x27s Healing Elixir!",
    subtitle: "Dark, robust, and loaded with natural antibacterial compounds from wild medicinal Neem trees.",
    content: "## Pure Medicinal Potency\n\nNeem is celebrated in African and Ayurvedic medicine for its potent healing properties. Bees that feast on delicate white Neem blossoms distill these therapeutic qualities into a dark, molasses-like honey prized for sore throats, wound care, and natural immunity boost.",
    author: "Jenney Cord",
    authorRole: "Herbal Specialist",
    readTime: "8 Min Read",
    imageUrl: "/assets/cloud/WhatsApp_Image_2024-07-02_at_09.55.30_d976db36_tykthx.jpg",
    avatar: "https://i.pravatar.cc/150?img=9",
    category: "Health",
    isFeatured: true,
    isTopPick: false,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "women-in-agriculture-project",
    slug: "women-in-agriculture-project",
    type: "news",
    title: "Women in Agriculture Project Launched in Upper East",
    subtitle: "Strategic launch to empower rural women through modern apiculture skills, combating local poverty.",
    content: "The Ghana News Agency reported on the launch of the apiculture training initiative equipping rural women with hives, equipment, and reliable buyback agreements.",
    author: "Ghana News Agency",
    authorRole: "Wire",
    readTime: "3 Min Read",
    imageUrl: "https://ghanaiantimes.com.gh/wp-content/uploads/2025/09/Mr-Gideon-Awelana-Buluse-right-explaining-the-use-of-the-Beehives-to-dignitaries-after-the-launch-of-the-project.jpg",
    avatar: "https://i.pravatar.cc/150?img=12",
    category: "Community",
    link: "https://gna.org.gh/2025/09/women-in-agriculture-project-launched-in-upper-east/",
    isFeatured: true,
    isTopPick: true,
    isBreaking: true,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "honey-palace-launched-dome",
    slug: "honey-palace-launched-dome",
    type: "news",
    title: "The Honey Palace Launched at Dome",
    subtitle: "Official commissioning of the state-of-the-art honey processing center in Accra.",
    content: "The Ghanaian Times featured the official commissioning of the high-standard processing and packaging facility at Dome, Accra.",
    author: "Ghanaian Times",
    authorRole: "National Press",
    readTime: "4 Min Read",
    imageUrl: "https://ghanaiantimes.com.gh/wp-content/uploads/2022/08/Honey-pix-Mr-Buluse-telling-his-story-at-the-launch.jpg",
    avatar: "https://i.pravatar.cc/150?img=13",
    category: "Launch",
    link: "https://ghanaiantimes.com.gh/the-honey-palace-launched-at-dome/",
    isFeatured: false,
    isTopPick: true,
    status: "Active",
    createdAt: new Date().toISOString()
  },
  {
    id: "giz-partnership-beekeeping",
    slug: "giz-partnership-beekeeping",
    type: "news",
    title: "Honey Palace Africa & GIZ to Train 200 Women & Youth",
    subtitle: "Strategic cooperation with GIZ to deliver impact-centric apiculture training in Northern Ghana.",
    content: "Access Agric reported on the collaborative initiative between GIZ and The Honey Palace Africa to impart climate-resilient beekeeping techniques to youth and women.",
    author: "Access Agric",
    authorRole: "Agric Wire",
    readTime: "4 Min Read",
    imageUrl: "https://images.unsplash.com/photo-1587049352851-8d4e89134a4c?auto=format&fit=crop&w=800&q=80",
    avatar: "https://i.pravatar.cc/150?img=14",
    category: "Partnerships",
    link: "https://accessagric.com/honey-palace-africa-giz-to-train-200-women-and-youth-in-beekeeping/",
    isFeatured: false,
    isTopPick: true,
    status: "Active",
    createdAt: new Date().toISOString()
  }
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const typeFilter = searchParams.get("type");
  const slugFilter = searchParams.get("slug");

  let db = null;
  try {
    const admin = await import("@/lib/firebaseAdmin");
    db = admin.db;
  } catch (e) {
    console.warn("Firebase Admin unavailable:", e.message);
  }

  try {
    let articles = [];

    if (db) {
      let query = db.collection("articles").where("status", "==", "Active");
      if (typeFilter) {
        query = query.where("type", "==", typeFilter);
      }
      
      const snapshot = await query.get();
      if (!snapshot.empty) {
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          articles.push({
            id: docSnap.id,
            slug: data.slug || docSnap.id,
            ...data
          });
        });

        articles.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      }
    }

    if (articles.length === 0) {
      articles = SEED_ARTICLES.filter(a => {
        if (typeFilter && a.type !== typeFilter) return false;
        return true;
      });
    }

    if (slugFilter) {
      const found = articles.find(a => a.slug === slugFilter || a.id === slugFilter);
      if (found) {
        return NextResponse.json({ success: true, article: found });
      }
      return NextResponse.json({ success: false, error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, articles });

  } catch (error) {
    console.error("Failed to fetch articles from Firestore:", error);
    const fallback = SEED_ARTICLES.filter(a => !typeFilter || a.type === typeFilter);
    return NextResponse.json({ success: true, articles: fallback, error: error.message });
  }
}
