const STORAGE_KEY = 'tsena_mada_listings';

const seedListings = [
  {
    id: 1,
    title: 'Legioma vaovao avy any Ambohimitsinjo',
    description: 'Legioma vaovao: voatabia, tongolo, karaoty ary anana. Azo alaina androany, madio sy vaovao.',
    price: 45000,
    category: 'legioma',
    location: 'Antananarivo',
    images: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80',
      'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=900&q=80',
      'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=900&q=80'
    ],
    seller: {
      id: 'seller-1',
      name: 'Rabe Legioma',
      phone: '0340000001',
      avatar: 'https://ui-avatars.com/api/?name=Rabe+Legioma&background=22c55e&color=fff',
      location: 'Antananarivo',
      rating: 4.8,
      reviews: 42,
      verified: true
    },
    time: '5 minitra lasa',
    createdAt: Date.now() - 5 * 60 * 1000,
    likes: 24,
    commentsData: [
      { id: 'c1', author: 'Voahangy', text: 'Mbola misy ve ny anana?', time: '3 minitra lasa', avatar: 'https://ui-avatars.com/api/?name=Voahangy&background=random&color=fff' },
      { id: 'c2', author: 'Tahina', text: 'Aiza no ahazoana azy?', time: '1 minitra lasa', avatar: 'https://ui-avatars.com/api/?name=Tahina&background=random&color=fff' }
    ],
    isLiked: false,
    isPremium: true,
    views: 156
  },
  {
    id: 2,
    title: 'Trano fonenana 4 efitrano Antananarivo',
    description: 'Trano madio, 4 efitrano, 2 efitra fandroana, tokotany ary garazy. Akaikin\'ny lalana lehibe.',
    price: 85000000,
    category: 'trano',
    location: 'Antananarivo',
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=900&q=80'
    ],
    seller: {
      id: 'seller-2',
      name: 'Voahangy Trano',
      phone: '0340000002',
      avatar: 'https://ui-avatars.com/api/?name=Voahangy+Trano&background=0ea5e9&color=fff',
      location: 'Antananarivo',
      rating: 4.9,
      reviews: 18,
      verified: true
    },
    time: '2 ora lasa',
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
    likes: 45,
    commentsData: [
      { id: 'c3', author: 'Rakoto', text: 'Misy photographie hafa ve?', time: '1 ora lasa', avatar: 'https://ui-avatars.com/api/?name=Rakoto&background=random&color=fff' }
    ],
    isLiked: true,
    isPremium: true,
    views: 324
  },
  {
    id: 3,
    title: 'Toyota Corolla 2005 mandeha tsara',
    description: 'Fiara karakara, 2005, mandeha tsara, misy contrôle technique ary Vonona hampiasaina.',
    price: 38000000,
    category: 'fiara',
    location: 'Toamasina',
    images: [
      'https://images.unsplash.com/photo-1562571313-70f79b38b0b8?w=900&q=80',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900&q=80'
    ],
    seller: {
      id: 'seller-3',
      name: 'Moto Analakely',
      phone: '0340000003',
      avatar: 'https://ui-avatars.com/api/?name=Moto+Analakely&background=f97316&color=fff',
      location: 'Toamasina',
      rating: 4.5,
      reviews: 27,
      verified: false
    },
    time: '4 ora lasa',
    createdAt: Date.now() - 4 * 60 * 60 * 1000,
    likes: 18,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 98
  },
  {
    id: 4,
    title: 'Asa plombier sy fanamboarana trano',
    description: 'Plombier za-draharaha, manao fanamboarana fantsona, fanittest sy asa trano rehetra manerana an\'Antananarivo.',
    price: 15000,
    category: 'asa',
    location: 'Antananarivo',
    images: ['https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=900&q=80'],
    seller: {
      id: 'seller-4',
      name: 'Plombier Mada',
      phone: '0340000004',
      avatar: 'https://ui-avatars.com/api/?name=Plombier+Mada&background=8b5cf6&color=fff',
      location: 'Antananarivo',
      rating: 4.7,
      reviews: 63,
      verified: true
    },
    time: '6 ora lasa',
    createdAt: Date.now() - 6 * 60 * 60 * 1000,
    likes: 12,
    commentsData: [
      { id: 'c4', author: 'Solo', text: 'Misy serivisy andro imasombahoaka ve?', time: '5 ora lasa', avatar: 'https://ui-avatars.com/api/?name=Solo&background=random&color=fff' }
    ],
    isLiked: false,
    isPremium: false,
    views: 67
  },
  {
    id: 5,
    title: 'Samsung Galaxy S21 128GB',
    description: 'Telephone vaovao, 128GB, misy boîtier sy chargeur. Efa voamarina fa mandeha tsara.',
    price: 1200000,
    category: 'telephone',
    location: 'Antsiranana',
    images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=900&q=80'],
    seller: {
      id: 'seller-5',
      name: 'Tech Mada',
      phone: '0340000005',
      avatar: 'https://ui-avatars.com/api/?name=Tech+Mada&background=6366f1&color=fff',
      location: 'Antsiranana',
      rating: 4.6,
      reviews: 31,
      verified: true
    },
    time: '1 andro lasa',
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
    likes: 33,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 245
  },
  {
    id: 6,
    title: 'Vokatra sy legioma mora Fianarantsoa',
    description: 'Vary, voanjobory, soanala ary legioma isan-karazany vidiny mirary.',
    price: 25000,
    category: 'legioma',
    location: 'Fianarantsoa',
    images: ['https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=900&q=80'],
    seller: {
      id: 'seller-6',
      name: 'Mpivarotra Legioma',
      phone: '0340000006',
      avatar: 'https://ui-avatars.com/api/?name=Mpivarotra+Legioma&background=16a34a&color=fff',
      location: 'Fianarantsoa',
      rating: 4.2,
      reviews: 14,
      verified: false
    },
    time: '2 andro lasa',
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    likes: 8,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 43
  },
  {
    id: 7,
    title: 'Moto Yamaha 125cc',
    description: 'Moto madio, mandeha tsara, kely kilema, vonona hampiasaina isan\'andro.',
    price: 1800000,
    category: 'fiara',
    location: 'Toamasina',
    images: ['https://images.unsplash.com/photo-1558981806-ec5274e97f3c?w=900&q=80'],
    seller: {
      id: 'seller-7',
      name: 'Moto Analakely',
      phone: '0340000003',
      avatar: 'https://ui-avatars.com/api/?name=Moto+Analakely&background=f97316&color=fff',
      location: 'Toamasina',
      rating: 4.5,
      reviews: 27,
      verified: false
    },
    time: '3 andro lasa',
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    likes: 27,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 189
  },
  {
    id: 8,
    title: 'Mpampianatra anglisy ho an\'ny ankizy',
    description: 'Mpampianatra za-draharaha, manome lesona anglisy ho an\'ny ankizy sy ny olon-dehibe.',
    price: 20000,
    category: 'services',
    location: 'Antananarivo',
    images: ['https://images.unsplash.com/photo-1544717297-fa65247757cb?w=900&q=80'],
    seller: {
      id: 'seller-8',
      name: 'Professeur Mada',
      phone: '0340000008',
      avatar: 'https://ui-avatars.com/api/?name=Professeur+Mada&background=0ea5e9&color=fff',
      location: 'Antananarivo',
      rating: 4.9,
      reviews: 51,
      verified: true
    },
    time: '4 andro lasa',
    createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
    likes: 15,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 78
  },
  {
    id: 9,
    title: 'Tany 5000m2 Mahajanga',
    description: 'Tany malalaka 5000m2, akaikin\'ny lalana, mety amin\'ny trano na fambolena.',
    price: 120000000,
    category: 'trano',
    location: 'Mahajanga',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=80'],
    seller: {
      id: 'seller-9',
      name: 'Investisseur Mada',
      phone: '0340000009',
      avatar: 'https://ui-avatars.com/api/?name=Investisseur+Mada&background=64748b&color=fff',
      location: 'Mahajanga',
      rating: 4.3,
      reviews: 9,
      verified: true
    },
    time: '5 andro lasa',
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    likes: 41,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 312
  },
  {
    id: 10,
    title: 'Solosaina sy entana hafa',
    description: 'Solosaina, klavier ary fitaovana hafa amin\'ny vidiny mirary.',
    price: 15000,
    category: 'hafa',
    location: 'Toliara',
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=80'],
    seller: {
      id: 'seller-10',
      name: 'Mpivarotra Vokatra',
      phone: '0340000010',
      avatar: 'https://ui-avatars.com/api/?name=Mpivarotra+Vokatra&background=14b8a6&color=fff',
      location: 'Toliara',
      rating: 4.1,
      reviews: 7,
      verified: false
    },
    time: '1 andro lasa',
    createdAt: Date.now() - 36 * 60 * 60 * 1000,
    likes: 6,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views: 34
  }
];

