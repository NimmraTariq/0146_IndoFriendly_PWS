-- Initial Yogyakarta places seed data (SRS section 6.2 & Issue C-04).
-- Run after schema.sql, seed.sql, and seed_admin.php. Safe to run multiple times (idempotent).
USE indofriendly;

-- ============================================================
-- Category 1: Budget Groceries (4 places)
-- ============================================================
INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Pasar Gamping', 'Jl. Wates Km 4.5, Ambarketawang, Gamping', 'Gamping',
       'Large traditional market near UMY selling affordable fresh vegetables, fruits, spices, rice, and daily cooking essentials.',
       'BUDGET', 'Indonesia', NULL, '04:00 - 15:00', NULL, NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Budget Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Pasar Gamping')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Mirota Pasaraya Godean', 'Jl. Godean Km 2.8, Ngestiharjo, Kasihan', 'Kasihan',
       'Student-friendly supermarket with affordable packaged groceries, instant noodles, toiletries, and household supplies.',
       'BUDGET', 'Indonesia', NULL, '08:00 - 21:30', '(0274) 618888', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Budget Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Mirota Pasaraya Godean')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Pasar Prawirotaman', 'Jl. Parangtritis No. 103, Brontokusuman', 'Prawirotaman',
       'Clean, modernized traditional market with fresh produce, eggs, meat, herbs, and budget-friendly snacks popular with students and expats.',
       'BUDGET', 'Indonesia', NULL, '05:00 - 16:00', NULL, NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Budget Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Pasar Prawirotaman')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Super Indo Sonosewu', 'Jl. Sonosewu Baru No. 45, Ngestiharjo', 'Kasihan',
       'Everyday grocery chain close to the UMY campus offering regular discounts on produce, dairy, frozen food, and staples.',
       'BUDGET', 'Indonesia', NULL, '08:00 - 22:00', '(0274) 412345', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Budget Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Super Indo Sonosewu')
LIMIT 1;

-- ============================================================
-- Category 2: Imported Groceries (4 places)
-- ============================================================
INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Sakinah Mart (East Asian & Imported)', 'Jl. Kaliurang Km 5.2, Caturtunggal', 'Sleman',
       'Specialty mini-mart stocking Korean, Japanese, and Chinese sauces, ramyeon, snacks, frozen dumplings, and imported noodles.',
       'MODERATE', 'Korea / Japan', NULL, '09:00 - 21:00', '0812-2700-1122', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Imported Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Sakinah Mart (East Asian & Imported)')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Toko Rempah Timur Tengah Jogja', 'Jl. Tamantirto No. 18, Kasihan', 'Tamantirto',
       'Small specialty shop offering basmati rice, Middle Eastern and South Asian spices, chickpeas, dates, ghee, and masala mixes.',
       'MODERATE', 'South Asia / Middle East', NULL, '09:00 - 20:00', '0813-9100-4455', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Imported Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Toko Rempah Timur Tengah Jogja')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Supermarket Hero Ambarrukmo Plaza', 'Jl. Laksda Adisucipto, Lower Ground, Caturtunggal', 'Sleman',
       'Upscale supermarket carrying Western cheeses, olive oil, baking supplies, cereals, imported snacks, and international condiments.',
       'PREMIUM', 'International / Western', NULL, '10:00 - 22:00', '(0274) 4331000', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Imported Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Supermarket Hero Ambarrukmo Plaza')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Jogja Korean Mart Seturan', 'Jl. Seturan Raya No. 88, Caturtunggal', 'Seturan',
       'Dedicated Korean grocery store with gochujang, kimchi, tteokbokki, halal-labeled instant noodles, and imported drinks.',
       'MODERATE', 'Korea', NULL, '10:00 - 21:00', '0856-4300-7788', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Imported Groceries'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Jogja Korean Mart Seturan')
LIMIT 1;

-- ============================================================
-- Category 3: Cultural Clothing (Buy) (4 places)
-- ============================================================
INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Pasar Beringharjo (Batik Section)', 'Jl. Margo Mulyo No. 16, Ngupasan', 'Malioboro',
       'Historic market in central Yogyakarta offering budget-friendly batik shirts, dresses, sarongs, and fabrics where polite bargaining is common.',
       'BUDGET', 'Indonesia (Javanese)', NULL, '08:30 - 17:00', NULL, NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Buy)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Pasar Beringharjo (Batik Section)')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Mirota Batik Malioboro (Hamzah Batik)', 'Jl. Margo Mulyo No. 9, Ngupasan', 'Malioboro',
       'Iconic fixed-price store carrying batik outfits, traditional Javanese wear, kebaya, scarves, and cultural souvenirs.',
       'MODERATE', 'Indonesia', NULL, '09:00 - 21:00', '(0274) 588524', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Buy)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Mirota Batik Malioboro (Hamzah Batik)')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Batik Keris Malioboro Mall', 'Jl. Malioboro No. 52-58, Suryatmajan', 'Malioboro',
       'Well-known boutique selling high-quality ready-to-wear formal batik and hand-drawn traditional garments for ceremonies.',
       'PREMIUM', 'Indonesia', NULL, '10:00 - 21:30', '(0274) 551888', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Buy)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Batik Keris Malioboro Mall')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Al-Madinah Modest & Cultural Wear', 'Jl. Ringroad Selatan No. 12, Tamantirto', 'Kasihan',
       'Shop near UMY selling affordable thobes, abayas, kurtas, modest scarves, and festive traditional outfits for Eid and campus events.',
       'BUDGET', 'Middle East / South Asia', NULL, '09:00 - 20:30', '0819-0400-3321', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Buy)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Al-Madinah Modest & Cultural Wear')
