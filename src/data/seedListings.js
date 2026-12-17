/** Annonces de démonstration (compactes) : l'application ne doit jamais être vide. */
const H = 3600 * 1000;
const img = (id) => `https://images.unsplash.com/${id}?w=800&q=75`;

const POOL = {
  legioma: ['photo-1542838132-92c53300491e', 'photo-1598170845058-32b9d6a5da37', 'photo-1566385101042-1a0aa0c1268c'],
  trano: ['photo-1568605114967-8130f3a36994', 'photo-1600585154340-be6161a56a0c', 'photo-1500382017468-9049fed747ef'],
  asa: ['photo-1581244277943-fe4a9c777189'],
  services: ['photo-1544717297-fa65247757cb'],
  fiara: ['photo-1562571313-70f79b38b0b8', 'photo-1558981806-ec5274e97f3c', 'photo-1549317661-bd32c8ce0db2'],
  telephone: ['photo-1610945265064-0e34e5519bbf'],
  hafa: ['photo-1496181133206-80ce9b88a853']
};

// [id, nom, téléphone, ville, note, nb avis, vérifié, couleur avatar]
const SELLERS = [
  ['seed-1', 'Rabe Legioma', '0340000001', 'Antananarivo', 4.8, 42, true, '22c55e'],
  ['seed-2', 'Voahangy Trano', '0340000002', 'Antananarivo', 4.9, 18, true, '0ea5e9'],
  ['seed-3', 'Moto Analakely', '0340000003', 'Toamasina', 4.5, 27, false, 'f97316'],
  ['seed-4', 'Plombier Mada', '0340000004', 'Antananarivo', 4.7, 63, true, '8b5cf6'],
  ['seed-5', 'Tech Mada', '0340000005', 'Antsiranana', 4.6, 31, true, '6366f1'],
  ['seed-6', 'Mpivarotra Legioma', '0340000006', 'Fianarantsoa', 4.2, 14, false, '16a34a'],
  ['seed-7', 'Professeur Mada', '0340000008', 'Antananarivo', 4.9, 51, true, '0ea5e9'],
  ['seed-8', 'Investisseur Mada', '0340000009', 'Mahajanga', 4.3, 9, true, '64748b'],
  ['seed-9', 'Mpivarotra Vokatra', '0340000010', 'Toliara', 4.1, 7, false, '14b8a6']
].map(([id, name, phone, location, rating, reviews, verified, bg]) => ({
  id, name, phone, location, rating, reviews, verified,
  avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=fff`
}));

// [titre, description, prix, catégorie, ville, vendeur, premium, âge (h), likes, vues, nb photos]
const ROWS = [
  ['Legioma vaovao avy any Ambohimitsinjo', 'Voatabia, tongolo, karaoty ary anana. Azo alaina androany, madio sy vaovao.', 45000, 'legioma', 'Antananarivo', 0, 1, 0.1, 24, 156, 3],
  ['Trano fonenana 4 efitrano', "Trano madio, 4 efitrano, 2 efitra fandroana, tokotany ary garazy. Akaikin'ny lalana lehibe.", 85000000, 'trano', 'Antananarivo', 1, 1, 2, 45, 324, 3],
  ['Toyota Corolla 2005 mandeha tsara', 'Fiara karakara, 2005, misy contrôle technique, vonona hampiasaina.', 38000000, 'fiara', 'Toamasina', 2, 0, 4, 18, 98, 2],
  ['Asa plombier sy fanamboarana trano', "Plombier za-draharaha: fantsona, fametrahana rano ary asa trano manerana an'Antananarivo.", 15000, 'asa', 'Antananarivo', 3, 0, 6, 12, 67, 1],
  ['Samsung Galaxy S21 128GB', 'Telefaona 128GB, misy boîtier sy chargeur. Mandeha tsara.', 1200000, 'telephone', 'Antsiranana', 4, 0, 24, 33, 245, 1],
  ['Vokatra sy legioma mora', 'Vary, voanjobory, soanala ary legioma isan-karazany.', 25000, 'legioma', 'Fianarantsoa', 5, 0, 48, 8, 43, 1],
  ['Moto Yamaha 125cc', "Moto madio, mandeha tsara, vonona hampiasaina isan'andro.", 1800000, 'fiara', 'Toamasina', 2, 0, 72, 27, 189, 2],
  ["Mpampianatra anglisy ho an'ny ankizy", "Mpampianatra za-draharaha, lesona anglisy ho an'ny ankizy sy ny olon-dehibe.", 20000, 'services', 'Antananarivo', 6, 0, 96, 15, 78, 1],
  ['Tany 5000m2 Mahajanga', "Tany malalaka, akaikin'ny lalana, mety amin'ny trano na fambolena.", 120000000, 'trano', 'Mahajanga', 7, 0, 120, 41, 312, 1],
  ['Solosaina sy entana hafa', "Solosaina, klavier ary fitaovana hafa amin'ny vidiny mirary.", 15000, 'hafa', 'Toliara', 8, 0, 36, 6, 34, 1],
  ['Akondro sy mananasy', "Voankazo vaovao, azo alaina isan-kerinandro ao an-tanàna.", 10000, 'legioma', 'Toamasina', 0, 0, 150, 7, 52, 2],
  ['Trano hofaina 2 efitrano', 'Trano madio, efitra fandroana, lakozia ary tokotany kely.', 450000, 'trano', 'Antananarivo', 1, 0, 170, 22, 210, 2],
  ["Trano hazo akaikin'ny tsena", "Trano hazo matanjaka, akaikin'ny tsena sy ny lalana.", 28000000, 'trano', 'Fianarantsoa', 1, 0, 190, 16, 140, 1],
  ['Mpandrafitra za-draharaha', 'Manamboatra varavarana, varavarankely ary fanaka hazo.', 25000, 'asa', 'Antananarivo', 3, 0, 210, 9, 61, 1],
  ['Fanamboarana fiara', 'Mekanisiana za-draharaha: motera sy frein.', 20000, 'asa', 'Toamasina', 3, 0, 230, 8, 55, 1],
  ["Lesona matematika ho an'ny mpianatra", "Lesona tsotra sy mazava, an-tserasera na mivantana.", 12000, 'services', 'Antananarivo', 6, 0, 250, 14, 88, 1],
  ["Fitaterana entana isan'andro", 'Fiara fitaterana entana manerana ny tanàna sy ny manodidina.', 35000, 'services', 'Mahajanga', 7, 0, 270, 10, 67, 1],
  ['Renault 4 mandeha tsara', "Fiara taloha nefa karakara, mandeha isan'andro.", 9500000, 'fiara', 'Antananarivo', 2, 0, 290, 18, 152, 2],
  ['Nissan pickup 4x4', 'Pickup matanjaka, mety amin’ny lalana sarotra.', 26000000, 'fiara', 'Mahajanga', 2, 0, 310, 21, 178, 3],
  ['iPhone 11 64GB', 'Telefaona madio, batterie tsara, misy boîtier.', 950000, 'telephone', 'Antananarivo', 4, 0, 330, 25, 198, 1],
  ['Tablette Samsung 10 pouces', 'Tablette miasa tsara, mety amin’ny fianarana.', 420000, 'telephone', 'Antsiranana', 4, 0, 350, 11, 76, 1],
  ['Latabatra sy seza hazo', 'Fitaovana an-trano voakarakara tsara, azo alaina anio.', 85000, 'hafa', 'Antananarivo', 8, 0, 370, 6, 47, 1],
  ['Fitaovana fambolena', 'Angady, fangady ary fitaovana hafa ho an’ny tany.', 65000, 'hafa', 'Fianarantsoa', 8, 0, 390, 8, 51, 1]
];

export const seedListings = ROWS.map(
  ([title, description, price, category, location, s, premium, ageH, likes, views, photos], i) => ({
    id: i + 1,
    title, description, price, category, location,
    images: POOL[category].slice(0, photos).map(img),
    seller: SELLERS[s],
    createdAt: Date.now() - ageH * H,
    likes, views,
    isPremium: Boolean(premium),
    commentsData: [],
    isLiked: false,
    status: 'approved',
    reports: 0,
    premiumUntil: null
  })
);