/** 20 annonces supplémentaires : l'application ne doit jamais être vide. */
const imagePool = {
  legioma: [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=70',
    'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&q=70'
  ],
  trano: [
    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=70',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=70'
  ],
  asa: ['https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=600&q=70'],
  services: ['https://images.unsplash.com/photo-1544717297-fa65247757cb?w=600&q=70'],
  fiara: [
    'https://images.unsplash.com/photo-1562571313-70f79b38b0b8?w=600&q=70',
    'https://images.unsplash.com/photo-1558981806-ec5274e97f3c?w=600&q=70'
  ],
  telephone: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&q=70'],
  hafa: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=70']
};

const seedSellers = seedListings
  .map((l) => l.seller)
  .filter((seller, index, all) => all.findIndex((s) => s.id === seller.id) === index);

const extraSeedData = [
  ['Legioma vaovao isan-karazany', 'Voatabia, karaoty, tongolo ary anana avy any an-tokotany. Vidiny mirary.', 18000, 'legioma', 'Antananarivo', 0, 0, 11, 74],
  ['Akondro sy mananasy', 'Voankazo vaovao, azo alaina isan-kerinandro ao an-tanàna.', 10000, 'legioma', 'Toamasina', 1, 5, 7, 52],
  ['Trano hofaina 2 efitrano', 'Trano madio, efitra fandroana, lakozia ary tokotany kely.', 450000, 'trano', 'Antananarivo', 0, 1, 22, 210],
  ['Trano hazo akaikin\'ny tsena', 'Trano hazo matanjaka, akaikin\'ny tsena sy ny lalana.', 28000000, 'trano', 'Fianarantsoa', 0, 1, 16, 140],
  ['Tany 1000m2 ho an\'ny trano', 'Tany fisaka, voasoratra anarana, mety amin\'ny trano fonenana.', 18000000, 'trano', 'Toliara', 1, 8, 13, 96],
  ['Mpandrafitra za-draharaha', 'Manamboatra varavarana, varavarankely ary fanaka hazo.', 25000, 'asa', 'Antananarivo', 0, 3, 9, 61],
  ['Mpanamboatra lamba sy akanjo', 'Manja lamba, manao akanjo ary manamboatra zipo.', 15000, 'asa', 'Fianarantsoa', 0, 5, 6, 38],
  ['Fanamboarana fiara eto an-tanàna', 'Mekanisiana za-draharaha, fanamboarana motera sy frein.', 20000, 'asa', 'Toamasina', 0, 6, 8, 55],
  ['Lesona matematika ho an\'ny mpianatra', 'Lesona tsotra sy mazava, an-tserasera na mivantana.', 12000, 'services', 'Antananarivo', 0, 7, 14, 88],
  ['Sary sy print amin\'ny vidiny mora', 'Print document, sary ary karatra fandraharahana.', 5000, 'services', 'Antananarivo', 0, 7, 5, 42],
  ['Fitaterana entana isan\'andro', 'Fiara fitaterana entana manerana ny tanàna sy ny manodidina.', 35000, 'services', 'Mahajanga', 0, 8, 10, 67],
  ['Renault 4 mandeha tsara', 'Fiara taloha nefa karakara, mandeha isan\'andro.', 9500000, 'fiara', 'Antananarivo', 0, 2, 18, 152],
  ['Nissan pickup 4x4', 'Pickup matanjaka, mety amin\'ny lalana sarotra.', 26000000, 'fiara', 'Mahajanga', 1, 2, 21, 178],
  ['Moto TVS 150cc', 'Moto madio, mandeha tsara, misy taratasy feno.', 950000, 'fiara', 'Fianarantsoa', 1, 6, 12, 83],
  ['Telephone Iphone 11 64GB', 'Telephone madio, batterie tsara, misy boîtier.', 950000, 'telephone', 'Antananarivo', 0, 4, 25, 198],
  ['Telephone vaovao mora', 'Telephone tsotra ho an\'ny asa andavanandro, misy garantie.', 180000, 'telephone', 'Toamasina', 0, 9, 4, 31],
  ['Tablette Samsung 10 pouces', 'Tablette miasa tsara, mety amin\'ny fianarana.', 420000, 'telephone', 'Antsiranana', 0, 4, 11, 76],
  ['Latatra sy seza hazo', 'Fitaovana an-trano voakarakara tsara, azo alaina anio.', 85000, 'hafa', 'Antananarivo', 0, 9, 6, 47],
  ['Boky sy kilalaka ho an\'ny ankizy', 'Boky tantara sy kilalaka madio, vidiny ambany.', 12000, 'hafa', 'Toliara', 0, 5, 3, 22],
  ['Fitaovana fambolena', 'Angady, fangadiana ary fitaovana hafa ho an\'ny tany.', 65000, 'hafa', 'Fianarantsoa', 0, 5, 8, 51]
];

