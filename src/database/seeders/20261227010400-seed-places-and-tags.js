'use strict';

const PLACES = [
  // Category 1: Budget Groceries (4)
  {
    category: 'Budget Groceries',
    name: 'Pasar Gamping',
    address: 'Jl. Wates Km 4.5, Ambarketawang, Gamping',
    area: 'Gamping',
    description: 'Large traditional market near UMY selling affordable fresh vegetables, fruits, spices, rice, and daily cooking essentials.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '04:00 - 15:00',
    contact_info: null,
    tags: ['near-umy', 'budget-friendly', 'traditional', 'student-favorite'],
  },
  {
    category: 'Budget Groceries',
    name: 'Mirota Pasaraya Godean',
    address: 'Jl. Godean Km 2.8, Ngestiharjo, Kasihan',
    area: 'Kasihan',
    description: 'Student-friendly supermarket with affordable packaged groceries, instant noodles, toiletries, and household supplies.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '08:00 - 21:30',
    contact_info: '(0274) 618888',
    tags: ['near-umy', 'budget-friendly', 'student-favorite'],
  },
  {
    category: 'Budget Groceries',
    name: 'Pasar Prawirotaman',
    address: 'Jl. Parangtritis No. 103, Brontokusuman',
    area: 'Prawirotaman',
    description: 'Clean, modernized traditional market with fresh produce, eggs, meat, herbs, and budget-friendly snacks popular with students and expats.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '05:00 - 16:00',
    contact_info: null,
    tags: ['budget-friendly', 'english-friendly', 'traditional'],
  },
  {
    category: 'Budget Groceries',
    name: 'Super Indo Sonosewu',
    address: 'Jl. Sonosewu Baru No. 45, Ngestiharjo',
    area: 'Kasihan',
    description: 'Everyday grocery chain close to the UMY campus offering regular discounts on produce, dairy, frozen food, and staples.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '08:00 - 22:00',
    contact_info: '(0274) 412345',
    tags: ['near-umy', 'budget-friendly', 'halal'],
  },

  // Category 2: Imported Groceries (4)
  {
    category: 'Imported Groceries',
    name: 'Sakinah Mart (East Asian & Imported)',
    address: 'Jl. Kaliurang Km 5.2, Caturtunggal',
    area: 'Sleman',
    description: 'Specialty mini-mart stocking Korean, Japanese, and Chinese sauces, ramyeon, snacks, frozen dumplings, and imported noodles.',
    price_level: 'MODERATE',
    country_or_cuisine: 'Korea / Japan',
    taste_tag: null,
    opening_hours: '09:00 - 21:00',
    contact_info: '0812-2700-1122',
    tags: ['imported', 'student-favorite'],
  },
  {
    category: 'Imported Groceries',
    name: 'Toko Rempah Timur Tengah Jogja',
    address: 'Jl. Tamantirto No. 18, Kasihan',
    area: 'Tamantirto',
    description: 'Small specialty shop offering basmati rice, Middle Eastern and South Asian spices, chickpeas, dates, ghee, and masala mixes.',
    price_level: 'MODERATE',
    country_or_cuisine: 'South Asia / Middle East',
    taste_tag: null,
    opening_hours: '09:00 - 20:00',
    contact_info: '0813-9100-4455',
    tags: ['halal', 'near-umy', 'imported', 'vegetarian-friendly'],
  },
  {
    category: 'Imported Groceries',
    name: 'Supermarket Hero Ambarrukmo Plaza',
    address: 'Jl. Laksda Adisucipto, Lower Ground, Caturtunggal',
    area: 'Sleman',
    description: 'Upscale supermarket carrying Western cheeses, olive oil, baking supplies, cereals, imported snacks, and international condiments.',
    price_level: 'PREMIUM',
    country_or_cuisine: 'International / Western',
    taste_tag: null,
    opening_hours: '10:00 - 22:00',
    contact_info: '(0274) 4331000',
    tags: ['imported', 'english-friendly'],
  },
  {
    category: 'Imported Groceries',
    name: 'Jogja Korean Mart Seturan',
    address: 'Jl. Seturan Raya No. 88, Caturtunggal',
    area: 'Seturan',
    description: 'Dedicated Korean grocery store with gochujang, kimchi, tteokbokki, halal-labeled instant noodles, and imported drinks.',
    price_level: 'MODERATE',
    country_or_cuisine: 'Korea',
    taste_tag: null,
    opening_hours: '10:00 - 21:00',
    contact_info: '0856-4300-7788',
    tags: ['halal', 'imported', 'spicy', 'student-favorite'],
  },

  // Category 3: Cultural Clothing (Buy) (4)
  {
    category: 'Cultural Clothing (Buy)',
    name: 'Pasar Beringharjo (Batik Section)',
    address: 'Jl. Margo Mulyo No. 16, Ngupasan',
    area: 'Malioboro',
    description: 'Historic market in central Yogyakarta offering budget-friendly batik shirts, dresses, sarongs, and fabrics where polite bargaining is common.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia (Javanese)',
    taste_tag: null,
    opening_hours: '08:30 - 17:00',
    contact_info: null,
    tags: ['budget-friendly', 'traditional', 'student-favorite'],
  },
  {
    category: 'Cultural Clothing (Buy)',
    name: 'Mirota Batik Malioboro (Hamzah Batik)',
    address: 'Jl. Margo Mulyo No. 9, Ngupasan',
    area: 'Malioboro',
    description: 'Iconic fixed-price store carrying batik outfits, traditional Javanese wear, kebaya, scarves, and cultural souvenirs.',
    price_level: 'MODERATE',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '09:00 - 21:00',
    contact_info: '(0274) 588524',
    tags: ['traditional', 'english-friendly'],
  },
  {
    category: 'Cultural Clothing (Buy)',
    name: 'Batik Keris Malioboro Mall',
    address: 'Jl. Malioboro No. 52-58, Suryatmajan',
    area: 'Malioboro',
    description: 'Well-known boutique selling high-quality ready-to-wear formal batik and hand-drawn traditional garments for ceremonies.',
    price_level: 'PREMIUM',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '10:00 - 21:30',
    contact_info: '(0274) 551888',
    tags: ['traditional', 'english-friendly'],
  },
  {
    category: 'Cultural Clothing (Buy)',
    name: 'Al-Madinah Modest & Cultural Wear',
    address: 'Jl. Ringroad Selatan No. 12, Tamantirto',
    area: 'Kasihan',
    description: 'Shop near UMY selling affordable thobes, abayas, kurtas, modest scarves, and festive traditional outfits for Eid and campus events.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Middle East / South Asia',
    taste_tag: null,
    opening_hours: '09:00 - 20:30',
    contact_info: '0819-0400-3321',
    tags: ['near-umy', 'budget-friendly', 'traditional', 'halal'],
  },

  // Category 4: Cultural Clothing (Rent) (4)
  {
    category: 'Cultural Clothing (Rent)',
    name: 'Sewa Baju Adat Nusantara Jogja',
    address: 'Jl. Bantul Km 4.2, Suryodiningratan',
    area: 'Bantul',
    description: 'Rental studio offering regional Indonesian traditional costumes from Java, Sumatra, Bali, and Sulawesi for university cultural days.',
    price_level: 'MODERATE',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '09:00 - 18:00',
    contact_info: '0812-2800-5566',
    tags: ['traditional', 'student-favorite'],
  },
  {
    category: 'Cultural Clothing (Rent)',
    name: 'Griyo Busana Jawa Kasihan',
    address: 'Jl. Brawijaya No. 27, Tamantirto, Kasihan',
    area: 'Kasihan',
    description: 'Affordable rental shop close to UMY for Javanese beskap, blangkon, kebaya, and jarik sets for graduations and cultural ceremonies.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia (Javanese)',
    taste_tag: null,
    opening_hours: '08:30 - 17:30',
    contact_info: '0857-2900-8811',
    tags: ['near-umy', 'budget-friendly', 'traditional'],
  },
  {
    category: 'Cultural Clothing (Rent)',
    name: 'World Costume Rental Gejayan',
    address: 'Jl. Affandi No. 64, Gejayan, Caturtunggal',
    area: 'Sleman',
    description: 'International costume rental featuring hanbok, kimono, sari, traditional robes, and formal event attire with accessory sets.',
    price_level: 'MODERATE',
    country_or_cuisine: 'International',
    taste_tag: null,
    opening_hours: '10:00 - 19:00',
    contact_info: '0821-3400-9900',
    tags: ['imported', 'english-friendly', 'student-favorite'],
  },
  {
    category: 'Cultural Clothing (Rent)',
    name: 'Sasana Kebaya & Bridal Heritage',
    address: 'Jl. Magelang Km 5, Sinduadi, Mlati',
    area: 'Sleman',
    description: 'Premium traditional attire rental providing tailored kebaya, songket, and royal Javanese ensembles for formal galas and weddings.',
    price_level: 'PREMIUM',
    country_or_cuisine: 'Indonesia',
    taste_tag: null,
    opening_hours: '09:00 - 19:00',
    contact_info: '0811-2650-4411',
    tags: ['traditional'],
  },

  // Category 5: Restaurants (4)
  {
    category: 'Restaurants',
    name: 'Warung Nasi Padang Sederhana UMY',
    address: 'Jl. Ringroad Barat, Tamantirto, Kasihan',
    area: 'Tamantirto',
    description: 'Student-favorite Padang eatery near UMY serving rendang, ayam pop, and sayur nangka with bold spices at budget prices.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia (Padang)',
    taste_tag: 'spicy',
    opening_hours: '09:00 - 21:30',
    contact_info: '0812-3000-1414',
    tags: ['halal', 'near-umy', 'budget-friendly', 'spicy', 'student-favorite'],
  },
  {
    category: 'Restaurants',
    name: 'Gudeg Yu Djum Wijilan',
    address: 'Jl. Wijilan No. 167, Panembahan, Kraton',
    area: 'Kraton',
    description: 'Classic Yogyakarta restaurant famous for traditional sweet jackfruit stew (gudeg) served with chicken, egg, and spicy krecek.',
    price_level: 'BUDGET',
    country_or_cuisine: 'Indonesia (Javanese)',
    taste_tag: 'sweet',
    opening_hours: '07:00 - 22:00',
    contact_info: '(0274) 370716',
    tags: ['halal', 'budget-friendly', 'sweet', 'traditional', 'student-favorite'],
  },
  {
    category: 'Restaurants',
    name: 'Taj Mahal Indian Kitchen Jogja',
    address: 'Jl. Prawirotaman No. 32, Brontokusuman',
    area: 'Prawirotaman',
    description: 'Casual South Asian restaurant offering chicken biryani, butter chicken, garlic naan, samosas, and vegetarian curries with adjustable spice levels.',
    price_level: 'MODERATE',
    country_or_cuisine: 'India / South Asia',
    taste_tag: 'spicy',
    opening_hours: '11:30 - 22:00',
    contact_info: '0813-2880-6677',
    tags: ['halal', 'spicy', 'vegetarian-friendly', 'english-friendly'],
  },
  {
    category: 'Restaurants',
    name: 'Al-Ameer Middle Eastern Grill',
    address: 'Jl. Kaliurang Km 5.6, Caturtunggal',
    area: 'Sleman',
    description: 'Halal Middle Eastern restaurant serving mandi rice, shawarma, falafel, hummus, and grilled kebabs popular with international students.',
    price_level: 'MODERATE',
    country_or_cuisine: 'Middle East',
    taste_tag: 'savory',
    opening_hours: '11:00 - 22:30',
    contact_info: '0817-4100-2233',
    tags: ['halal', 'vegetarian-friendly', 'english-friendly', 'student-favorite'],
  },
];