LIMIT 1;

-- ============================================================
-- Category 4: Cultural Clothing (Rent) (4 places)
-- ============================================================
INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Sewa Baju Adat Nusantara Jogja', 'Jl. Bantul Km 4.2, Suryodiningratan', 'Bantul',
       'Rental studio offering regional Indonesian traditional costumes from Java, Sumatra, Bali, and Sulawesi for university cultural days.',
       'MODERATE', 'Indonesia', NULL, '09:00 - 18:00', '0812-2800-5566', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Rent)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Sewa Baju Adat Nusantara Jogja')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Griyo Busana Jawa Kasihan', 'Jl. Brawijaya No. 27, Tamantirto, Kasihan', 'Kasihan',
       'Affordable rental shop close to UMY for Javanese beskap, blangkon, kebaya, and jarik sets for graduations and cultural ceremonies.',
       'BUDGET', 'Indonesia (Javanese)', NULL, '08:30 - 17:30', '0857-2900-8811', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Rent)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Griyo Busana Jawa Kasihan')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'World Costume Rental Gejayan', 'Jl. Affandi No. 64, Gejayan, Caturtunggal', 'Sleman',
       'International costume rental featuring hanbok, kimono, sari, traditional robes, and formal event attire with accessory sets.',
       'MODERATE', 'International', NULL, '10:00 - 19:00', '0821-3400-9900', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Rent)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'World Costume Rental Gejayan')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Sasana Kebaya & Bridal Heritage', 'Jl. Magelang Km 5, Sinduadi, Mlati', 'Sleman',
       'Premium traditional attire rental providing tailored kebaya, songket, and royal Javanese ensembles for formal galas and weddings.',
       'PREMIUM', 'Indonesia', NULL, '09:00 - 19:00', '0811-2650-4411', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Cultural Clothing (Rent)'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Sasana Kebaya & Bridal Heritage')
LIMIT 1;

-- ============================================================
-- Category 5: Restaurants (4 places)
-- ============================================================
INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Warung Nasi Padang Sederhana UMY', 'Jl. Ringroad Barat, Tamantirto, Kasihan', 'Tamantirto',
       'Student-favorite Padang eatery near UMY serving rendang, ayam pop, and sayur nangka with bold spices at budget prices.',
       'BUDGET', 'Indonesia (Padang)', 'spicy', '09:00 - 21:30', '0812-3000-1414', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Restaurants'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Warung Nasi Padang Sederhana UMY')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Gudeg Yu Djum Wijilan', 'Jl. Wijilan No. 167, Panembahan, Kraton', 'Kraton',
       'Classic Yogyakarta restaurant famous for traditional sweet jackfruit stew (gudeg) served with chicken, egg, and spicy krecek.',
       'BUDGET', 'Indonesia (Javanese)', 'sweet', '07:00 - 22:00', '(0274) 370716', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Restaurants'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Gudeg Yu Djum Wijilan')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Taj Mahal Indian Kitchen Jogja', 'Jl. Prawirotaman No. 32, Brontokusuman', 'Prawirotaman',
       'Casual South Asian restaurant offering chicken biryani, butter chicken, garlic naan, samosas, and vegetarian curries with adjustable spice levels.',
       'MODERATE', 'India / South Asia', 'spicy', '11:30 - 22:00', '0813-2880-6677', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Restaurants'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Taj Mahal Indian Kitchen Jogja')
LIMIT 1;

INSERT INTO places (category_id, created_by, name, address, area, description, price_level, country_or_cuisine, taste_tag, opening_hours, contact_info, created_at, updated_at)
SELECT c.id, u.id, 'Al-Ameer Middle Eastern Grill', 'Jl. Kaliurang Km 5.6, Caturtunggal', 'Sleman',
       'Halal Middle Eastern restaurant serving mandi rice, shawarma, falafel, hummus, and grilled kebabs popular with international students.',
       'MODERATE', 'Middle East', 'savory', '11:00 - 22:30', '0817-4100-2233', NOW(), NOW()
FROM categories c JOIN users u ON u.role = 'ADMIN'
WHERE c.name = 'Restaurants'
  AND NOT EXISTS (SELECT 1 FROM places p WHERE p.name = 'Al-Ameer Middle Eastern Grill')
LIMIT 1;