const extraSeedListings = extraSeedData.map((row, index) => {
  const [title, description, price, category, location, photo, sellerIndex, likes, views] = row;
  return {
    id: 11 + index,
    title,
    description,
    price,
    category,
    location,
    images: [imagePool[category][photo % imagePool[category].length]],
    seller: seedSellers[sellerIndex % seedSellers.length],
    time: `${6 + index} andro lasa`,
    createdAt: Date.now() - (6 + index) * 24 * 60 * 60 * 1000,
    likes,
    commentsData: [],
    isLiked: false,
    isPremium: false,
    views,
    status: 'approved',
    reports: 0,
    premiumUntil: null
  };
});

const allSeedListings = [
  ...seedListings.map((l) => ({ ...l, status: 'approved', reports: 0, premiumUntil: null })),
  ...extraSeedListings
];

function isPremiumActive(listing) {
  if (!listing.isPremium) return false;
  if (!listing.premiumUntil) return true;
  return Date.now() < Number(listing.premiumUntil);
}

function normalizeListing(listing) {
  const price = typeof listing.price === 'number'
    ? listing.price
    : Number(String(listing.price || '').replace(/\D/g, '')) || 0;
  const images = Array.isArray(listing.images)
    ? listing.images
    : listing.image ? [listing.image] : ['https://via.placeholder.com/800x600?image=404'];
  const seller = listing.seller && typeof listing.seller === 'object'
    ? listing.seller
    : {
        id: `seller-${listing.userName || 'inconnu'}`,
        name: listing.userName || 'Mpivarotra',
        phone: listing.phone || '',
        avatar: listing.userAvatar,
        location: listing.location,
        rating: 5,
        reviews: 0,
        verified: false
      };

  return {
    ...listing,
    price,
    images,
    seller,
    commentsData: Array.isArray(listing.commentsData) ? listing.commentsData : [],
    createdAt: listing.createdAt || Date.now(),
    likes: Number(listing.likes) || 0,
    views: Number(listing.views) || 0,
    isLiked: Boolean(listing.isLiked),
    isPremium: Boolean(listing.isPremium),
    status: listing.status || 'approved',
    reports: Number(listing.reports) || 0,
    premiumUntil: listing.premiumUntil || null,
    premiumPlan: listing.premiumPlan || null
  };
}