module.exports = {
  PLACES,

  async up(queryInterface) {
    const [admins] = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE role = 'ADMIN' ORDER BY id ASC LIMIT 1;"
    );
    if (admins.length === 0) {
      throw new Error('Cannot seed places: no ADMIN user found. Run seed-admin first.');
    }
    const adminId = admins[0].id;

    const [categories] = await queryInterface.sequelize.query('SELECT id, name FROM categories;');
    const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

    const [tags] = await queryInterface.sequelize.query('SELECT id, slug FROM tags;');
    const tagMap = new Map(tags.map((t) => [t.slug, t.id]));

    const [existingPlaces] = await queryInterface.sequelize.query('SELECT id, name FROM places;');
    const placeMap = new Map(existingPlaces.map((p) => [p.name, p.id]));

    const now = new Date();
    const toInsert = PLACES.filter((p) => !placeMap.has(p.name)).map((p) => ({
      category_id: categoryMap.get(p.category),
      created_by: adminId,
      name: p.name,
      address: p.address,
      area: p.area,
      description: p.description,
      price_level: p.price_level,
      country_or_cuisine: p.country_or_cuisine,
      taste_tag: p.taste_tag,
      opening_hours: p.opening_hours,
      contact_info: p.contact_info,
      created_at: now,
      updated_at: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('places', toInsert);
    }

    const [allPlaces] = await queryInterface.sequelize.query('SELECT id, name FROM places;');
    const updatedPlaceMap = new Map(allPlaces.map((p) => [p.name, p.id]));

    const [existingLinks] = await queryInterface.sequelize.query('SELECT place_id, tag_id FROM place_tags;');
    const linkSet = new Set(existingLinks.map((l) => `${l.place_id}:${l.tag_id}`));

    const linksToInsert = [];
    for (const p of PLACES) {
      const placeId = updatedPlaceMap.get(p.name);
      if (!placeId) continue;
      for (const slug of p.tags || []) {
        const tagId = tagMap.get(slug);
        if (!tagId) continue;
        const key = `${placeId}:${tagId}`;
        if (!linkSet.has(key)) {
          linksToInsert.push({ place_id: placeId, tag_id: tagId, created_at: now });
          linkSet.add(key);
        }
      }
    }

    if (linksToInsert.length > 0) {
      await queryInterface.bulkInsert('place_tags', linksToInsert);
    }
  },

  async down(queryInterface) {
    const names = PLACES.map((p) => p.name);
    await queryInterface.bulkDelete('places', { name: names });
  },
};