function read() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return allSeedListings.map(normalizeListing);
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.length) return allSeedListings.map(normalizeListing);
    return parsed.map(normalizeListing);
  } catch (err) {
    return allSeedListings.map(normalizeListing);
  }
}

function write(listings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    return listings;
  } catch (err) {
    console.warn('Stockage local plein, annonce non persistée.', err);
    return null;
  }
}

export const listingService = {
  getFeaturedListings() {
    return this.getListings().sort((a, b) => Number(b.isPremium) - Number(a.isPremium) || b.createdAt - a.createdAt);
  },

  getListings() {
    return read()
      .filter((l) => !['hidden', 'rejected', 'quarantine', 'pending'].includes(l.status))
      .map((l) => ({ ...l, isPremium: isPremiumActive(l) }));
  },

  getAllListings() {
    return read();
  },

  getListingById(id) {
    return read().find((l) => String(l.id) === String(id)) || null;
  },

  getSeller(sellerId) {
    const listing = read().find((l) => l.seller && String(l.seller.id) === String(sellerId));
    return listing ? listing.seller : null;
  },

  getSellers() {
    const seen = new Set();
    return read()
      .filter((l) => l.seller)
      .filter((l) => {
        if (seen.has(l.seller.id)) return false;
        seen.add(l.seller.id);
        return true;
      })
      .map((l) => l.seller);
  },

  getMyListings(phone) {
    const normalize = (value) => String(value || '').replace(/\D/g, '');
    const wanted = normalize(phone);
    const listings = read();
    if (!wanted) return [];
    return listings.filter((l) => normalize(l.seller?.phone) === wanted);
  },

  async createListing(data, phone) {
    const listings = read();
    const nextId = Math.max(0, ...listings.map((l) => Number(l.id) || 0)) + 1;
    const listing = {
      id: nextId,
      title: data.title,
      description: data.description,
      price: Number(String(data.price).replace(/\D/g, '')) || 0,
      category: data.category,
      location: data.location,
      images: data.images.length ? data.images : ['https://via.placeholder.com/800x600?image=404'],
      seller: {
        id: `seller-${phone || 'moi'}`,
        name: data.name || 'Mpampiasa',
        phone: data.phone || phone,
        avatar: data.avatar || 'https://ui-avatars.com/api/?name=Mpampiasa&background=00C0FF&color=fff',
        location: data.location,
        rating: 5,
        reviews: 0,
        verified: true
      },
      time: 'Vao mangana',
      createdAt: Date.now(),
      likes: 0,
      commentsData: [],
      isLiked: false,
      isPremium: false,
      premiumPlan: null,
      premiumUntil: null,
      status: data.status || 'approved',
      reports: 0,
      views: 1
    };
    const persisted = write([listing, ...listings]);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (persisted) resolve(listing);
        else reject(new Error('Tsy ampy ny toerana fitahirizana. Mampihena ny sary.'));
      }, 600);
    });
  },

  updateListing(id, updater) {
    const listings = read().map((l) => (String(l.id) === String(id) ? updater(l) : l));
    write(listings);
    return listings;
  },

  incrementView(id, sessionKey) {
    const key = `tsena_view_${id}`;
    try {
      if (sessionStorage.getItem(key) === sessionKey) return read();
      sessionStorage.setItem(key, sessionKey);
    } catch (err) {
      // Mode privé : on incrémente quand même.
    }
    return this.updateListing(id, (l) => ({ ...l, views: (l.views || 0) + 1 }));
  },

  setStatus(id, status) {
    return this.updateListing(id, (l) => ({ ...l, status }));
  },

  addReport(id) {
    return this.updateListing(id, (l) => ({ ...l, reports: (l.reports || 0) + 1 }));
  },

  activatePremium(id, plan, days) {
    const until = Date.now() + Number(days || 7) * 24 * 60 * 60 * 1000;
    return this.updateListing(id, (l) => ({ ...l, isPremium: true, premiumPlan: plan || 'basic', premiumUntil: until }));
  },

  removeListing(id) {
    const listings = read().filter((l) => String(l.id) !== String(id));
    write(listings);
    return listings;
  },

  findDuplicates(title, sellerPhone) {
    const clean = String(title || '').trim().toLowerCase();
    return read().filter((l) =>
      String(l.title || '').trim().toLowerCase() === clean && String(l.seller?.phone) === String(sellerPhone)
    );
  }
};
