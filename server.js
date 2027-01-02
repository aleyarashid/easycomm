import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const DIST_DIR = path.join(__dirname, 'dist');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const ASSET_VERSION = '1.0.0';

fs.mkdirSync(path.join(UPLOAD_DIR, 'categories'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'subcategories'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'products'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'products', 'thumbnails'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'seo'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'sliders'), { recursive: true });

// ---------------------------------------------------------------------------
// In-Memory Data Store (seeded identically to database/seeders/DatabaseSeeder.php)
// ---------------------------------------------------------------------------
const nowIso = () => new Date().toISOString();
const todayStr = () => new Date().toISOString().slice(0, 10);
const addMonthsStr = (months) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
};
const slugify = (str) =>
    String(str || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const seq = {
    user: 1,
    country: 1,
    city: 1,
    category: 1,
    subcategory: 1,
    genderGroup: 1,
    unit: 1,
    discount: 1,
    seoSetting: 1,
    homeSlider: 1,
    wishlist: 1,
    color: 1,
    size: 1,
    product: 1,
    thumbnail: 1,
    inventory: 1,
    ledger: 1,
    cart: 1,
    coupon: 1,
    order: 1,
    billing: 1,
    orderProduct: 1,
    faq: 1,
};

const db = {
    users: [],
    countries: [],
    cities: [],
    categories: [],
    subcategories: [],
    genderGroups: [],
    units: [],
    discounts: [],
    seoSettings: [],
    homeSliders: [],
    wishlists: [],
    colors: [],
    sizes: [],
    products: [],
    thumbnails: [],
    inventories: [],
    itemLedgers: [],
    carts: [],
    coupons: [],
    orders: [],
    billings: [],
    orderProducts: [],
    faqs: [],
};

function seedDatabase() {
    db.users.push(
        {
            id: seq.user++,
            name: 'Store Admin',
            email: 'admin@easycommerce.local',
            password: bcrypt.hashSync('admin123', 10),
            role: 'admin',
            is_admin: true,
            country: null,
            phone: null,
            address: null,
            email_verified_at: nowIso(),
            created_at: nowIso(),
        },
        {
            id: seq.user++,
            name: 'Alex Morgan',
            email: 'customer@easycommerce.local',
            password: bcrypt.hashSync('customer123', 10),
            role: 'customer',
            is_admin: false,
            country: 'United States',
            phone: '+1 555-0148',
            address: '420 Market Street, Suite 300',
            email_verified_at: nowIso(),
            created_at: nowIso(),
        },
    );

    const countryMap = {
        'United States': ['New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle'],
        Bangladesh: ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna'],
        'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Edinburgh'],
    };
    for (const [countryName, cityList] of Object.entries(countryMap)) {
        const country = { id: seq.country++, name: countryName };
        db.countries.push(country);
        for (const cityName of cityList) {
            db.cities.push({ id: seq.city++, country_id: country.id, name: cityName });
        }
    }

    const apparel = { id: seq.category++, category_name: 'Apparel', category_image: null, accent: '#1e3a5f', deleted_at: null, created_at: nowIso() };
    const footwear = { id: seq.category++, category_name: 'Footwear', category_image: null, accent: '#0f766e', deleted_at: null, created_at: nowIso() };
    const electronics = { id: seq.category++, category_name: 'Electronics', category_image: null, accent: '#334155', deleted_at: null, created_at: nowIso() };
    const accessories = { id: seq.category++, category_name: 'Accessories', category_image: null, accent: '#9a3412', deleted_at: null, created_at: nowIso() };
    db.categories.push(apparel, footwear, electronics, accessories);

    const tees = { id: seq.subcategory++, category_id: apparel.id, subcategory_name: 'T-Shirts & Tops', subcategory_image: null, remarks: 'Everyday cotton tees and tops', deleted_at: null, created_at: nowIso() };
    const outer = { id: seq.subcategory++, category_id: apparel.id, subcategory_name: 'Outerwear', subcategory_image: null, remarks: 'Jackets and seasonal shells', deleted_at: null, created_at: nowIso() };
    const sneakers = { id: seq.subcategory++, category_id: footwear.id, subcategory_name: 'Sneakers', subcategory_image: null, remarks: 'Casual low-top leather footwear', deleted_at: null, created_at: nowIso() };
    const audio = { id: seq.subcategory++, category_id: electronics.id, subcategory_name: 'Audio', subcategory_image: null, remarks: 'Wireless headphones and sound gear', deleted_at: null, created_at: nowIso() };
    const bags = { id: seq.subcategory++, category_id: accessories.id, subcategory_name: 'Bags', subcategory_image: null, remarks: 'Commuter backpacks and carryalls', deleted_at: null, created_at: nowIso() };
    db.subcategories.push(tees, outer, sneakers, audio, bags);

    const navy = { id: seq.color++, color_name: 'Navy', color_code: '#1e293b', deleted_at: null, created_at: nowIso() };
    const slate = { id: seq.color++, color_name: 'Steel Gray', color_code: '#64748b', deleted_at: null, created_at: nowIso() };
    const crimson = { id: seq.color++, color_name: 'Crimson', color_code: '#dc143c', deleted_at: null, created_at: nowIso() };
    db.colors.push(navy, slate, crimson);

    const male = { id: seq.genderGroup++, group_name: 'Male', remarks: "Men's sizing and products", deleted_at: null, created_at: nowIso() };
    const female = { id: seq.genderGroup++, group_name: 'Female', remarks: "Women's sizing and products", deleted_at: null, created_at: nowIso() };
    const boyz = { id: seq.genderGroup++, group_name: 'Boyz', remarks: "Boys' sizing and products", deleted_at: null, created_at: nowIso() };
    const girls = { id: seq.genderGroup++, group_name: 'Girls', remarks: "Girls' sizing and products", deleted_at: null, created_at: nowIso() };
    const unisex = { id: seq.genderGroup++, group_name: 'Unisex', remarks: 'Universal sizing and products', deleted_at: null, created_at: nowIso() };
    db.genderGroups.push(male, female, boyz, girls, unisex);

    const szM = { id: seq.size++, gender_group_id: male.id, size_name: 'M', remarks: "Men's standard medium fit", deleted_at: null, created_at: nowIso() };
    const szL = { id: seq.size++, gender_group_id: male.id, size_name: 'L', remarks: "Men's standard large fit", deleted_at: null, created_at: nowIso() };
    const szFemaleM = { id: seq.size++, gender_group_id: female.id, size_name: 'M', remarks: "Women's standard medium fit", deleted_at: null, created_at: nowIso() };
    const szStd = { id: seq.size++, gender_group_id: unisex.id, size_name: 'One Size', remarks: 'Adjustable universal sizing', deleted_at: null, created_at: nowIso() };
    db.sizes.push(szM, szL, szFemaleM, szStd);

    const piece = { id: seq.unit++, unit_name: 'Piece', short_code: 'pcs', remarks: 'Single item unit', deleted_at: null, created_at: nowIso() };
    const pair = { id: seq.unit++, unit_name: 'Pair', short_code: 'pr', remarks: 'Sold as a matching pair', deleted_at: null, created_at: nowIso() };
    const setUnit = { id: seq.unit++, unit_name: 'Set', short_code: 'set', remarks: 'Multi-item bundle set', deleted_at: null, created_at: nowIso() };
    const boxUnit = { id: seq.unit++, unit_name: 'Box', short_code: 'box', remarks: 'Boxed packaging unit', deleted_at: null, created_at: nowIso() };
    const kgUnit = { id: seq.unit++, unit_name: 'Kilogram', short_code: 'kg', remarks: 'Weight-based unit', deleted_at: null, created_at: nowIso() };
    db.units.push(piece, pair, setUnit, boxUnit, kgUnit);

    const disc10 = { id: seq.discount++, name: 'Seasonal 10%', type: 1, value: 10, start_date: todayStr(), end_date: addMonthsStr(6), is_active: true, remarks: 'Seasonal 10% markdown', deleted_at: null, created_at: nowIso() };
    const disc15 = { id: seq.discount++, name: 'Clearance 15%', type: 1, value: 15, start_date: todayStr(), end_date: addMonthsStr(6), is_active: true, remarks: 'Outerwear & clearance savings', deleted_at: null, created_at: nowIso() };
    const disc20 = { id: seq.discount++, name: 'Audio Sale 20%', type: 1, value: 20, start_date: todayStr(), end_date: addMonthsStr(6), is_active: true, remarks: 'Featured electronics promo', deleted_at: null, created_at: nowIso() };
    const discFlat15 = { id: seq.discount++, name: 'Flat $15 Off', type: 2, value: 15, start_date: todayStr(), end_date: addMonthsStr(6), is_active: true, remarks: 'Fixed amount off selected products', deleted_at: null, created_at: nowIso() };
    db.discounts.push(disc10, disc15, disc20, discFlat15);

    db.seoSettings.push(
        {
            id: seq.seoSetting++,
            page_key: 'home',
            page_label: 'Home Page',
            meta_title: 'EasyCommerce — Everyday Essentials, Curated to Last',
            meta_keywords: 'easycommerce, apparel, footwear, electronics, accessories, online store',
            meta_description: 'Browse apparel, footwear, electronics, and everyday accessories with dynamic discounts, real-time stock, verified reviews, and wishlists.',
            og_title: 'EasyCommerce — Curated Essentials Store',
            og_description: 'Discover everyday apparel, sneakers, wireless audio, and commuter gear with live discounts and instant wishlist saving.',
            og_image: null,
            content_html: null,
            updated_at: nowIso(),
        },
        {
            id: seq.seoSetting++,
            page_key: 'about',
            page_label: 'About Us',
            meta_title: 'About Us — EasyCommerce',
            meta_keywords: 'about easycommerce, our story, quality essentials, sustainable retail',
            meta_description: 'Learn how EasyCommerce curates durable everyday essentials with honest pricing, dynamic discounts, and attentive customer support.',
            og_title: 'About EasyCommerce — Our Story & Standards',
            og_description: 'Durable essentials crafted to last, backed by transparent pricing and responsive care.',
            og_image: null,
            content_html: '<h2>Built for Everyday Longevity</h2><p>EasyCommerce began with a straightforward idea: make well-crafted essentials easy to discover, fairly priced, and genuinely durable. From heavyweight organic cotton basics to weather-ready outerwear and commuter audio gear, every product is selected for daily reliability.</p><h3>What Guides Us</h3><ul><li><strong>Honest materials:</strong> Combed organic cotton, full-grain leather, and waxed canvas built to age well.</li><li><strong>Transparent pricing:</strong> Dynamic seasonal discounts applied automatically with zero hidden markups.</li><li><strong>Customer-first care:</strong> Easy 30-day returns, verified buyer reviews, and saved wishlists.</li></ul><p>Have a question about sizing, shipping, or an order? Visit our FAQ or reach out to our support team anytime.</p>',
            updated_at: nowIso(),
        },
        {
            id: seq.seoSetting++,
            page_key: 'shop',
            page_label: 'Shop Catalog',
            meta_title: 'Shop Catalog — EasyCommerce',
            meta_keywords: 'shop catalog, apparel, footwear, audio, bags, filters',
            meta_description: 'Filter EasyCommerce products by category, gender group, color, size, and price range.',
            og_title: 'Explore the EasyCommerce Catalog',
            og_description: 'Shop curated apparel, footwear, electronics, and accessories with real-time variant stock.',
            og_image: null,
            content_html: null,
            updated_at: nowIso(),
        },
    );

    const seedProducts = [
        [
            apparel.id, tees.id, male.id, piece.id, disc10.id,
            'Heavyweight Cotton Crew Tee', 45, 'Northline',
            '<p>Soft <strong>240gsm</strong> combed organic cotton tee built for everyday wear.</p>',
            '<p>Knitted from ring-spun organic cotton with a structured ribbed collar and double-needle hems that hold their shape wash after wash.</p><ul><li>100% organic combed cotton (240gsm)</li><li>Pre-shrunk relaxed fit</li><li>Breathable year-round weight</li></ul>',
            '<p><strong>Care:</strong> Machine wash cold with like colors. Tumble dry low or lay flat to dry.</p>',
            'heavyweight-cotton-crew-tee', 'APP-100101', [szM, szL],
        ],
        [
            apparel.id, outer.id, male.id, piece.id, disc15.id,
            'All-Weather Field Jacket', 165, 'Ridgeway',
            '<p>Water-resistant breathable shell with storm flap and zippered pockets.</p>',
            '<p>Engineered for transitional forecasts, the All-Weather Field Jacket pairs a DWR-treated matte shell with articulated sleeves and a breathable mesh lining.</p><ul><li>Weather-sealed YKK zippers</li><li>Adjustable drawcord waist and hood</li><li>Four exterior pockets plus inner media pocket</li></ul>',
            '<p><strong>Composition:</strong> 65% recycled nylon, 35% cotton canvas shell. Spot clean or gentle cold wash.</p>',
            'all-weather-field-jacket', 'APP-100102', [szM, szL],
        ],
        [
            footwear.id, sneakers.id, unisex.id, pair.id, null,
            'Transit Leather Low Sneaker', 120, 'Kestrel',
            '<p>Minimal full-grain leather low-top sneaker with cushioned rubber cupsole.</p>',
            '<p>Designed for city commutes and weekend miles alike, featuring supple LWG-certified leather uppers and a stitched natural rubber sole for lasting grip.</p><ul><li>Full-grain leather upper & breathable lining</li><li>Removable OrthoLite cushioned footbed</li><li>Hand-stitched low-profile cupsole</li></ul>',
            '<p><strong>Fit note:</strong> True to size. Wipe clean with a damp cloth and condition leather seasonally.</p>',
            'transit-leather-low-sneaker', 'FTW-200101', [szM, szL],
        ],
        [
            electronics.id, audio.id, unisex.id, setUnit.id, disc20.id,
            'Studio Wireless Headphones', 220, 'Sonora',
            '<p>Active noise cancelling over-ear headphones with <strong>38-hour</strong> battery life.</p>',
            '<p>Custom 40mm dynamic drivers deliver balanced studio clarity, while hybrid active noise cancellation quiets travel and office noise at the tap of a button.</p><ul><li>Hybrid ANC + Ambient Transparency mode</li><li>38h playtime (10-min quick charge = 4h)</li><li>Multipoint Bluetooth 5.3 & USB-C audio</li></ul>',
            '<p><strong>In the box:</strong> Headphones, hardshell travel case, braided USB-C cable, 3.5mm audio cable.</p>',
            'studio-wireless-headphones', 'ELC-300101', [szStd],
        ],
        [
            accessories.id, bags.id, unisex.id, piece.id, disc10.id,
            'Commuter Canvas Backpack', 95, 'Wayfarer',
            '<p>22L waxed canvas daypack with padded <strong>16-inch</strong> laptop compartment.</p>',
            '<p>Built to carry work essentials without bulk. Water-repellent waxed canvas resists daily rain while breathable shoulder straps keep long commutes comfortable.</p><ul><li>22L capacity with suspended 16&quot; laptop sleeve</li><li>Quick-access top pocket & luggage pass-through</li><li>Dual stretch water-bottle sleeves</li></ul>',
            '<p><strong>Dimensions:</strong> 46 &times; 30 &times; 16 cm. Weight: 880g. Spot clean with cool water.</p>',
            'commuter-canvas-backpack', 'ACC-400101', [szStd],
        ],
    ];

    seedProducts.forEach(([catId, subId, groupId, unitId, discountId, name, price, brand, short, longDesp, additionalInfo, slug, sku, sizes], idx) => {
        const createdAt = new Date(Date.now() - (seedProducts.length - idx) * 60000).toISOString();
        const rule = discountId ? db.discounts.find((d) => d.id === discountId) : null;
        const computed = rule ? computeDiscountedPrice(rule, price) : { discount_percent: 0, after_discount: price };
        const plainShort = stripHtml(short);
        const product = {
            id: seq.product++,
            category_id: catId,
            subcategory_id: subId,
            gender_group_id: groupId,
            unit_id: unitId,
            discount_id: discountId,
            product_name: name,
            price,
            discount: computed.discount_percent,
            after_discount: computed.after_discount,
            brand,
            short_desp: short,
            long_desp: longDesp,
            additional_info: additionalInfo,
            preview: null,
            slug,
            sku,
            meta_title: `${name} — ${brand} | EasyCommerce`,
            meta_keywords: `${name}, ${brand}, easycommerce`.toLowerCase(),
            meta_description: plainShort.slice(0, 160),
            og_title: `${name} — ${brand}`,
            og_description: plainShort.slice(0, 160),
            og_image: null,
            created_at: createdAt,
        };
        db.products.push(product);

        for (const c of [navy, slate, crimson]) {
            for (const s of sizes) {
                const qty = randInt(8, 25);
                db.inventories.push({
                    id: seq.inventory++,
                    product_id: product.id,
                    color_id: c.id,
                    size_id: s.id,
                    quantity: qty,
                });
                db.itemLedgers.push({
                    id: seq.ledger++,
                    product_id: product.id,
                    color_id: c.id,
                    size_id: s.id,
                    quantity_stockin: qty,
                    quantity_stockout: 0,
                    created_at: createdAt,
                });
            }
        }
    });

    const customer = db.users.find((u) => u.email === 'customer@easycommerce.local');
    const tee = db.products.find((p) => p.slug === 'heavyweight-cotton-crew-tee');
    const headphones = db.products.find((p) => p.slug === 'studio-wireless-headphones');

    if (customer && tee) {
        const order = {
            id: seq.order++,
            order_code: 'EC-SEED01',
            user_id: customer.id,
            sub_total: tee.after_discount,
            discount: 0,
            charge: 8,
            total: tee.after_discount + 8,
            coupon_code: null,
            payment_method: 1,
            order_status: 5,
            created_at: nowIso(),
        };
        db.orders.push(order);
        db.billings.push({
            id: seq.billing++,
            order_id: order.id,
            user_id: customer.id,
            name: customer.name,
            email: customer.email,
            mobile: customer.phone || '+1 555-0148',
            company: null,
            country_id: db.countries[0].id,
            city_id: db.cities[0].id,
            address: customer.address || '420 Market Street',
            zip: '94105',
            notes: null,
        });
        db.orderProducts.push({
            id: seq.orderProduct++,
            order_id: order.id,
            user_id: customer.id,
            product_id: tee.id,
            color_id: navy.id,
            size_id: szM.id,
            price: tee.after_discount,
            quantity: 1,
            star: 5,
            review: 'Super soft heavyweight cotton and the collar holds its shape nicely after washing.',
            is_approved: true,
            admin_reply: 'Thanks for the review, Alex! Glad you love the fit.',
            created_at: nowIso(),
        });
    }

    if (customer && headphones) {
        db.wishlists.push({
            id: seq.wishlist++,
            user_id: customer.id,
            product_id: headphones.id,
            created_at: nowIso(),
        });
    }

    db.coupons.push(
        { id: seq.coupon++, coupon_code: 'SAVE10', type: 1, discount: 10, validity: addMonthsStr(6), created_at: nowIso() },
        { id: seq.coupon++, coupon_code: 'FLAT20', type: 2, discount: 20, validity: addMonthsStr(6), created_at: nowIso() },
    );

    db.faqs.push(
        { id: seq.faq++, question: 'How long does shipping take?', answer: 'Standard shipping arrives in 3–5 business days.', created_at: nowIso() },
        { id: seq.faq++, question: 'What is your return policy?', answer: 'Unworn items may be returned within 30 days.', created_at: nowIso() },
        { id: seq.faq++, question: 'How do I use a coupon?', answer: 'Enter SAVE10 or FLAT20 on your cart page before checkout.', created_at: nowIso() },
    );

    db.homeSliders.push(
        {
            id: seq.homeSlider++,
            badge_text: 'New Collection',
            title: 'Everyday essentials, curated to last.',
            subtitle: 'Browse apparel, footwear, electronics, and accessories with real-time variant stock, dynamic discounts, and coupon codes.',
            image: null,
            button_text: 'Shop Catalog',
            button_link: '/shop',
            secondary_button_text: 'About Us',
            secondary_button_link: '/about',
            sort_order: 1,
            is_active: true,
            remarks: 'Primary homepage hero banner',
            deleted_at: null,
            created_at: nowIso(),
        },
        {
            id: seq.homeSlider++,
            badge_text: 'Audio Sale · 20% Off',
            title: 'Studio sound built for daily travel.',
            subtitle: 'Active noise cancellation, 38-hour battery life, and multipoint wireless comfort — priced with live promotional discounts.',
            image: null,
            button_text: 'Shop Electronics',
            button_link: `/shop?category_id=${electronics.id}`,
            secondary_button_text: 'View Headphones',
            secondary_button_link: '/product/studio-wireless-headphones',
            sort_order: 2,
            is_active: true,
            remarks: 'Featured electronics promo slide',
            deleted_at: null,
            created_at: nowIso(),
        },
        {
            id: seq.homeSlider++,
            badge_text: 'Seasonal Picks',
            title: 'Weather-ready layers & leather sneakers.',
            subtitle: 'Save up to 15% on outerwear and explore minimal full-grain footwear made for city commutes and weekend miles.',
            image: null,
            button_text: 'Explore Apparel',
            button_link: `/shop?category_id=${apparel.id}`,
            secondary_button_text: 'Browse Wishlist',
            secondary_button_link: '/wishlist',
            sort_order: 3,
            is_active: true,
            remarks: 'Seasonal apparel and footwear highlight',
            deleted_at: null,
            created_at: nowIso(),
        },
    );
}

seedDatabase();

// ---------------------------------------------------------------------------
// Data Helpers
// ---------------------------------------------------------------------------
const activeCategories = () =>
    db.categories
        .filter((c) => !c.deleted_at)
        .sort((a, b) => a.category_name.localeCompare(b.category_name));

const trashedCategories = () => db.categories.filter((c) => Boolean(c.deleted_at));

const findCategory = (id) => db.categories.find((c) => c.id === Number(id) && !c.deleted_at) || null;
const findAnyCategory = (id) => db.categories.find((c) => c.id === Number(id)) || null;
const activeSubcategories = () => db.subcategories.filter((s) => !s.deleted_at);
const trashedSubcategories = () => db.subcategories.filter((s) => Boolean(s.deleted_at));
const findSubcategory = (id) => db.subcategories.find((s) => s.id === Number(id) && !s.deleted_at) || null;
const findAnySubcategory = (id) => db.subcategories.find((s) => s.id === Number(id)) || null;
const activeGenderGroups = () =>
    db.genderGroups
        .filter((g) => !g.deleted_at)
        .sort((a, b) => a.group_name.localeCompare(b.group_name));
const trashedGenderGroups = () => db.genderGroups.filter((g) => Boolean(g.deleted_at));
const findGenderGroup = (id) => db.genderGroups.find((g) => g.id === Number(id)) || null;
const findActiveGenderGroup = (id) => db.genderGroups.find((g) => g.id === Number(id) && !g.deleted_at) || null;
const activeColors = () => db.colors.filter((c) => !c.deleted_at);
const trashedColors = () => db.colors.filter((c) => Boolean(c.deleted_at));
const findColor = (id) => db.colors.find((c) => c.id === Number(id)) || null;
const findActiveColor = (id) => db.colors.find((c) => c.id === Number(id) && !c.deleted_at) || null;
const activeSizes = () => db.sizes.filter((s) => !s.deleted_at);
const trashedSizes = () => db.sizes.filter((s) => Boolean(s.deleted_at));
const findSize = (id) => db.sizes.find((s) => s.id === Number(id)) || null;
const findActiveSize = (id) => db.sizes.find((s) => s.id === Number(id) && !s.deleted_at) || null;
const hydrateSize = (s) => {
    if (!s) return null;
    const g = s.gender_group_id ? findGenderGroup(s.gender_group_id) : null;
    return {
        ...s,
        gender_group: g ? { id: g.id, group_name: g.group_name, deleted_at: g.deleted_at } : null,
    };
};
const activeUnits = () =>
    db.units
        .filter((u) => !u.deleted_at)
        .sort((a, b) => a.unit_name.localeCompare(b.unit_name));
const trashedUnits = () => db.units.filter((u) => Boolean(u.deleted_at));
const findUnit = (id) => db.units.find((u) => u.id === Number(id)) || null;
const findActiveUnit = (id) => db.units.find((u) => u.id === Number(id) && !u.deleted_at) || null;

const activeDiscounts = () =>
    db.discounts
        .filter((d) => !d.deleted_at)
        .sort((a, b) => b.id - a.id);
const trashedDiscounts = () => db.discounts.filter((d) => Boolean(d.deleted_at));
const findDiscount = (id) => db.discounts.find((d) => d.id === Number(id)) || null;
const findActiveDiscount = (id) => db.discounts.find((d) => d.id === Number(id) && !d.deleted_at) || null;

function isDiscountCurrentlyActive(discount) {
    if (!discount || discount.deleted_at || !discount.is_active) return false;
    const today = todayStr();
    if (discount.start_date && today < discount.start_date) return false;
    if (discount.end_date && today > discount.end_date) return false;
    return true;
}

function computeDiscountedPrice(discount, rawPrice) {
    const price = Math.max(0, Math.round(Number(rawPrice) || 0));
    if (!isDiscountCurrentlyActive(discount)) {
        return { discount_percent: 0, after_discount: price };
    }
    const val = Math.max(0, Number(discount.value) || 0);
    if (Number(discount.type) === 1) {
        const pct = Math.min(100, val);
        return {
            discount_percent: Math.round(pct),
            after_discount: Math.max(0, Math.round(price - (price * pct) / 100)),
        };
    }
    const off = Math.min(price, val);
    const pct = price > 0 ? Math.round((off / price) * 100) : 0;
    return {
        discount_percent: pct,
        after_discount: Math.max(0, Math.round(price - off)),
    };
}

function syncProductsForDiscount(discount) {
    if (!discount) return;
    db.products.forEach((p) => {
        if (p.discount_id === discount.id) {
            const computed = computeDiscountedPrice(discount, p.price);
            p.discount = computed.discount_percent;
            p.after_discount = computed.after_discount;
        }
    });
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function stripHtml(html) {
    return String(html || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

const ALLOWED_HTML_TAGS = new Set([
    'p', 'br', 'div', 'span',
    'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'ins',
    'sub', 'sup', 'mark', 'small', 'big', 'font',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li',
    'blockquote', 'pre', 'code', 'hr',
    'a', 'img',
    'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'colgroup', 'col',
]);

const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|[a-z]{3,20}|transparent|inherit|initial)$/i;
const SAFE_FONT_FAMILY_RE = /^[a-z0-9\s,'"-]{1,120}$/i;
const SAFE_SIZE_RE = /^(?:auto|\d{1,4}(?:\.\d{1,2})?(?:px|pt|em|rem|%))$/i;
const SAFE_LINE_HEIGHT_RE = /^(?:normal|\d{1,3}(?:\.\d{1,2})?(?:px|em|rem|%)?)$/i;
const SAFE_BORDER_RE = /^\d{1,2}px\s+(?:solid|dashed|dotted|double|none)(?:\s+(?:#[0-9a-f]{3,8}|rgba?\([^;{}()]+\)|[a-z]{3,20}))?$/i;

function isSafeHref(href) {
    const cleaned = String(href || '').trim();
    if (!cleaned) return false;
    if (cleaned.startsWith('/') || cleaned.startsWith('#')) return !cleaned.startsWith('//');
    try {
        const u = new URL(cleaned);
        return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol);
    } catch {
        return false;
    }
}

function isSafeImageSrc(src) {
    const cleaned = String(src || '').trim();
    if (!cleaned) return false;
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(cleaned)) {
        return cleaned.length <= 750000;
    }
    if (cleaned.startsWith('/')) return !cleaned.startsWith('//');
    try {
        const u = new URL(cleaned);
        return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
        return false;
    }
}

function sanitizeRichStyle(rawStyle) {
    const input = String(rawStyle || '');
    if (!input || /(?:url\s*\(|expression\s*\(|javascript:|vbscript:|\\)/i.test(input)) return '';
    const kept = [];
    for (const part of input.split(';')) {
        const idx = part.indexOf(':');
        if (idx === -1) continue;
        const prop = part.slice(0, idx).trim().toLowerCase();
        const val = part.slice(idx + 1).trim();
        if (!val) continue;
        let ok = false;
        if (prop === 'color' || prop === 'background-color' || prop === 'border-color') ok = SAFE_COLOR_RE.test(val);
        else if (prop === 'font-family') ok = SAFE_FONT_FAMILY_RE.test(val) && !/(?:url|expression|javascript)/i.test(val);
        else if (prop === 'font-size') {
            ok = SAFE_SIZE_RE.test(val);
            const m = ok && val.match(/^(\d+(?:\.\d+)?)px$/i);
            if (m) ok = Number(m[1]) >= 8 && Number(m[1]) <= 72;
        }
        else if (prop === 'font-weight') ok = /^(?:normal|bold|bolder|lighter|[1-9]00)$/i.test(val);
        else if (prop === 'font-style') ok = /^(?:normal|italic|oblique)$/i.test(val);
        else if (prop === 'text-decoration') ok = /^(?:none|underline|line-through|overline)(?:\s+(?:underline|line-through|overline))*$/i.test(val);
        else if (prop === 'text-align') ok = /^(?:left|center|right|justify)$/i.test(val);
        else if (prop === 'line-height') ok = SAFE_LINE_HEIGHT_RE.test(val);
        else if (['margin-left', 'padding-left', 'text-indent', 'width', 'max-width', 'height'].includes(prop)) ok = SAFE_SIZE_RE.test(val);
        else if (prop === 'border') ok = SAFE_BORDER_RE.test(val);
        else if (prop === 'border-collapse') ok = /^(?:collapse|separate)$/i.test(val);
        else if (prop === 'vertical-align') ok = /^(?:top|middle|bottom|baseline|sub|super)$/i.test(val);
        if (ok) kept.push(`${prop}: ${val}`);
    }
    return kept.join('; ');
}

function getAttr(rawAttrs, name) {
    const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'i');
    const m = String(rawAttrs || '').match(re);
    if (!m) return null;
    const raw = m[1] ?? m[2] ?? m[3] ?? '';
    return raw
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
}

function sanitizeRichHtml(raw) {
    if (raw === null || raw === undefined) return null;
    const input = String(raw).trim();
    if (!input) return null;

    let cleaned = input.replace(
        /<\s*(script|style|iframe|object|embed|svg|math|template|form|input|button|textarea|select|noscript|head|title)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
        '',
    );
    cleaned = cleaned.replace(
        /<\s*(script|style|iframe|object|embed|svg|math|template|form|input|button|textarea|select|noscript|head|title)\b[^>]*\/?>/gi,
        '',
    );
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

    cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, rawTag, rawAttrs) => {
        const tag = rawTag.toLowerCase();
        if (!ALLOWED_HTML_TAGS.has(tag)) return '';
        const isClosing = match.startsWith('</');
        if (isClosing) return (tag === 'br' || tag === 'hr' || tag === 'img' || tag === 'col') ? '' : `</${tag}>`;

        const outAttrs = [];
        const styleVal = getAttr(rawAttrs, 'style');
        if (styleVal) {
            const cleanStyle = sanitizeRichStyle(styleVal);
            if (cleanStyle) outAttrs.push(`style="${escapeHtml(cleanStyle)}"`);
        }

        if (tag === 'a') {
            const href = getAttr(rawAttrs, 'href');
            const title = getAttr(rawAttrs, 'title');
            if (href && isSafeHref(href)) {
                outAttrs.push(`href="${escapeHtml(href.trim())}"`);
                outAttrs.push('target="_blank"');
                outAttrs.push('rel="noopener noreferrer"');
            }
            if (title) outAttrs.push(`title="${escapeHtml(title)}"`);
        } else if (tag === 'img') {
            const src = getAttr(rawAttrs, 'src');
            if (!src || !isSafeImageSrc(src)) return '';
            outAttrs.push(`src="${escapeHtml(src.trim())}"`);
            const alt = getAttr(rawAttrs, 'alt');
            if (alt !== null) outAttrs.push(`alt="${escapeHtml(alt)}"`);
            const title = getAttr(rawAttrs, 'title');
            if (title) outAttrs.push(`title="${escapeHtml(title)}"`);
            for (const dim of ['width', 'height']) {
                const dv = getAttr(rawAttrs, dim);
                if (dv && /^\d{1,4}%?$/.test(dv.trim())) outAttrs.push(`${dim}="${dv.trim()}"`);
            }
        } else if (tag === 'td' || tag === 'th') {
            for (const span of ['colspan', 'rowspan']) {
                const sv = getAttr(rawAttrs, span);
                if (sv && /^\d{1,2}$/.test(sv.trim())) outAttrs.push(`${span}="${sv.trim()}"`);
            }
        } else if (tag === 'col') {
            const sv = getAttr(rawAttrs, 'span');
            if (sv && /^\d{1,2}$/.test(sv.trim())) outAttrs.push(`span="${sv.trim()}"`);
        } else if (tag === 'font') {
            const color = getAttr(rawAttrs, 'color');
            if (color && SAFE_COLOR_RE.test(color.trim())) outAttrs.push(`color="${escapeHtml(color.trim())}"`);
            const size = getAttr(rawAttrs, 'size');
            if (size && /^[1-7]$/.test(size.trim())) outAttrs.push(`size="${size.trim()}"`);
            const face = getAttr(rawAttrs, 'face');
            if (face && SAFE_FONT_FAMILY_RE.test(face.trim())) outAttrs.push(`face="${escapeHtml(face.trim())}"`);
        }

        const attrStr = outAttrs.length ? ` ${outAttrs.join(' ')}` : '';
        return `<${tag}${attrStr}>`;
    });

    return cleaned.trim() || null;
}

const getAbsoluteOrigin = (req) => {
    const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
    const host = req.get('host') || `localhost:${PORT}`;
    return `${proto}://${host}`;
};

const toAbsoluteUrl = (req, maybePath) => {
    if (!maybePath) return null;
    if (/^https?:\/\//i.test(maybePath)) return maybePath;
    const origin = getAbsoluteOrigin(req);
    return `${origin}${maybePath.startsWith('/') ? '' : '/'}${maybePath}`;
};

function buildSeo(req, pageKey, fallback = {}) {
    const row = db.seoSettings.find((s) => s.page_key === pageKey) || null;
    const origin = getAbsoluteOrigin(req);
    const ogImg = row?.og_image ? `/storage/${row.og_image}` : (fallback.og_image || null);
    return {
        title: row?.meta_title || fallback.title || 'EasyCommerce',
        keywords: row?.meta_keywords || fallback.keywords || 'easycommerce, ecommerce, online store',
        description: row?.meta_description || fallback.description || 'Shop curated apparel, footwear, electronics, and everyday essentials.',
        og_title: row?.og_title || row?.meta_title || fallback.og_title || fallback.title || 'EasyCommerce',
        og_description: row?.og_description || row?.meta_description || fallback.og_description || fallback.description || '',
        og_image: ogImg,
        og_type: fallback.og_type || 'website',
        canonical: fallback.canonical || `${origin}${req.path}`,
        schema: fallback.schema || null,
    };
}

function renderSeoHead(seo, req) {
    const title = escapeHtml(seo?.title || 'EasyCommerce');
    const description = escapeHtml(
        seo?.description || 'Shop curated apparel, footwear, electronics, and everyday essentials.',
    );
    const keywords = escapeHtml(seo?.keywords || 'easycommerce, ecommerce, online store');
    const ogTitle = escapeHtml(seo?.og_title || seo?.title || 'EasyCommerce');
    const ogDescription = escapeHtml(seo?.og_description || seo?.description || '');
    const ogType = escapeHtml(seo?.og_type || 'website');
    const canonical = escapeHtml(seo?.canonical || `${getAbsoluteOrigin(req)}${req.path}`);
    const ogImageAbs = seo?.og_image ? toAbsoluteUrl(req, seo.og_image) : null;

    const tags = [
        `<title inertia>${title}</title>`,
        `<meta name="description" content="${description}">`,
        `<meta name="keywords" content="${keywords}">`,
        `<link rel="canonical" href="${canonical}">`,
        `<meta property="og:site_name" content="EasyCommerce">`,
        `<meta property="og:type" content="${ogType}">`,
        `<meta property="og:title" content="${ogTitle}">`,
        `<meta property="og:description" content="${ogDescription}">`,
        `<meta property="og:url" content="${canonical}">`,
        `<meta name="twitter:card" content="${ogImageAbs ? 'summary_large_image' : 'summary'}">`,
        `<meta name="twitter:title" content="${ogTitle}">`,
        `<meta name="twitter:description" content="${ogDescription}">`,
    ];

    if (ogImageAbs) {
        const safeImg = escapeHtml(ogImageAbs);
        tags.push(`<meta property="og:image" content="${safeImg}">`);
        tags.push(`<meta name="twitter:image" content="${safeImg}">`);
    }

    if (seo?.schema) {
        const safeSchema = JSON.stringify(seo.schema).replace(/<\//g, '<\\/');
        tags.push(`<script type="application/ld+json">${safeSchema}</script>`);
    }

    return tags.join('\n  ');
}

const findProduct = (id) => db.products.find((p) => p.id === Number(id)) || null;
const findUser = (id) => db.users.find((u) => u.id === Number(id)) || null;

const sanitizeUser = (u) => {
    if (!u) return null;
    return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        is_admin: u.is_admin,
        country: u.country,
        phone: u.phone,
        address: u.address,
    };
};

const hydrateProduct = (p, opts = {}) => {
    const out = {
        ...p,
        category: findCategory(p.category_id),
        gender_group: p.gender_group_id ? findGenderGroup(p.gender_group_id) : null,
        unit: p.unit_id ? findUnit(p.unit_id) : null,
        discount_rule: p.discount_id ? findDiscount(p.discount_id) : null,
    };
    if (opts.withSubcategory) {
        out.subcategory = p.subcategory_id ? findAnySubcategory(p.subcategory_id) : null;
    }
    if (opts.withThumbnails) {
        out.thumbnails = db.thumbnails
            .filter((t) => t.product_id === p.id)
            .sort((a, b) => a.id - b.id);
    }
    if (opts.withStock) {
        out.stock = db.inventories
            .filter((inv) => inv.product_id === p.id)
            .reduce((sum, inv) => sum + inv.quantity, 0);
    }
    return out;
};

const hydrateCartItem = (c) => ({
    ...c,
    product: findProduct(c.product_id),
    color: findColor(c.color_id),
    size: hydrateSize(findSize(c.size_id)),
});

const hydrateBilling = (b) => {
    if (!b) return null;
    const country = db.countries.find((c) => c.id === Number(b.country_id)) || null;
    const city = db.cities.find((c) => c.id === Number(b.city_id)) || null;
    return { ...b, country, city };
};

const hydrateOrder = (o, { withItems = false, withBillingRelations = false } = {}) => {
    const rawBilling = db.billings.find((b) => b.order_id === o.id) || null;
    const out = {
        ...o,
        billing: withBillingRelations ? hydrateBilling(rawBilling) : rawBilling,
    };
    if (withItems) {
        out.items = db.orderProducts
            .filter((item) => item.order_id === o.id)
            .map((item) => ({
                ...item,
                product: findProduct(item.product_id),
                color: findColor(item.color_id),
                size: hydrateSize(findSize(item.size_id)),
            }));
    }
    return out;
};

const computeCouponDiscount = (code, subTotal) => {
    if (!code) return 0;
    const coupon = db.coupons.find((c) => c.coupon_code === String(code).toUpperCase().trim());
    if (!coupon || todayStr() > coupon.validity) return 0;
    return coupon.type === 1
        ? Math.round((subTotal * coupon.discount) / 100)
        : Math.min(subTotal, coupon.discount);
};

const safeDeleteUpload = (relPath) => {
    if (!relPath) return;
    const resolved = path.resolve(UPLOAD_DIR, relPath);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return;
    if (fs.existsSync(resolved)) {
        try {
            fs.unlinkSync(resolved);
        } catch {
            // ignore cleanup errors
        }
    }
};

// ---------------------------------------------------------------------------
// File Uploads (multer)
// ---------------------------------------------------------------------------
const EXT_MAP = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
};

const createImageUpload = (subdir) =>
    multer({
        storage: multer.diskStorage({
            destination: (_req, _file, cb) => {
                cb(null, path.join(UPLOAD_DIR, subdir));
            },
            filename: (_req, file, cb) => {
                const ext = EXT_MAP[file.mimetype] || '.png';
                const name = `${crypto.randomBytes(12).toString('hex')}${ext}`;
                cb(null, name);
            },
        }),
        limits: { fileSize: 4 * 1024 * 1024 },
        fileFilter: (_req, file, cb) => {
            if (!file.mimetype || !file.mimetype.startsWith('image/')) {
                return cb(new Error('Only image files are allowed.'));
            }
            cb(null, true);
        },
    });

const uploadCategoryImage = createImageUpload('categories');
const uploadSubcategoryImage = createImageUpload('subcategories');
const uploadProductImage = createImageUpload('products');
const uploadSeoImage = createImageUpload('seo');
const uploadSliderImage = createImageUpload('sliders');
const PRODUCT_IMAGE_EXT_MAP = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
};
const isThumbnailField = (name) => /^thumbnails(\[\d*\])?$/.test(String(name || ''));

const uploadProductMedia = multer({
    storage: multer.diskStorage({
        destination: (_req, file, cb) => {
            let sub = 'products';
            if (file.fieldname === 'og_image') {
                sub = 'seo';
            } else if (isThumbnailField(file.fieldname)) {
                sub = path.join('products', 'thumbnails');
            }
            cb(null, path.join(UPLOAD_DIR, sub));
        },
        filename: (_req, file, cb) => {
            const ext = PRODUCT_IMAGE_EXT_MAP[file.mimetype] || '.png';
            cb(null, `${crypto.randomBytes(12).toString('hex')}${ext}`);
        },
    }),
    limits: { fileSize: 4 * 1024 * 1024, files: 8, fieldSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowedField =
            file.fieldname === 'preview' ||
            file.fieldname === 'og_image' ||
            isThumbnailField(file.fieldname);
        if (!allowedField) {
            return cb(new Error('Unexpected upload field.'));
        }
        if (!file.mimetype || !PRODUCT_IMAGE_EXT_MAP[file.mimetype]) {
            return cb(new Error('Only JPG, PNG, GIF, or WebP images are allowed.'));
        }
        cb(null, true);
    },
});

const optionalUpload = (middleware) => (req, res, next) => {
    const contentType = req.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) return next();
    middleware(req, res, (err) => {
        if (err) {
            return flashAndRedirect(req, res, req.get('referer') || '/', { error: err.message });
        }
        next();
    });
};

// ---------------------------------------------------------------------------
// Sessions & Inertia Middleware
// ---------------------------------------------------------------------------
const sessions = new Map();
const COOKIE_NAME = 'easycomm_sid';

const isHttpsRequest = (req) =>
    req.secure || (req.get('x-forwarded-proto') || '').split(',')[0].trim() === 'https';

const getSession = (req, res) => {
    let sid = req.cookies?.[COOKIE_NAME];
    if (!sid || !sessions.has(sid)) {
        sid = crypto.randomBytes(24).toString('hex');
        sessions.set(sid, {
            userId: null,
            coupon_code: null,
            flash: {},
            errors: {},
        });
        const secure = isHttpsRequest(req);
        res.cookie(COOKIE_NAME, sid, {
            httpOnly: true,
            sameSite: secure ? 'none' : 'lax',
            secure,
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }
    return sessions.get(sid);
};

const flashAndRedirect = (req, res, location, flash = {}, errors = null) => {
    const session = req.session;
    session.flash = { ...(session.flash || {}), ...flash };
    session.errors = errors || {};
    const status = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) ? 303 : 302;
    return res.redirect(status, location);
};

const backPath = (req, fallback = '/') => {
    const ref = req.get('referer');
    if (!ref) return fallback;
    try {
        const url = new URL(ref);
        return `${url.pathname}${url.search}`;
    } catch {
        return fallback;
    }
};

// ---------------------------------------------------------------------------
// Express App Initialization
// ---------------------------------------------------------------------------
const app = express();
app.set('trust proxy', 1);

app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Serve uploaded images under /storage matching Laravel public disk URLs
app.use('/storage', express.static(UPLOAD_DIR));

// Attach session & current user
app.use((req, res, next) => {
    req.session = getSession(req, res);
    req.user = req.session.userId ? findUser(req.session.userId) : null;
    if (req.session.userId && !req.user) {
        req.session.userId = null;
    }
    next();
});

const requireAuth = (req, res, next) => {
    if (!req.user) {
        req.session.intendedUrl = req.originalUrl;
        return res.redirect(302, '/login');
    }
    next();
};

const requireGuest = (req, res, next) => {
    if (req.user) {
        return res.redirect(302, req.user.is_admin ? '/admin' : '/');
    }
    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user) {
        req.session.intendedUrl = req.originalUrl;
        return res.redirect(302, '/login');
    }
    if (!req.user.is_admin) {
        return flashAndRedirect(req, res, '/', { error: 'Admin access required.' });
    }
    next();
};

// Vite setup (dev middleware vs production static dist)
const useProdDist = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(DIST_DIR, 'index.html'));
let vite = null;
let prodHtmlTemplate = null;

if (useProdDist) {
    prodHtmlTemplate = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf-8');
    app.use('/assets', express.static(path.join(DIST_DIR, 'assets')));
} else {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
        server: { middlewareMode: true, allowedHosts: true },
        appType: 'custom',
    });
    app.use(vite.middlewares);
}

// Inertia renderer (supports Inertia v3 JSON script tag & XHR JSON protocol)
async function renderInertia(req, res, component, pageProps = {}) {
    const user = req.user;
    const cartCount = user
        ? db.carts
              .filter((c) => c.user_id === user.id)
              .reduce((sum, c) => sum + c.quantity, 0)
        : 0;

    const flash = req.session.flash || {};
    const errors = req.session.errors || {};
    req.session.flash = {};
    req.session.errors = {};

    const wishlistIds = user
        ? db.wishlists.filter((w) => w.user_id === user.id).map((w) => w.product_id)
        : [];

    const sharedProps = {
        errors,
        auth: {
            user: sanitizeUser(user),
        },
        cartCount,
        wishlistCount: wishlistIds.length,
        wishlistProductIds: wishlistIds,
        navCategories: activeCategories().map(({ id, category_name }) => ({ id, category_name })),
        flash: {
            success: flash.success || null,
            error: flash.error || null,
            info: flash.info || null,
        },
    };

    const page = {
        component,
        props: { ...sharedProps, ...pageProps },
        url: req.originalUrl,
        version: ASSET_VERSION,
    };

    if (req.get('X-Inertia') === 'true') {
        res.set('X-Inertia', 'true');
        res.set('Vary', 'X-Inertia');
        return res.status(200).json(page);
    }

    let html;
    if (useProdDist) {
        html = prodHtmlTemplate;
    } else {
        const raw = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, raw);
    }

    const seoTags = renderSeoHead(page.props.seo, req);
    html = html.replace('<!--SEO_META-->', seoTags);

    const safeJson = JSON.stringify(page).replace(/<\//g, '<\\/');
    const scriptTag = `<script data-page="app" type="application/json">${safeJson}</script>`;
    html = html.replace('<!--INERTIA_DATA-->', scriptTag);

    return res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(html);
}

// ---------------------------------------------------------------------------
// Storefront Routes
// ---------------------------------------------------------------------------
app.get('/', (req, res) => {
    const categories = activeCategories();
    const products = [...db.products]
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((p) => hydrateProduct(p, { withThumbnails: true }));

    const soldTotals = new Map();
    for (const op of db.orderProducts) {
        soldTotals.set(op.product_id, (soldTotals.get(op.product_id) || 0) + op.quantity);
    }
    const topSelling = Array.from(soldTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([productId, totalSold]) => {
            const p = findProduct(productId);
            return {
                product_id: productId,
                total_sold: totalSold,
                product: p ? hydrateProduct(p) : null,
            };
        });

    const seo = buildSeo(req, 'home', {
        title: 'EasyCommerce — Everyday Essentials, Curated to Last',
        description: 'Browse apparel, footwear, electronics, and accessories with dynamic discounts, verified reviews, and wishlists.',
        schema: {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'EasyCommerce',
            url: `${getAbsoluteOrigin(req)}/`,
        },
    });

    const sliders = db.homeSliders
        .filter((s) => !s.deleted_at && s.is_active)
        .sort((a, b) => (a.sort_order - b.sort_order) || (a.id - b.id));

    return renderInertia(req, res, 'Shop/Index', {
        categories,
        products,
        topSelling,
        sliders,
        seo,
    });
});

app.get('/about', (req, res) => {
    const page = db.seoSettings.find((s) => s.page_key === 'about') || null;
    const seo = buildSeo(req, 'about', {
        title: 'About Us — EasyCommerce',
        description: 'Learn about EasyCommerce, our commitment to quality essentials, fair pricing, and responsive service.',
        schema: {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'About EasyCommerce',
            url: `${getAbsoluteOrigin(req)}/about`,
        },
    });
    return renderInertia(req, res, 'About/Index', {
        page,
        seo,
    });
});

app.get('/shop', (req, res) => {
    const filters = {
        q: req.query.q ? String(req.query.q) : '',
        category_id: req.query.category_id ? String(req.query.category_id) : '',
        gender_group_id: req.query.gender_group_id ? String(req.query.gender_group_id) : '',
        min: req.query.min !== undefined && req.query.min !== '' ? String(req.query.min) : '',
        max: req.query.max !== undefined && req.query.max !== '' ? String(req.query.max) : '',
        color_id: req.query.color_id ? String(req.query.color_id) : '',
        size_id: req.query.size_id ? String(req.query.size_id) : '',
        sort: req.query.sort ? String(req.query.sort) : '',
    };

    let list = [...db.products];

    if (filters.q) {
        const term = filters.q.toLowerCase();
        list = list.filter(
            (p) =>
                (p.product_name || '').toLowerCase().includes(term) ||
                (p.short_desp || '').toLowerCase().includes(term) ||
                (p.brand || '').toLowerCase().includes(term),
        );
    }
    if (filters.category_id) {
        list = list.filter((p) => p.category_id === Number(filters.category_id));
    }
    if (filters.gender_group_id) {
        list = list.filter((p) => p.gender_group_id === Number(filters.gender_group_id));
    }
    if (filters.min !== '') {
        list = list.filter((p) => p.after_discount >= Number(filters.min));
    }
    if (filters.max !== '') {
        list = list.filter((p) => p.after_discount <= Number(filters.max));
    }
    if (filters.color_id || filters.size_id) {
        list = list.filter((p) =>
            db.inventories.some(
                (inv) =>
                    inv.product_id === p.id &&
                    (!filters.color_id || inv.color_id === Number(filters.color_id)) &&
                    (!filters.size_id || inv.size_id === Number(filters.size_id)),
            ),
        );
    }

    switch (filters.sort) {
        case '1':
            list.sort((a, b) => a.after_discount - b.after_discount);
            break;
        case '2':
            list.sort((a, b) => b.after_discount - a.after_discount);
            break;
        case '3':
            list.sort((a, b) => a.product_name.localeCompare(b.product_name));
            break;
        case '4':
            list.sort((a, b) => b.product_name.localeCompare(a.product_name));
            break;
        default:
            list.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    }

    const seo = buildSeo(req, 'shop', {
        title: 'Shop Catalog — EasyCommerce',
        description: 'Filter and explore the full EasyCommerce catalog by category, gender group, color, size, and price.',
    });

    return renderInertia(req, res, 'Shop/Catalog', {
        products: list.map((p) => hydrateProduct(p, { withThumbnails: true })),
        categories: activeCategories(),
        genderGroups: activeGenderGroups(),
        colors: activeColors(),
        sizes: activeSizes().map((s) => hydrateSize(s)),
        filters,
        seo,
    });
});

app.get('/product/:slug', (req, res) => {
    const product = db.products.find((p) => p.slug === req.params.slug);
    if (!product) {
        return flashAndRedirect(req, res, '/shop', { error: 'Product not found.' });
    }

    const inventories = db.inventories
        .filter((inv) => inv.product_id === product.id)
        .map((inv) => ({
            ...inv,
            color: findColor(inv.color_id),
            size: hydrateSize(findSize(inv.size_id)),
        }));

    const reviews = db.orderProducts
        .filter((op) => op.product_id === product.id && op.review && op.is_approved !== false)
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((op) => {
            const reviewer = findUser(op.user_id);
            return {
                ...op,
                user: reviewer ? { id: reviewer.id, name: reviewer.name } : null,
            };
        });

    const related = db.products
        .filter((p) => p.category_id === product.category_id && p.id !== product.id)
        .slice(0, 4)
        .map((p) => hydrateProduct(p, { withThumbnails: true }));

    const hydrated = hydrateProduct(product, { withSubcategory: true, withThumbnails: true });
    const plainShort = stripHtml(product.short_desp);
    const firstThumb = hydrated.thumbnails?.[0]?.thumbnail || null;
    const ogImg = product.og_image
        ? `/storage/${product.og_image}`
        : (product.preview ? `/storage/${product.preview}` : (firstThumb ? `/storage/${firstThumb}` : null));
    const totalStock = inventories.reduce((s, inv) => s + inv.quantity, 0);
    const avgRating = reviews.length
        ? Math.round((reviews.reduce((s, r) => s + (Number(r.star) || 5), 0) / reviews.length) * 10) / 10
        : null;

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.product_name,
        description: plainShort,
        sku: product.sku,
        offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: product.after_discount,
            availability: totalStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
    };
    if (product.brand) schema.brand = { '@type': 'Brand', name: product.brand };
    if (ogImg) schema.image = toAbsoluteUrl(req, ogImg);
    if (avgRating) {
        schema.aggregateRating = {
            '@type': 'AggregateRating',
            ratingValue: avgRating,
            reviewCount: reviews.length,
        };
    }

    const seo = {
        title: product.meta_title || `${product.product_name} — EasyCommerce`,
        keywords: product.meta_keywords || [product.product_name, product.brand, hydrated.category?.category_name].filter(Boolean).join(', '),
        description: product.meta_description || plainShort,
        og_title: product.og_title || product.meta_title || product.product_name,
        og_description: product.og_description || product.meta_description || plainShort,
        og_image: ogImg,
        og_type: 'product',
        canonical: `${getAbsoluteOrigin(req)}/product/${product.slug}`,
        schema,
    };

    return renderInertia(req, res, 'Shop/ProductShow', {
        product: hydrated,
        inventories,
        reviews,
        related,
        seo,
    });
});

app.get('/faq', (req, res) => {
    return renderInertia(req, res, 'Faq/Index', {
        faqs: db.faqs,
    });
});

// Wishlist Routes
app.get('/wishlist', requireAuth, (req, res) => {
    const wishlists = db.wishlists
        .filter((w) => w.user_id === req.user.id)
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((w) => {
            const p = findProduct(w.product_id);
            return p ? { ...w, product: hydrateProduct(p, { withThumbnails: true }) } : null;
        })
        .filter(Boolean);

    return renderInertia(req, res, 'Wishlist/Index', {
        wishlists,
        seo: {
            title: 'My Wishlist — EasyCommerce',
            description: 'View and manage your saved favorite products.',
            og_title: 'My Wishlist — EasyCommerce',
            og_description: 'View and manage your saved favorite products.',
            og_type: 'website',
            canonical: `${getAbsoluteOrigin(req)}/wishlist`,
        },
    });
});

app.post('/wishlist/toggle', requireAuth, (req, res) => {
    const productId = Number(req.body.product_id);
    const product = findProduct(productId);
    if (!product) {
        return flashAndRedirect(req, res, backPath(req, '/shop'), { error: 'Product not found.' });
    }
    const idx = db.wishlists.findIndex((w) => w.user_id === req.user.id && w.product_id === productId);
    if (idx !== -1) {
        db.wishlists.splice(idx, 1);
        return flashAndRedirect(req, res, backPath(req, '/shop'), { info: 'Removed from wishlist.' });
    }
    db.wishlists.push({
        id: seq.wishlist++,
        user_id: req.user.id,
        product_id: productId,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, backPath(req, '/shop'), { success: 'Added to wishlist.' });
});

app.delete('/wishlist/:productId', requireAuth, (req, res) => {
    const productId = Number(req.params.productId);
    db.wishlists = db.wishlists.filter((w) => !(w.user_id === req.user.id && w.product_id === productId));
    return flashAndRedirect(req, res, backPath(req, '/wishlist'), { info: 'Removed from wishlist.' });
});

// ---------------------------------------------------------------------------
// Auth Routes
// ---------------------------------------------------------------------------
app.get('/login', requireGuest, (req, res) => renderInertia(req, res, 'Auth/Login'));

app.post('/login', requireGuest, (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
        return flashAndRedirect(req, res, '/login', {}, { email: 'Email and password are required.' });
    }

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !bcrypt.compareSync(password, user.password)) {
        return flashAndRedirect(req, res, '/login', {}, { email: 'Invalid email or password.' });
    }

    req.session.userId = user.id;
    const intended = req.session.intendedUrl;
    req.session.intendedUrl = null;
    const fallback = user.is_admin ? '/admin' : '/';
    return res.redirect(303, intended || fallback);
});

app.get('/register', requireGuest, (req, res) => renderInertia(req, res, 'Auth/Register'));

app.post('/register', requireGuest, (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const passwordConfirmation = String(req.body.password_confirmation || '');

    const errors = {};
    if (!name) errors.name = 'Name is required.';
    if (!email || !email.includes('@')) errors.email = 'A valid email is required.';
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
        errors.email = 'The email has already been taken.';
    }
    if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
    if (password !== passwordConfirmation) errors.password = 'Passwords do not match.';

    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/register', {}, errors);
    }

    const user = {
        id: seq.user++,
        name,
        email,
        password: bcrypt.hashSync(password, 10),
        role: 'customer',
        is_admin: false,
        country: null,
        phone: null,
        address: null,
        email_verified_at: nowIso(),
        created_at: nowIso(),
    };
    db.users.push(user);
    req.session.userId = user.id;

    return flashAndRedirect(req, res, '/', { success: 'Account created.' });
});

app.post('/logout', requireAuth, (req, res) => {
    req.session.userId = null;
    req.session.coupon_code = null;
    return res.redirect(303, '/');
});

// ---------------------------------------------------------------------------
// Authenticated Customer Routes
// ---------------------------------------------------------------------------
app.get('/cart', requireAuth, (req, res) => {
    const carts = db.carts
        .filter((c) => c.user_id === req.user.id)
        .map(hydrateCartItem)
        .filter((c) => c.product);

    const subTotal = carts.reduce((sum, c) => sum + c.product.after_discount * c.quantity, 0);

    const hasQueryParam = Object.prototype.hasOwnProperty.call(req.query, 'coupon_code');
    const couponCode = hasQueryParam
        ? String(req.query.coupon_code || '').trim().toUpperCase()
        : String(req.session.coupon_code || '').trim().toUpperCase();

    let discountAmount = 0;
    let couponMessage = null;
    let appliedCoupon = null;

    if (hasQueryParam && couponCode === '') {
        req.session.coupon_code = null;
    } else if (couponCode !== '') {
        const coupon = db.coupons.find((c) => c.coupon_code === couponCode);
        if (!coupon) {
            couponMessage = 'Invalid coupon code.';
            req.session.coupon_code = null;
        } else if (todayStr() > coupon.validity) {
            couponMessage = 'Coupon code has expired.';
            req.session.coupon_code = null;
        } else {
            appliedCoupon = coupon;
            req.session.coupon_code = coupon.coupon_code;
            discountAmount =
                coupon.type === 1
                    ? Math.round((subTotal * coupon.discount) / 100)
                    : Math.min(subTotal, coupon.discount);
        }
    }

    return renderInertia(req, res, 'Cart/Index', {
        carts,
        subTotal,
        couponCode: appliedCoupon?.coupon_code || '',
        discountAmount,
        couponMessage,
    });
});

app.post('/cart', requireAuth, (req, res) => {
    const productId = Number(req.body.product_id);
    const colorId = Number(req.body.color_id);
    const sizeId = Number(req.body.size_id);
    const quantity = Math.max(1, Math.min(99, Number(req.body.quantity) || 1));

    if (!findProduct(productId) || !findColor(colorId) || !findSize(sizeId)) {
        return flashAndRedirect(req, res, backPath(req, '/shop'), {
            error: 'Please select a valid product variant.',
        });
    }

    const existing = db.carts.find(
        (c) =>
            c.user_id === req.user.id &&
            c.product_id === productId &&
            c.color_id === colorId &&
            c.size_id === sizeId,
    );

    if (existing) {
        existing.quantity = Math.min(99, existing.quantity + quantity);
    } else {
        db.carts.push({
            id: seq.cart++,
            user_id: req.user.id,
            product_id: productId,
            color_id: colorId,
            size_id: sizeId,
            quantity,
            created_at: nowIso(),
        });
    }

    return flashAndRedirect(req, res, backPath(req, '/cart'), { success: 'Item added to cart.' });
});

app.patch('/cart/:id', requireAuth, (req, res) => {
    const cart = db.carts.find((c) => c.id === Number(req.params.id));
    if (!cart || cart.user_id !== req.user.id) {
        return res.status(403).send('Forbidden');
    }
    cart.quantity = Math.max(1, Math.min(99, Number(req.body.quantity) || 1));
    return flashAndRedirect(req, res, '/cart', { success: 'Cart updated.' });
});

app.delete('/cart/:id', requireAuth, (req, res) => {
    const idx = db.carts.findIndex((c) => c.id === Number(req.params.id));
    if (idx === -1 || db.carts[idx].user_id !== req.user.id) {
        return res.status(403).send('Forbidden');
    }
    db.carts.splice(idx, 1);
    return flashAndRedirect(req, res, '/cart', { info: 'Item removed.' });
});

app.get('/checkout', requireAuth, (req, res) => {
    const carts = db.carts
        .filter((c) => c.user_id === req.user.id)
        .map(hydrateCartItem)
        .filter((c) => c.product);

    if (!carts.length) {
        return flashAndRedirect(req, res, '/shop', { error: 'Your cart is empty.' });
    }

    const subTotal = carts.reduce((sum, c) => sum + c.product.after_discount * c.quantity, 0);
    const couponCode = req.session.coupon_code || '';
    const discountAmount = computeCouponDiscount(couponCode, subTotal);
    const countries = db.countries.map((c) => ({
        ...c,
        cities: db.cities.filter((ct) => ct.country_id === c.id),
    }));

    return renderInertia(req, res, 'Checkout/Index', {
        carts,
        subTotal,
        discountAmount,
        couponCode,
        countries,
    });
});

app.post('/checkout', requireAuth, (req, res) => {
    const carts = db.carts
        .filter((c) => c.user_id === req.user.id)
        .map(hydrateCartItem)
        .filter((c) => c.product);

    if (!carts.length) {
        return flashAndRedirect(req, res, '/shop', { error: 'Your cart is empty.' });
    }

    const charge = [10, 25].includes(Number(req.body.charge)) ? Number(req.body.charge) : 10;
    const paymentMethod = [1, 2, 3].includes(Number(req.body.payment_method))
        ? Number(req.body.payment_method)
        : 1;
    const subTotal = carts.reduce((sum, c) => sum + c.product.after_discount * c.quantity, 0);
    const discount = computeCouponDiscount(req.session.coupon_code, subTotal);
    const total = Math.max(0, subTotal + charge - discount);

    const order = {
        id: seq.order++,
        order_code: `#${randInt(10000000, 99999999)}`,
        user_id: req.user.id,
        sub_total: subTotal,
        discount,
        charge,
        total,
        payment_method: paymentMethod,
        order_status: 1,
        created_at: nowIso(),
    };
    db.orders.push(order);

    db.billings.push({
        id: seq.billing++,
        order_id: order.id,
        name: String(req.body.name || req.user.name).trim(),
        email: String(req.body.email || req.user.email).trim(),
        mobile: String(req.body.mobile || '').trim(),
        company: req.body.company ? String(req.body.company).trim() : null,
        country_id: Number(req.body.country_id),
        city_id: Number(req.body.city_id),
        address: String(req.body.address || '').trim(),
        zip: req.body.zip ? String(req.body.zip).trim() : null,
        notes: req.body.notes ? String(req.body.notes).trim() : null,
    });

    for (const cart of carts) {
        db.orderProducts.push({
            id: seq.orderProduct++,
            order_id: order.id,
            user_id: req.user.id,
            product_id: cart.product_id,
            color_id: cart.color_id,
            size_id: cart.size_id,
            price: cart.product.after_discount,
            quantity: cart.quantity,
            star: null,
            review: null,
            is_approved: true,
            admin_reply: null,
            created_at: nowIso(),
        });

        const inv = db.inventories.find(
            (i) =>
                i.product_id === cart.product_id &&
                i.color_id === cart.color_id &&
                i.size_id === cart.size_id,
        );
        if (inv) {
            inv.quantity = Math.max(0, inv.quantity - cart.quantity);
        }

        db.itemLedgers.push({
            id: seq.ledger++,
            product_id: cart.product_id,
            color_id: cart.color_id,
            size_id: cart.size_id,
            quantity_stockin: 0,
            quantity_stockout: cart.quantity,
            created_at: nowIso(),
        });
    }

    db.carts = db.carts.filter((c) => c.user_id !== req.user.id);
    req.session.coupon_code = null;

    return res.redirect(303, `/orders/${order.id}/success`);
});

app.get('/orders', requireAuth, (req, res) => {
    const orders = db.orders
        .filter((o) => o.user_id === req.user.id)
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((o) => hydrateOrder(o, { withItems: true }));

    return renderInertia(req, res, 'Orders/Index', { orders });
});

app.get('/orders/:id/success', requireAuth, (req, res) => {
    const order = db.orders.find((o) => o.id === Number(req.params.id));
    if (!order || order.user_id !== req.user.id) {
        return res.status(403).send('Forbidden');
    }
    return renderInertia(req, res, 'Orders/Success', { order });
});

app.get('/orders/:id/invoice', requireAuth, (req, res) => {
    const order = db.orders.find((o) => o.id === Number(req.params.id));
    if (!order || (order.user_id !== req.user.id && !req.user.is_admin)) {
        return res.status(403).send('Forbidden');
    }
    return renderInertia(req, res, 'Orders/Invoice', {
        order: hydrateOrder(order, { withItems: true, withBillingRelations: true }),
    });
});

app.post('/reviews/:orderProductId', requireAuth, (req, res) => {
    const op = db.orderProducts.find((item) => item.id === Number(req.params.orderProductId));
    if (!op || op.user_id !== req.user.id) {
        return res.status(403).send('Forbidden');
    }
    const star = Math.max(1, Math.min(5, Number(req.body.star) || 5));
    const review = String(req.body.review || '').trim().slice(0, 1000);
    if (!review) {
        return flashAndRedirect(req, res, '/orders', { error: 'Please write a review.' });
    }
    op.star = star;
    op.review = review;
    op.is_approved = true;
    return flashAndRedirect(req, res, '/orders', { success: 'Thank you for your review!' });
});

app.patch('/profile', requireAuth, (req, res) => {
    const name = String(req.body.name || '').trim();
    if (!name) {
        return flashAndRedirect(req, res, backPath(req, '/orders'), {}, { name: 'Name is required.' });
    }
    req.user.name = name;
    req.user.phone = req.body.phone ? String(req.body.phone).trim() : null;
    req.user.country = req.body.country ? String(req.body.country).trim() : null;
    req.user.address = req.body.address ? String(req.body.address).trim() : null;
    return flashAndRedirect(req, res, backPath(req, '/orders'), { success: 'Profile updated.' });
});

// ---------------------------------------------------------------------------
// Admin Panel Routes
// ---------------------------------------------------------------------------
const admin = express.Router();
admin.use(requireAdmin);

admin.get('/', (req, res) => {
    const stats = {
        products: db.products.length,
        orders: db.orders.length,
        customers: db.users.filter((u) => !u.is_admin).length,
        revenue: db.orders.reduce((sum, o) => sum + o.total, 0),
    };

    const recentOrders = [...db.orders]
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .slice(0, 5)
        .map((o) => hydrateOrder(o));

    const ledgers = [...db.itemLedgers]
        .sort((a, b) => b.id - a.id)
        .slice(0, 25)
        .map((l) => {
            const p = findProduct(l.product_id);
            const c = findColor(l.color_id);
            const s = findSize(l.size_id);
            return {
                ...l,
                product: p ? { id: p.id, product_name: p.product_name } : null,
                color: c ? { id: c.id, color_name: c.color_name } : null,
                size: s
                    ? {
                          id: s.id,
                          gender_group_id: s.gender_group_id,
                          size_name: s.size_name,
                          gender_group: findGenderGroup(s.gender_group_id)
                              ? {
                                    id: s.gender_group_id,
                                    group_name: findGenderGroup(s.gender_group_id).group_name,
                                }
                              : null,
                      }
                    : null,
            };
        });

    return renderInertia(req, res, 'Admin/Dashboard', { stats, recentOrders, ledgers });
});

// Categories
admin.get('/categories', (req, res) => {
    return renderInertia(req, res, 'Admin/Categories', {
        categories: activeCategories(),
        trashed: trashedCategories(),
    });
});

const saveNamedImage = (file, subdir, rawName) => {
    const safeName = rawName.slice(0, 100).toLowerCase().replace(/[/\\ ]|\.\./g, '-');
    const randomName = `${safeName}-${randInt(10000, 99999)}`;
    const ext = path.extname(file.filename);
    const fileName = `${randomName}${ext}`;
    const targetDir = path.join(UPLOAD_DIR, subdir);
    const destPath = path.join(targetDir, fileName);
    if (destPath.startsWith(targetDir + path.sep)) {
        fs.renameSync(file.path, destPath);
        return `${subdir}/${fileName}`;
    }
    return `${subdir}/${file.filename}`;
};

const saveCategoryImage = (file, categoryName) => saveNamedImage(file, 'categories', categoryName);
const saveSubcategoryImage = (file, subcategoryName) => saveNamedImage(file, 'subcategories', subcategoryName);

admin.post('/categories', optionalUpload(uploadCategoryImage.single('category_image')), (req, res) => {
    const categoryName = String(req.body.category_name || '').trim();
    if (!categoryName) {
        if (req.file) {
            safeDeleteUpload(`categories/${req.file.filename}`);
        }
        return flashAndRedirect(
            req,
            res,
            '/admin/categories',
            {},
            { category_name: 'Category name is required.' },
        );
    }

    const dupCat = db.categories.find(
        (c) => c.category_name.toLowerCase() === categoryName.toLowerCase(),
    );
    if (dupCat) {
        if (req.file) {
            safeDeleteUpload(`categories/${req.file.filename}`);
        }
        return flashAndRedirect(
            req,
            res,
            '/admin/categories',
            {},
            {
                category_name: dupCat.deleted_at
                    ? 'This category name already exists in Trash. Restore or permanently delete it first.'
                    : 'The category name has already been taken.',
            },
        );
    }

    const imagePath = req.file ? saveCategoryImage(req.file, categoryName) : null;

    db.categories.push({
        id: seq.category++,
        category_name: categoryName.slice(0, 100),
        category_image: imagePath,
        accent: '#1e3a5f',
        deleted_at: null,
        created_at: nowIso(),
    });

    return flashAndRedirect(req, res, '/admin/categories', { success: 'Category added.' });
});

const handleUpdateCategory = (req, res) => {
    const category = findCategory(req.params.id);
    if (!category) {
        if (req.file) {
            safeDeleteUpload(`categories/${req.file.filename}`);
        }
        return flashAndRedirect(req, res, '/admin/categories', { error: 'Category not found.' });
    }
    const categoryName = String(req.body.category_name || '').trim();
    if (!categoryName) {
        if (req.file) {
            safeDeleteUpload(`categories/${req.file.filename}`);
        }
        return flashAndRedirect(
            req,
            res,
            '/admin/categories',
            {},
            { category_name: 'Category name is required.' },
        );
    }

    const dupCat = db.categories.find(
        (c) => c.id !== category.id && c.category_name.toLowerCase() === categoryName.toLowerCase(),
    );
    if (dupCat) {
        if (req.file) {
            safeDeleteUpload(`categories/${req.file.filename}`);
        }
        return flashAndRedirect(
            req,
            res,
            '/admin/categories',
            {},
            {
                category_name: dupCat.deleted_at
                    ? 'This category name already exists in Trash. Restore or permanently delete it first.'
                    : 'The category name has already been taken.',
            },
        );
    }

    if (req.file) {
        if (category.category_image) {
            safeDeleteUpload(category.category_image);
        }
        category.category_image = saveCategoryImage(req.file, categoryName);
    }
    category.category_name = categoryName.slice(0, 100);

    return flashAndRedirect(req, res, '/admin/categories', { success: 'Category updated.' });
};

admin.put('/categories/:id', optionalUpload(uploadCategoryImage.single('category_image')), handleUpdateCategory);
admin.post('/categories/:id', optionalUpload(uploadCategoryImage.single('category_image')), handleUpdateCategory);

admin.delete('/categories/:id', (req, res) => {
    const category = findCategory(req.params.id);
    if (category) {
        category.deleted_at = nowIso();
    }
    return flashAndRedirect(req, res, '/admin/categories', { info: 'Category moved to trash.' });
});

admin.post('/categories/:id/restore', (req, res) => {
    const category = findAnyCategory(req.params.id);
    if (category) {
        category.deleted_at = null;
    }
    return flashAndRedirect(req, res, '/admin/categories', { success: 'Category restored.' });
});

admin.delete('/categories/:id/force', (req, res) => {
    const idx = db.categories.findIndex((c) => c.id === Number(req.params.id) && c.deleted_at);
    if (idx !== -1) {
        const [removed] = db.categories.splice(idx, 1);
        if (removed.category_image) {
            safeDeleteUpload(removed.category_image);
        }
    }
    return flashAndRedirect(req, res, '/admin/categories', { info: 'Category permanently deleted.' });
});

// Subcategories
admin.get('/subcategories', (req, res) => {
    const subcategories = [...activeSubcategories()]
        .sort((a, b) => b.id - a.id)
        .map((s) => ({ ...s, category: findAnyCategory(s.category_id) }));

    const trashed = [...trashedSubcategories()]
        .sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || '')))
        .map((s) => ({ ...s, category: findAnyCategory(s.category_id) }));

    return renderInertia(req, res, 'Admin/Subcategories', {
        categories: activeCategories(),
        subcategories,
        trashed,
    });
});

admin.post('/subcategories', optionalUpload(uploadSubcategoryImage.single('subcategory_image')), (req, res) => {
    const categoryId = Number(req.body.category_id);
    const subcategoryName = String(req.body.subcategory_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!findCategory(categoryId)) errors.category_id = 'Please select a valid category.';
    if (!subcategoryName) {
        errors.subcategory_name = 'Subcategory name is required.';
    } else {
        const dupSub = db.subcategories.find(
            (s) => s.subcategory_name.toLowerCase() === subcategoryName.toLowerCase(),
        );
        if (dupSub) {
            errors.subcategory_name = dupSub.deleted_at
                ? 'This subcategory name already exists in Trash. Restore or permanently delete it first.'
                : 'The subcategory name has already been taken.';
        }
    }

    if (Object.keys(errors).length > 0) {
        if (req.file) safeDeleteUpload(`subcategories/${req.file.filename}`);
        return flashAndRedirect(req, res, '/admin/subcategories', {}, errors);
    }

    const imagePath = req.file ? saveSubcategoryImage(req.file, subcategoryName) : null;

    db.subcategories.push({
        id: seq.subcategory++,
        category_id: categoryId,
        subcategory_name: subcategoryName.slice(0, 100),
        subcategory_image: imagePath,
        remarks,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/subcategories', { success: 'Subcategory added.' });
});

const handleUpdateSubcategory = (req, res) => {
    const subcategory = findSubcategory(req.params.id);
    if (!subcategory) {
        if (req.file) safeDeleteUpload(`subcategories/${req.file.filename}`);
        return flashAndRedirect(req, res, '/admin/subcategories', { error: 'Subcategory not found.' });
    }
    const categoryId = Number(req.body.category_id);
    const subcategoryName = String(req.body.subcategory_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!findCategory(categoryId)) errors.category_id = 'Please select a valid category.';
    if (!subcategoryName) {
        errors.subcategory_name = 'Subcategory name is required.';
    } else {
        const dupSub = db.subcategories.find(
            (s) => s.id !== subcategory.id && s.subcategory_name.toLowerCase() === subcategoryName.toLowerCase(),
        );
        if (dupSub) {
            errors.subcategory_name = dupSub.deleted_at
                ? 'This subcategory name already exists in Trash. Restore or permanently delete it first.'
                : 'The subcategory name has already been taken.';
        }
    }

    if (Object.keys(errors).length > 0) {
        if (req.file) safeDeleteUpload(`subcategories/${req.file.filename}`);
        return flashAndRedirect(req, res, '/admin/subcategories', {}, errors);
    }

    if (req.file) {
        if (subcategory.subcategory_image) {
            safeDeleteUpload(subcategory.subcategory_image);
        }
        subcategory.subcategory_image = saveSubcategoryImage(req.file, subcategoryName);
    }

    subcategory.category_id = categoryId;
    subcategory.subcategory_name = subcategoryName.slice(0, 100);
    subcategory.remarks = remarks;

    return flashAndRedirect(req, res, '/admin/subcategories', { success: 'Subcategory updated.' });
};

admin.put('/subcategories/:id', optionalUpload(uploadSubcategoryImage.single('subcategory_image')), handleUpdateSubcategory);
admin.post('/subcategories/:id', optionalUpload(uploadSubcategoryImage.single('subcategory_image')), handleUpdateSubcategory);

admin.delete('/subcategories/:id', (req, res) => {
    const subcategory = findSubcategory(req.params.id);
    if (subcategory) {
        subcategory.deleted_at = nowIso();
    }
    return flashAndRedirect(req, res, '/admin/subcategories', { info: 'Subcategory moved to trash.' });
});

admin.post('/subcategories/:id/restore', (req, res) => {
    const subcategory = findAnySubcategory(req.params.id);
    if (subcategory) {
        subcategory.deleted_at = null;
    }
    return flashAndRedirect(req, res, '/admin/subcategories', { success: 'Subcategory restored.' });
});

admin.delete('/subcategories/:id/force', (req, res) => {
    const idx = db.subcategories.findIndex((s) => s.id === Number(req.params.id) && s.deleted_at);
    if (idx !== -1) {
        const [removed] = db.subcategories.splice(idx, 1);
        if (removed.subcategory_image) {
            safeDeleteUpload(removed.subcategory_image);
        }
    }
    return flashAndRedirect(req, res, '/admin/subcategories', { info: 'Subcategory permanently deleted.' });
});

// Products
admin.get('/products', (req, res) => {
    const products = [...db.products]
        .sort((a, b) => b.id - a.id)
        .map((p) => hydrateProduct(p, { withSubcategory: true, withStock: true, withThumbnails: true }));

    return renderInertia(req, res, 'Admin/Products', {
        products,
        categories: activeCategories(),
        subcategories: activeSubcategories(),
        genderGroups: activeGenderGroups(),
        units: activeUnits(),
        discounts: activeDiscounts(),
    });
});

const productMediaUpload = optionalUpload(uploadProductMedia.any());

const getUploadedProductFiles = (req) => {
    const all = Array.isArray(req.files) ? req.files : [];
    const previewFile = all.find((f) => f.fieldname === 'preview') || null;
    const ogFile = all.find((f) => f.fieldname === 'og_image') || null;
    const thumbnailFiles = all.filter((f) => isThumbnailField(f.fieldname));
    return { all, previewFile, ogFile, thumbnailFiles };
};

const cleanupUploadedFiles = (files) => {
    for (const f of files || []) {
        if (!f?.filename) continue;
        let rel = `products/${f.filename}`;
        if (f.fieldname === 'og_image') {
            rel = `seo/${f.filename}`;
        } else if (isThumbnailField(f.fieldname)) {
            rel = `products/thumbnails/${f.filename}`;
        }
        safeDeleteUpload(rel);
    }
};

const parseIdArray = (raw) => {
    if (Array.isArray(raw)) {
        return raw.map((v) => Number(v)).filter((n) => Number.isInteger(n) && n > 0);
    }
    if (raw === undefined || raw === null || raw === '') return [];
    const num = Number(raw);
    return Number.isInteger(num) && num > 0 ? [num] : [];
};

const isTruthyFlag = (raw) => raw === true || raw === 'true' || raw === '1' || raw === 1;

function resolveProductPricing(body) {
    const price = Math.max(0, Math.round(Number(body.price) || 0));
    const rawDiscountId = body.discount_id ? Number(body.discount_id) : null;
    if (rawDiscountId) {
        const rule = findActiveDiscount(rawDiscountId);
        if (rule) {
            const computed = computeDiscountedPrice(rule, price);
            return {
                price,
                discount_id: rule.id,
                discount: computed.discount_percent,
                after_discount: computed.after_discount,
            };
        }
    }
    const pct = Math.max(0, Math.min(100, Math.round(Number(body.discount) || 0)));
    return {
        price,
        discount_id: null,
        discount: pct,
        after_discount: Math.max(0, Math.round(price - (price * pct) / 100)),
    };
}

admin.post('/products', productMediaUpload, (req, res) => {
    const { all: uploadedFiles, previewFile, ogFile, thumbnailFiles } = getUploadedProductFiles(req);
    const productName = String(req.body.product_name || '').trim();
    const categoryId = Number(req.body.category_id);
    const cat = findCategory(categoryId);
    const shortDesp = sanitizeRichHtml(req.body.short_desp);

    const errors = {};
    if (!productName) errors.product_name = 'Product name is required.';
    if (!cat) errors.category_id = 'Please select a valid category.';
    if (!shortDesp) errors.short_desp = 'Short description is required.';
    if (thumbnailFiles.length > 6) {
        errors.thumbnails = 'Each product can have at most 6 thumbnail images.';
    }

    const subcategoryId = req.body.subcategory_id ? Number(req.body.subcategory_id) : null;
    const genderGroupId = req.body.gender_group_id ? Number(req.body.gender_group_id) : null;
    const unitId = req.body.unit_id ? Number(req.body.unit_id) : null;

    if (genderGroupId && !findActiveGenderGroup(genderGroupId)) {
        errors.gender_group_id = 'Selected gender group is invalid.';
    }
    if (unitId && !findActiveUnit(unitId)) {
        errors.unit_id = 'Selected unit of measure is invalid.';
    }

    const customSlug = req.body.slug ? slugify(req.body.slug) : '';
    const customSku = req.body.sku ? String(req.body.sku).trim().toUpperCase() : '';

    if (customSlug && db.products.some((p) => p.slug.toLowerCase() === customSlug.toLowerCase())) {
        errors.slug = 'This slug is already in use.';
    }
    if (customSku && db.products.some((p) => p.sku.toLowerCase() === customSku.toLowerCase())) {
        errors.sku = 'This SKU is already in use.';
    }

    if (Object.keys(errors).length > 0) {
        cleanupUploadedFiles(uploadedFiles);
        return flashAndRedirect(req, res, '/admin/products', { error: Object.values(errors)[0] }, errors);
    }

    const pricing = resolveProductPricing(req.body);
    const preview = previewFile ? `products/${previewFile.filename}` : null;
    const ogImage = ogFile ? `seo/${ogFile.filename}` : null;
    const skuPrefix = cat.category_name.slice(0, 3).toUpperCase();

    const newProduct = {
        id: seq.product++,
        category_id: categoryId,
        subcategory_id: subcategoryId,
        gender_group_id: genderGroupId,
        unit_id: unitId,
        discount_id: pricing.discount_id,
        product_name: productName.slice(0, 160),
        price: pricing.price,
        discount: pricing.discount,
        after_discount: pricing.after_discount,
        brand: req.body.brand ? String(req.body.brand).trim().slice(0, 80) : null,
        short_desp: shortDesp,
        long_desp: sanitizeRichHtml(req.body.long_desp),
        additional_info: sanitizeRichHtml(req.body.additional_info),
        preview,
        slug: customSlug || `${slugify(productName)}-${randInt(10000, 99999)}`,
        sku: customSku || `${skuPrefix}-${randInt(100000, 999999)}`,
        meta_title: req.body.meta_title ? String(req.body.meta_title).trim().slice(0, 160) : null,
        meta_keywords: req.body.meta_keywords ? String(req.body.meta_keywords).trim().slice(0, 500) : null,
        meta_description: req.body.meta_description ? String(req.body.meta_description).trim().slice(0, 1000) : null,
        og_title: req.body.og_title ? String(req.body.og_title).trim().slice(0, 160) : null,
        og_description: req.body.og_description ? String(req.body.og_description).trim().slice(0, 1000) : null,
        og_image: ogImage,
        created_at: nowIso(),
    };
    db.products.push(newProduct);

    for (const file of thumbnailFiles) {
        db.thumbnails.push({
            id: seq.thumbnail++,
            product_id: newProduct.id,
            thumbnail: `products/thumbnails/${file.filename}`,
            created_at: nowIso(),
            updated_at: nowIso(),
        });
    }

    return flashAndRedirect(req, res, '/admin/products', { success: 'Product created.' });
});

const handleUpdateProduct = (req, res) => {
    const { all: uploadedFiles, previewFile, ogFile, thumbnailFiles } = getUploadedProductFiles(req);
    const product = findProduct(req.params.id);
    if (!product) {
        cleanupUploadedFiles(uploadedFiles);
        return flashAndRedirect(req, res, '/admin/products', { error: 'Product not found.' });
    }

    const productName = String(req.body.product_name || '').trim();
    const categoryId = Number(req.body.category_id);
    const cat = findCategory(categoryId);
    const shortDesp = sanitizeRichHtml(req.body.short_desp);
    const newSlug = req.body.slug ? slugify(req.body.slug) : '';
    const newSku = req.body.sku ? String(req.body.sku).trim().toUpperCase() : '';

    const errors = {};
    if (!productName) errors.product_name = 'Product name is required.';
    if (!cat) errors.category_id = 'Please select a valid category.';
    if (!shortDesp) errors.short_desp = 'Short description is required.';
    if (!newSlug) {
        errors.slug = 'Slug is required.';
    } else if (db.products.some((p) => p.id !== product.id && p.slug.toLowerCase() === newSlug.toLowerCase())) {
        errors.slug = 'This slug is already in use.';
    }
    if (!newSku) {
        errors.sku = 'SKU is required.';
    } else if (db.products.some((p) => p.id !== product.id && p.sku.toLowerCase() === newSku.toLowerCase())) {
        errors.sku = 'This SKU is already in use.';
    }

    const subcategoryId = req.body.subcategory_id ? Number(req.body.subcategory_id) : null;
    const genderGroupId = req.body.gender_group_id ? Number(req.body.gender_group_id) : null;
    const unitId = req.body.unit_id ? Number(req.body.unit_id) : null;
    if (genderGroupId && !findActiveGenderGroup(genderGroupId)) {
        errors.gender_group_id = 'Selected gender group is invalid.';
    }
    if (unitId && !findActiveUnit(unitId)) {
        errors.unit_id = 'Selected unit of measure is invalid.';
    }

    const removeIds = parseIdArray(req.body.remove_thumbnail_ids);
    const existingThumbs = db.thumbnails.filter((t) => t.product_id === product.id);
    const toRemove = existingThumbs.filter((t) => removeIds.includes(t.id));
    const remainingCount = existingThumbs.length - toRemove.length;
    if (remainingCount + thumbnailFiles.length > 6) {
        errors.thumbnails = 'Each product can have at most 6 thumbnail images.';
    }

    if (Object.keys(errors).length > 0) {
        cleanupUploadedFiles(uploadedFiles);
        return flashAndRedirect(req, res, '/admin/products', { error: Object.values(errors)[0] }, errors);
    }

    const pricing = resolveProductPricing(req.body);
    if (previewFile) {
        if (product.preview) safeDeleteUpload(product.preview);
        product.preview = `products/${previewFile.filename}`;
    } else if (isTruthyFlag(req.body.remove_preview)) {
        if (product.preview) safeDeleteUpload(product.preview);
        product.preview = null;
    }
    if (ogFile) {
        if (product.og_image) safeDeleteUpload(product.og_image);
        product.og_image = `seo/${ogFile.filename}`;
    }

    product.category_id = categoryId;
    product.subcategory_id = subcategoryId;
    product.gender_group_id = genderGroupId;
    product.unit_id = unitId;
    product.discount_id = pricing.discount_id;
    product.product_name = productName.slice(0, 160);
    product.price = pricing.price;
    product.discount = pricing.discount;
    product.after_discount = pricing.after_discount;
    product.brand = req.body.brand ? String(req.body.brand).trim().slice(0, 80) : null;
    product.short_desp = shortDesp;
    product.long_desp = sanitizeRichHtml(req.body.long_desp);
    product.additional_info = sanitizeRichHtml(req.body.additional_info);
    product.slug = newSlug;
    product.sku = newSku;
    product.meta_title = req.body.meta_title ? String(req.body.meta_title).trim().slice(0, 160) : null;
    product.meta_keywords = req.body.meta_keywords ? String(req.body.meta_keywords).trim().slice(0, 500) : null;
    product.meta_description = req.body.meta_description ? String(req.body.meta_description).trim().slice(0, 1000) : null;
    product.og_title = req.body.og_title ? String(req.body.og_title).trim().slice(0, 160) : null;
    product.og_description = req.body.og_description ? String(req.body.og_description).trim().slice(0, 1000) : null;

    if (toRemove.length > 0) {
        const removeSet = new Set(toRemove.map((t) => t.id));
        for (const t of toRemove) {
            if (t.thumbnail) safeDeleteUpload(t.thumbnail);
        }
        db.thumbnails = db.thumbnails.filter((t) => !removeSet.has(t.id));
    }

    for (const file of thumbnailFiles) {
        db.thumbnails.push({
            id: seq.thumbnail++,
            product_id: product.id,
            thumbnail: `products/thumbnails/${file.filename}`,
            created_at: nowIso(),
            updated_at: nowIso(),
        });
    }

    return flashAndRedirect(req, res, '/admin/products', { success: 'Product updated.' });
};

admin.put('/products/:id', productMediaUpload, handleUpdateProduct);
admin.post('/products/:id', productMediaUpload, handleUpdateProduct);

admin.delete('/products/:id/thumbnails/:thumbId', (req, res) => {
    const product = findProduct(req.params.id);
    if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
    }
    const thumbId = Number(req.params.thumbId);
    const idx = db.thumbnails.findIndex((t) => t.id === thumbId && t.product_id === product.id);
    if (idx === -1) {
        return flashAndRedirect(req, res, '/admin/products', { error: 'Thumbnail not found.' });
    }
    const [removed] = db.thumbnails.splice(idx, 1);
    if (removed?.thumbnail) safeDeleteUpload(removed.thumbnail);
    return flashAndRedirect(req, res, '/admin/products', { info: 'Thumbnail removed.' });
});

admin.delete('/products/:id', (req, res) => {
    const idx = db.products.findIndex((p) => p.id === Number(req.params.id));
    if (idx !== -1) {
        const [removed] = db.products.splice(idx, 1);
        if (removed.preview) safeDeleteUpload(removed.preview);
        if (removed.og_image) safeDeleteUpload(removed.og_image);
        const thumbs = db.thumbnails.filter((t) => t.product_id === removed.id);
        for (const t of thumbs) {
            if (t.thumbnail) safeDeleteUpload(t.thumbnail);
        }
        db.thumbnails = db.thumbnails.filter((t) => t.product_id !== removed.id);
        db.inventories = db.inventories.filter((inv) => inv.product_id !== removed.id);
        db.wishlists = db.wishlists.filter((w) => w.product_id !== removed.id);
    }
    return flashAndRedirect(req, res, '/admin/products', { info: 'Product deleted.' });
});

// Units of Measure
admin.get('/units', (req, res) => {
    return renderInertia(req, res, 'Admin/Units', {
        units: activeUnits(),
        trashed: [...trashedUnits()].sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || ''))),
    });
});

admin.post('/units', (req, res) => {
    const unitName = String(req.body.unit_name || '').trim();
    const shortCode = req.body.short_code ? String(req.body.short_code).trim().slice(0, 20) : null;
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!unitName) {
        errors.unit_name = 'Unit name is required.';
    } else if (unitName.length > 60) {
        errors.unit_name = 'Unit name must not exceed 60 characters.';
    } else {
        const dup = db.units.find((u) => u.unit_name.toLowerCase() === unitName.toLowerCase());
        if (dup) {
            errors.unit_name = dup.deleted_at
                ? 'This unit already exists in Trash. Restore or permanently delete it first.'
                : 'The unit name has already been taken.';
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/units', {}, errors);
    }
    db.units.push({
        id: seq.unit++,
        unit_name: unitName,
        short_code: shortCode,
        remarks,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/units', { success: 'Unit added.' });
});

admin.put('/units/:id', (req, res) => {
    const unit = findActiveUnit(req.params.id);
    if (!unit) return flashAndRedirect(req, res, '/admin/units', { error: 'Unit not found.' });
    const unitName = String(req.body.unit_name || '').trim();
    const shortCode = req.body.short_code ? String(req.body.short_code).trim().slice(0, 20) : null;
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!unitName) {
        errors.unit_name = 'Unit name is required.';
    } else {
        const dup = db.units.find((u) => u.id !== unit.id && u.unit_name.toLowerCase() === unitName.toLowerCase());
        if (dup) {
            errors.unit_name = dup.deleted_at
                ? 'This unit already exists in Trash. Restore or permanently delete it first.'
                : 'The unit name has already been taken.';
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/units', {}, errors);
    }
    unit.unit_name = unitName.slice(0, 60);
    unit.short_code = shortCode;
    unit.remarks = remarks;
    return flashAndRedirect(req, res, '/admin/units', { success: 'Unit updated.' });
});

admin.delete('/units/:id', (req, res) => {
    const unit = findActiveUnit(req.params.id);
    if (unit) unit.deleted_at = nowIso();
    return flashAndRedirect(req, res, '/admin/units', { info: 'Unit moved to trash.' });
});

admin.post('/units/:id/restore', (req, res) => {
    const unit = findUnit(req.params.id);
    if (unit) unit.deleted_at = null;
    return flashAndRedirect(req, res, '/admin/units', { success: 'Unit restored.' });
});

admin.delete('/units/:id/force', (req, res) => {
    const unitId = Number(req.params.id);
    const idx = db.units.findIndex((u) => u.id === unitId && u.deleted_at);
    if (idx !== -1) {
        db.units.splice(idx, 1);
        db.products.forEach((p) => {
            if (p.unit_id === unitId) p.unit_id = null;
        });
    }
    return flashAndRedirect(req, res, '/admin/units', { info: 'Unit permanently deleted.' });
});

// Dynamic Discounts
admin.get('/discounts', (req, res) => {
    return renderInertia(req, res, 'Admin/Discounts', {
        discounts: activeDiscounts(),
        trashed: [...trashedDiscounts()].sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || ''))),
        today: todayStr(),
    });
});

admin.post('/discounts', (req, res) => {
    const name = String(req.body.name || '').trim();
    const type = [1, 2].includes(Number(req.body.type)) ? Number(req.body.type) : 1;
    const rawVal = Math.round(Number(req.body.value) || 0);
    const startDate = req.body.start_date ? String(req.body.start_date).trim() : null;
    const endDate = req.body.end_date ? String(req.body.end_date).trim() : null;
    const isActive = req.body.is_active === true || req.body.is_active === 'true' || req.body.is_active === 1 || req.body.is_active === '1';
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;

    const errors = {};
    if (!name) {
        errors.name = 'Discount name is required.';
    } else {
        const dup = db.discounts.find((d) => d.name.toLowerCase() === name.toLowerCase());
        if (dup) {
            errors.name = dup.deleted_at
                ? 'This discount already exists in Trash. Restore or permanently delete it first.'
                : 'The discount name has already been taken.';
        }
    }
    if (rawVal < 1) errors.value = 'Discount value must be at least 1.';
    if (startDate && endDate && endDate < startDate) errors.end_date = 'End date must be on or after start date.';
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/discounts', {}, errors);
    }

    db.discounts.push({
        id: seq.discount++,
        name: name.slice(0, 100),
        type,
        value: type === 1 ? Math.min(100, rawVal) : rawVal,
        start_date: startDate,
        end_date: endDate,
        is_active: isActive,
        remarks,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/discounts', { success: 'Discount rule created.' });
});

admin.put('/discounts/:id', (req, res) => {
    const discount = findActiveDiscount(req.params.id);
    if (!discount) return flashAndRedirect(req, res, '/admin/discounts', { error: 'Discount not found.' });

    const name = String(req.body.name || '').trim();
    const type = [1, 2].includes(Number(req.body.type)) ? Number(req.body.type) : 1;
    const rawVal = Math.round(Number(req.body.value) || 0);
    const startDate = req.body.start_date ? String(req.body.start_date).trim() : null;
    const endDate = req.body.end_date ? String(req.body.end_date).trim() : null;
    const isActive = req.body.is_active === true || req.body.is_active === 'true' || req.body.is_active === 1 || req.body.is_active === '1';
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;

    const errors = {};
    if (!name) {
        errors.name = 'Discount name is required.';
    } else {
        const dup = db.discounts.find((d) => d.id !== discount.id && d.name.toLowerCase() === name.toLowerCase());
        if (dup) {
            errors.name = dup.deleted_at
                ? 'This discount already exists in Trash. Restore or permanently delete it first.'
                : 'The discount name has already been taken.';
        }
    }
    if (rawVal < 1) errors.value = 'Discount value must be at least 1.';
    if (startDate && endDate && endDate < startDate) errors.end_date = 'End date must be on or after start date.';
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/discounts', {}, errors);
    }

    discount.name = name.slice(0, 100);
    discount.type = type;
    discount.value = type === 1 ? Math.min(100, rawVal) : rawVal;
    discount.start_date = startDate;
    discount.end_date = endDate;
    discount.is_active = isActive;
    discount.remarks = remarks;
    syncProductsForDiscount(discount);

    return flashAndRedirect(req, res, '/admin/discounts', { success: 'Discount rule updated and product prices synced.' });
});

admin.delete('/discounts/:id', (req, res) => {
    const discount = findActiveDiscount(req.params.id);
    if (discount) {
        discount.deleted_at = nowIso();
        syncProductsForDiscount(discount);
    }
    return flashAndRedirect(req, res, '/admin/discounts', { info: 'Discount moved to trash.' });
});

admin.post('/discounts/:id/restore', (req, res) => {
    const discount = findDiscount(req.params.id);
    if (discount) {
        discount.deleted_at = null;
        syncProductsForDiscount(discount);
    }
    return flashAndRedirect(req, res, '/admin/discounts', { success: 'Discount restored.' });
});

admin.delete('/discounts/:id/force', (req, res) => {
    const id = Number(req.params.id);
    const idx = db.discounts.findIndex((d) => d.id === id && d.deleted_at);
    if (idx !== -1) {
        db.discounts.splice(idx, 1);
        db.products.forEach((p) => {
            if (p.discount_id === id) {
                p.discount_id = null;
                p.discount = 0;
                p.after_discount = p.price;
            }
        });
    }
    return flashAndRedirect(req, res, '/admin/discounts', { info: 'Discount permanently deleted.' });
});

// Reviews Moderation
admin.get('/reviews', (req, res) => {
    const reviews = db.orderProducts
        .filter((op) => Boolean(op.review))
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((op) => {
            const p = findProduct(op.product_id);
            const u = findUser(op.user_id);
            return {
                ...op,
                is_approved: op.is_approved !== false,
                product: p ? { id: p.id, product_name: p.product_name, slug: p.slug } : null,
                user: u ? { id: u.id, name: u.name, email: u.email } : null,
            };
        });

    return renderInertia(req, res, 'Admin/Reviews', { reviews });
});

admin.put('/reviews/:id', (req, res) => {
    const op = db.orderProducts.find((item) => item.id === Number(req.params.id));
    if (!op) return flashAndRedirect(req, res, '/admin/reviews', { error: 'Review not found.' });

    const review = String(req.body.review || '').trim().slice(0, 1000);
    if (!review) {
        return flashAndRedirect(req, res, '/admin/reviews', {}, { review: 'Review text is required.' });
    }
    op.star = Math.max(1, Math.min(5, Math.round(Number(req.body.star) || 5)));
    op.review = review;
    op.is_approved = req.body.is_approved === true || req.body.is_approved === 'true' || req.body.is_approved === 1 || req.body.is_approved === '1';
    op.admin_reply = req.body.admin_reply ? String(req.body.admin_reply).trim().slice(0, 1000) : null;
    return flashAndRedirect(req, res, '/admin/reviews', { success: 'Review updated.' });
});

admin.patch('/reviews/:id/toggle', (req, res) => {
    const op = db.orderProducts.find((item) => item.id === Number(req.params.id));
    if (!op) return flashAndRedirect(req, res, '/admin/reviews', { error: 'Review not found.' });
    op.is_approved = !(op.is_approved !== false);
    return flashAndRedirect(req, res, '/admin/reviews', { info: op.is_approved ? 'Review approved.' : 'Review hidden.' });
});

admin.delete('/reviews/:id', (req, res) => {
    const op = db.orderProducts.find((item) => item.id === Number(req.params.id));
    if (op) {
        op.review = null;
        op.star = null;
        op.admin_reply = null;
        op.is_approved = true;
    }
    return flashAndRedirect(req, res, '/admin/reviews', { info: 'Review deleted.' });
});

// Wishlists Management
admin.get('/wishlists', (req, res) => {
    const wishlists = [...db.wishlists]
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((w) => {
            const u = findUser(w.user_id);
            const p = findProduct(w.product_id);
            return {
                ...w,
                user: u ? { id: u.id, name: u.name, email: u.email } : null,
                product: p ? { id: p.id, product_name: p.product_name, slug: p.slug, after_discount: p.after_discount, price: p.price, discount: p.discount } : null,
            };
        });

    const counts = new Map();
    for (const w of db.wishlists) {
        counts.set(w.product_id, (counts.get(w.product_id) || 0) + 1);
    }
    const popular = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([productId, saves]) => {
            const p = findProduct(productId);
            return {
                product_id: productId,
                saves,
                product: p ? { id: p.id, product_name: p.product_name, slug: p.slug, after_discount: p.after_discount } : null,
            };
        });

    return renderInertia(req, res, 'Admin/Wishlists', { wishlists, popular });
});

admin.delete('/wishlists/:id', (req, res) => {
    const id = Number(req.params.id);
    db.wishlists = db.wishlists.filter((w) => w.id !== id);
    return flashAndRedirect(req, res, '/admin/wishlists', { info: 'Wishlist entry removed.' });
});

// SEO & Page Meta Settings
admin.get('/seo-settings', (req, res) => {
    return renderInertia(req, res, 'Admin/SeoSettings', {
        settings: [...db.seoSettings].sort((a, b) => a.id - b.id),
    });
});

const handleUpdateSeoSetting = (req, res) => {
    const setting = db.seoSettings.find((s) => s.page_key === req.params.pageKey);
    if (!setting) {
        return flashAndRedirect(req, res, '/admin/seo-settings', { error: 'Page setting not found.' });
    }
    if (req.file) {
        if (setting.og_image) safeDeleteUpload(setting.og_image);
        setting.og_image = `seo/${req.file.filename}`;
    }
    setting.meta_title = req.body.meta_title ? String(req.body.meta_title).trim().slice(0, 160) : null;
    setting.meta_keywords = req.body.meta_keywords ? String(req.body.meta_keywords).trim().slice(0, 500) : null;
    setting.meta_description = req.body.meta_description ? String(req.body.meta_description).trim().slice(0, 1000) : null;
    setting.og_title = req.body.og_title ? String(req.body.og_title).trim().slice(0, 160) : null;
    setting.og_description = req.body.og_description ? String(req.body.og_description).trim().slice(0, 1000) : null;
    setting.content_html = sanitizeRichHtml(req.body.content_html);
    setting.updated_at = nowIso();
    return flashAndRedirect(req, res, '/admin/seo-settings', { success: `${setting.page_label} SEO settings updated.` });
};

admin.put('/seo-settings/:pageKey', optionalUpload(uploadSeoImage.single('og_image')), handleUpdateSeoSetting);
admin.post('/seo-settings/:pageKey', optionalUpload(uploadSeoImage.single('og_image')), handleUpdateSeoSetting);

// Homepage Sliders / Banners
const activeSliders = () =>
    db.homeSliders
        .filter((s) => !s.deleted_at)
        .sort((a, b) => (a.sort_order - b.sort_order) || (a.id - b.id));
const trashedSliders = () =>
    db.homeSliders
        .filter((s) => Boolean(s.deleted_at))
        .sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || '')));
const findSlider = (id) => db.homeSliders.find((s) => s.id === Number(id)) || null;
const findActiveSlider = (id) => db.homeSliders.find((s) => s.id === Number(id) && !s.deleted_at) || null;

function sanitizeBannerLink(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
    try {
        const u = new URL(trimmed);
        return ['http:', 'https:'].includes(u.protocol) ? trimmed : null;
    } catch {
        return null;
    }
}

admin.get('/sliders', (req, res) => {
    return renderInertia(req, res, 'Admin/Sliders', {
        sliders: activeSliders(),
        trashed: trashedSliders(),
    });
});

admin.post('/sliders', optionalUpload(uploadSliderImage.single('image')), (req, res) => {
    const title = String(req.body.title || '').trim();
    const rawPrimaryLink = String(req.body.button_link || '').trim();
    const rawSecondaryLink = String(req.body.secondary_button_link || '').trim();
    const primaryLink = sanitizeBannerLink(rawPrimaryLink);
    const secondaryLink = sanitizeBannerLink(rawSecondaryLink);

    const errors = {};
    if (!title) errors.title = 'Banner title is required.';
    if (rawPrimaryLink && !primaryLink) errors.button_link = 'Use a relative path (like /shop) or a valid http(s) URL.';
    if (rawSecondaryLink && !secondaryLink) errors.secondary_button_link = 'Use a relative path (like /about) or a valid http(s) URL.';
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/sliders', { error: Object.values(errors)[0] }, errors);
    }

    const isActive = req.body.is_active === undefined
        ? true
        : req.body.is_active === true || req.body.is_active === 'true' || req.body.is_active === 1 || req.body.is_active === '1';

    db.homeSliders.push({
        id: seq.homeSlider++,
        badge_text: req.body.badge_text ? String(req.body.badge_text).trim().slice(0, 80) : null,
        title: title.slice(0, 160),
        subtitle: req.body.subtitle ? String(req.body.subtitle).trim().slice(0, 1000) : null,
        image: req.file ? `sliders/${req.file.filename}` : null,
        button_text: req.body.button_text ? String(req.body.button_text).trim().slice(0, 60) : null,
        button_link: primaryLink,
        secondary_button_text: req.body.secondary_button_text ? String(req.body.secondary_button_text).trim().slice(0, 60) : null,
        secondary_button_link: secondaryLink,
        sort_order: Math.max(0, Math.min(9999, Math.round(Number(req.body.sort_order) || 0))),
        is_active: isActive,
        remarks: req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null,
        deleted_at: null,
        created_at: nowIso(),
    });

    return flashAndRedirect(req, res, '/admin/sliders', { success: 'Homepage slider added.' });
});

const handleUpdateSlider = (req, res) => {
    const slider = findActiveSlider(req.params.id);
    if (!slider) return flashAndRedirect(req, res, '/admin/sliders', { error: 'Slider not found.' });

    const title = String(req.body.title || '').trim();
    const rawPrimaryLink = String(req.body.button_link || '').trim();
    const rawSecondaryLink = String(req.body.secondary_button_link || '').trim();
    const primaryLink = sanitizeBannerLink(rawPrimaryLink);
    const secondaryLink = sanitizeBannerLink(rawSecondaryLink);

    const errors = {};
    if (!title) errors.title = 'Banner title is required.';
    if (rawPrimaryLink && !primaryLink) errors.button_link = 'Use a relative path (like /shop) or a valid http(s) URL.';
    if (rawSecondaryLink && !secondaryLink) errors.secondary_button_link = 'Use a relative path (like /about) or a valid http(s) URL.';
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/sliders', { error: Object.values(errors)[0] }, errors);
    }

    if (req.file) {
        if (slider.image) safeDeleteUpload(slider.image);
        slider.image = `sliders/${req.file.filename}`;
    }

    const isActive = req.body.is_active === undefined
        ? slider.is_active
        : req.body.is_active === true || req.body.is_active === 'true' || req.body.is_active === 1 || req.body.is_active === '1';

    slider.badge_text = req.body.badge_text ? String(req.body.badge_text).trim().slice(0, 80) : null;
    slider.title = title.slice(0, 160);
    slider.subtitle = req.body.subtitle ? String(req.body.subtitle).trim().slice(0, 1000) : null;
    slider.button_text = req.body.button_text ? String(req.body.button_text).trim().slice(0, 60) : null;
    slider.button_link = primaryLink;
    slider.secondary_button_text = req.body.secondary_button_text ? String(req.body.secondary_button_text).trim().slice(0, 60) : null;
    slider.secondary_button_link = secondaryLink;
    slider.sort_order = Math.max(0, Math.min(9999, Math.round(Number(req.body.sort_order) || 0)));
    slider.is_active = isActive;
    slider.remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;

    return flashAndRedirect(req, res, '/admin/sliders', { success: 'Homepage slider updated.' });
};

admin.put('/sliders/:id', optionalUpload(uploadSliderImage.single('image')), handleUpdateSlider);
admin.post('/sliders/:id', optionalUpload(uploadSliderImage.single('image')), handleUpdateSlider);

admin.delete('/sliders/:id', (req, res) => {
    const slider = findActiveSlider(req.params.id);
    if (slider) slider.deleted_at = nowIso();
    return flashAndRedirect(req, res, '/admin/sliders', { info: 'Slider moved to trash.' });
});

admin.post('/sliders/:id/restore', (req, res) => {
    const slider = findSlider(req.params.id);
    if (slider) slider.deleted_at = null;
    return flashAndRedirect(req, res, '/admin/sliders', { success: 'Slider restored.' });
});

admin.delete('/sliders/:id/force', (req, res) => {
    const id = Number(req.params.id);
    const idx = db.homeSliders.findIndex((s) => s.id === id && s.deleted_at);
    if (idx !== -1) {
        const [removed] = db.homeSliders.splice(idx, 1);
        if (removed.image) safeDeleteUpload(removed.image);
    }
    return flashAndRedirect(req, res, '/admin/sliders', { info: 'Slider permanently deleted.' });
});

// Product Inventory
admin.get('/products/:id/inventory', (req, res) => {
    const product = findProduct(req.params.id);
    if (!product) {
        return flashAndRedirect(req, res, '/admin/products', { error: 'Product not found.' });
    }
    const inventories = db.inventories
        .filter((inv) => inv.product_id === product.id)
        .map((inv) => ({
            ...inv,
            color: findColor(inv.color_id),
            size: hydrateSize(findSize(inv.size_id)),
        }));

    return renderInertia(req, res, 'Admin/Inventory', {
        product: hydrateProduct(product),
        inventories,
        colors: activeColors(),
        sizes: activeSizes().map((s) => hydrateSize(s)),
    });
});

admin.post('/products/:id/inventory', (req, res) => {
    const product = findProduct(req.params.id);
    if (!product) {
        return flashAndRedirect(req, res, '/admin/products', { error: 'Product not found.' });
    }
    const colorId = Number(req.body.color_id);
    const sizeId = Number(req.body.size_id);
    const quantity = Math.max(1, Number(req.body.quantity) || 0);

    if (!findColor(colorId) || !findSize(sizeId)) {
        return flashAndRedirect(req, res, `/admin/products/${product.id}/inventory`, {
            error: 'Valid color and size are required.',
        });
    }

    let inv = db.inventories.find(
        (i) => i.product_id === product.id && i.color_id === colorId && i.size_id === sizeId,
    );
    if (!inv) {
        inv = {
            id: seq.inventory++,
            product_id: product.id,
            color_id: colorId,
            size_id: sizeId,
            quantity: 0,
        };
        db.inventories.push(inv);
    }
    inv.quantity += quantity;

    db.itemLedgers.push({
        id: seq.ledger++,
        product_id: product.id,
        color_id: colorId,
        size_id: sizeId,
        quantity_stockin: quantity,
        quantity_stockout: 0,
        created_at: nowIso(),
    });

    return flashAndRedirect(req, res, `/admin/products/${product.id}/inventory`, {
        success: 'Stock updated and logged.',
    });
});

// Gender Groups
admin.get('/gender-groups', (req, res) => {
    return renderInertia(req, res, 'Admin/GenderGroups', {
        genderGroups: activeGenderGroups(),
        trashed: [...trashedGenderGroups()].sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || ''))),
    });
});

admin.post('/gender-groups', (req, res) => {
    const groupName = String(req.body.group_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!groupName) {
        errors.group_name = 'Group name is required.';
    } else if (groupName.length > 60) {
        errors.group_name = 'Group name must not exceed 60 characters.';
    } else {
        const dup = db.genderGroups.find((g) => g.group_name.toLowerCase() === groupName.toLowerCase());
        if (dup) {
            errors.group_name = dup.deleted_at
                ? 'This group name already exists in Trash. Restore or permanently delete it first.'
                : 'The group name has already been taken.';
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/gender-groups', {}, errors);
    }

    db.genderGroups.push({
        id: seq.genderGroup++,
        group_name: groupName.slice(0, 60),
        remarks,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/gender-groups', { success: 'Gender group added.' });
});

admin.put('/gender-groups/:id', (req, res) => {
    const group = findActiveGenderGroup(req.params.id);
    if (!group) {
        return flashAndRedirect(req, res, '/admin/gender-groups', { error: 'Gender group not found.' });
    }
    const groupName = String(req.body.group_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!groupName) {
        errors.group_name = 'Group name is required.';
    } else if (groupName.length > 60) {
        errors.group_name = 'Group name must not exceed 60 characters.';
    } else {
        const dup = db.genderGroups.find(
            (g) => g.id !== group.id && g.group_name.toLowerCase() === groupName.toLowerCase(),
        );
        if (dup) {
            errors.group_name = dup.deleted_at
                ? 'This group name already exists in Trash. Restore or permanently delete it first.'
                : 'The group name has already been taken.';
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/gender-groups', {}, errors);
    }

    group.group_name = groupName.slice(0, 60);
    group.remarks = remarks;
    return flashAndRedirect(req, res, '/admin/gender-groups', { success: 'Gender group updated.' });
});

admin.delete('/gender-groups/:id', (req, res) => {
    const group = findActiveGenderGroup(req.params.id);
    if (group) group.deleted_at = nowIso();
    return flashAndRedirect(req, res, '/admin/gender-groups', { info: 'Gender group moved to trash.' });
});

admin.post('/gender-groups/:id/restore', (req, res) => {
    const group = findGenderGroup(req.params.id);
    if (group) group.deleted_at = null;
    return flashAndRedirect(req, res, '/admin/gender-groups', { success: 'Gender group restored.' });
});

admin.delete('/gender-groups/:id/force', (req, res) => {
    const groupId = Number(req.params.id);
    const hasSizes = db.sizes.some((s) => s.gender_group_id === groupId);
    if (hasSizes) {
        return flashAndRedirect(req, res, '/admin/gender-groups', {
            error: 'Cannot permanently delete this group while sizes are assigned to it.',
        });
    }
    const idx = db.genderGroups.findIndex((g) => g.id === groupId && g.deleted_at);
    if (idx !== -1) {
        db.genderGroups.splice(idx, 1);
        db.products.forEach((p) => {
            if (p.gender_group_id === groupId) p.gender_group_id = null;
        });
    }
    return flashAndRedirect(req, res, '/admin/gender-groups', { info: 'Gender group permanently deleted.' });
});

// Variations (Colors & Sizes)
admin.get('/variations', (req, res) => {
    return renderInertia(req, res, 'Admin/Variations', {
        colors: [...activeColors()].sort((a, b) => b.id - a.id),
        trashedColors: [...trashedColors()].sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || ''))),
        sizes: [...activeSizes()].sort((a, b) => b.id - a.id).map((s) => hydrateSize(s)),
        trashedSizes: [...trashedSizes()].sort((a, b) => String(b.deleted_at || '').localeCompare(String(a.deleted_at || ''))).map((s) => hydrateSize(s)),
        genderGroups: activeGenderGroups(),
    });
});

admin.post('/colors', (req, res) => {
    const colorName = String(req.body.color_name || '').trim();
    const colorCode = String(req.body.color_code || '').trim();
    const errors = {};
    if (!colorName) {
        errors.color_name = 'Color name is required.';
    } else {
        const dup = db.colors.find((c) => c.color_name.toLowerCase() === colorName.toLowerCase());
        if (dup) {
            errors.color_name = dup.deleted_at
                ? 'This color name already exists in Trash. Restore or permanently delete it first.'
                : 'The color name has already been taken.';
        }
    }
    if (!/^#[0-9a-fA-F]{3,8}$/.test(colorCode)) {
        errors.color_code = 'Please provide a valid hex color code.';
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/variations', {}, errors);
    }

    db.colors.push({
        id: seq.color++,
        color_name: colorName.slice(0, 60),
        color_code: colorCode,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Color added.' });
});

admin.put('/colors/:id', (req, res) => {
    const color = findActiveColor(req.params.id);
    if (!color) {
        return flashAndRedirect(req, res, '/admin/variations', { error: 'Color not found.' });
    }
    const colorName = String(req.body.color_name || '').trim();
    const colorCode = String(req.body.color_code || '').trim();
    const errors = {};
    if (!colorName) {
        errors.color_name = 'Color name is required.';
    } else {
        const dup = db.colors.find(
            (c) => c.id !== color.id && c.color_name.toLowerCase() === colorName.toLowerCase(),
        );
        if (dup) {
            errors.color_name = dup.deleted_at
                ? 'This color name already exists in Trash. Restore or permanently delete it first.'
                : 'The color name has already been taken.';
        }
    }
    if (!/^#[0-9a-fA-F]{3,8}$/.test(colorCode)) {
        errors.color_code = 'Please provide a valid hex color code.';
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/variations', {}, errors);
    }

    color.color_name = colorName.slice(0, 60);
    color.color_code = colorCode;
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Color updated.' });
});

admin.delete('/colors/:id', (req, res) => {
    const color = findActiveColor(req.params.id);
    if (color) color.deleted_at = nowIso();
    return flashAndRedirect(req, res, '/admin/variations', { info: 'Color moved to trash.' });
});

admin.post('/colors/:id/restore', (req, res) => {
    const color = findColor(req.params.id);
    if (color) color.deleted_at = null;
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Color restored.' });
});

admin.delete('/colors/:id/force', (req, res) => {
    const idx = db.colors.findIndex((c) => c.id === Number(req.params.id) && c.deleted_at);
    if (idx !== -1) db.colors.splice(idx, 1);
    return flashAndRedirect(req, res, '/admin/variations', { info: 'Color permanently deleted.' });
});

admin.post('/sizes', (req, res) => {
    const groupId = Number(req.body.gender_group_id);
    const group = findActiveGenderGroup(groupId);
    const sizeName = String(req.body.size_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!group) {
        errors.gender_group_id = 'Please select a valid gender group.';
    }
    if (!sizeName) {
        errors.size_name = 'Size name is required.';
    } else if (group) {
        const dup = db.sizes.find(
            (s) =>
                s.gender_group_id === group.id &&
                s.size_name.toLowerCase() === sizeName.toLowerCase(),
        );
        if (dup) {
            errors.size_name = dup.deleted_at
                ? `This size already exists in Trash under the "${group.group_name}" group. Restore or permanently delete it first.`
                : `The size already exists in the "${group.group_name}" group.`;
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/variations', {}, errors);
    }

    db.sizes.push({
        id: seq.size++,
        gender_group_id: group.id,
        size_name: sizeName.slice(0, 40),
        remarks,
        deleted_at: null,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Size added.' });
});

admin.put('/sizes/:id', (req, res) => {
    const size = findActiveSize(req.params.id);
    if (!size) {
        return flashAndRedirect(req, res, '/admin/variations', { error: 'Size not found.' });
    }
    const groupId = Number(req.body.gender_group_id);
    const group = findActiveGenderGroup(groupId);
    const sizeName = String(req.body.size_name || '').trim();
    const remarks = req.body.remarks ? String(req.body.remarks).trim().slice(0, 500) : null;
    const errors = {};
    if (!group) {
        errors.gender_group_id = 'Please select a valid gender group.';
    }
    if (!sizeName) {
        errors.size_name = 'Size name is required.';
    } else if (group) {
        const dup = db.sizes.find(
            (s) =>
                s.id !== size.id &&
                s.gender_group_id === group.id &&
                s.size_name.toLowerCase() === sizeName.toLowerCase(),
        );
        if (dup) {
            errors.size_name = dup.deleted_at
                ? `This size already exists in Trash under the "${group.group_name}" group. Restore or permanently delete it first.`
                : `The size already exists in the "${group.group_name}" group.`;
        }
    }
    if (Object.keys(errors).length > 0) {
        return flashAndRedirect(req, res, '/admin/variations', {}, errors);
    }

    size.gender_group_id = group.id;
    size.size_name = sizeName.slice(0, 40);
    size.remarks = remarks;
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Size updated.' });
});

admin.delete('/sizes/:id', (req, res) => {
    const size = findActiveSize(req.params.id);
    if (size) size.deleted_at = nowIso();
    return flashAndRedirect(req, res, '/admin/variations', { info: 'Size moved to trash.' });
});

admin.post('/sizes/:id/restore', (req, res) => {
    const size = findSize(req.params.id);
    if (size) size.deleted_at = null;
    return flashAndRedirect(req, res, '/admin/variations', { success: 'Size restored.' });
});

admin.delete('/sizes/:id/force', (req, res) => {
    const idx = db.sizes.findIndex((s) => s.id === Number(req.params.id) && s.deleted_at);
    if (idx !== -1) db.sizes.splice(idx, 1);
    return flashAndRedirect(req, res, '/admin/variations', { info: 'Size permanently deleted.' });
});

// Coupons
admin.get('/coupons', (req, res) => {
    return renderInertia(req, res, 'Admin/Coupons', {
        coupons: [...db.coupons].sort((a, b) => b.id - a.id),
        today: todayStr(),
    });
});

admin.post('/coupons', (req, res) => {
    const couponCode = String(req.body.coupon_code || '').trim().toUpperCase();
    const type = [1, 2].includes(Number(req.body.type)) ? Number(req.body.type) : 1;
    const discount = Math.max(1, Number(req.body.discount) || 0);
    const validity = String(req.body.validity || '').trim();

    if (!couponCode || !validity) {
        return flashAndRedirect(req, res, '/admin/coupons', { error: 'Coupon code and validity date are required.' });
    }
    if (db.coupons.some((c) => c.coupon_code === couponCode)) {
        return flashAndRedirect(req, res, '/admin/coupons', { error: 'Coupon code already exists.' });
    }
    db.coupons.push({
        id: seq.coupon++,
        coupon_code: couponCode.slice(0, 40),
        type,
        discount,
        validity,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/coupons', { success: 'Coupon created.' });
});

admin.delete('/coupons/:id', (req, res) => {
    const idx = db.coupons.findIndex((c) => c.id === Number(req.params.id));
    if (idx !== -1) db.coupons.splice(idx, 1);
    return flashAndRedirect(req, res, '/admin/coupons');
});

// Orders
admin.get('/orders', (req, res) => {
    const orders = [...db.orders]
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
        .map((o) => hydrateOrder(o));
    return renderInertia(req, res, 'Admin/Orders', { orders });
});

admin.patch('/orders/:id/status', (req, res) => {
    const order = db.orders.find((o) => o.id === Number(req.params.id));
    if (!order) {
        return flashAndRedirect(req, res, '/admin/orders', { error: 'Order not found.' });
    }
    const status = Number(req.body.order_status);
    if (status >= 1 && status <= 6) {
        order.order_status = status;
    }
    return flashAndRedirect(req, res, '/admin/orders', {
        success: `Order ${order.order_code} updated.`,
    });
});

// FAQs
admin.get('/faqs', (req, res) => {
    return renderInertia(req, res, 'Admin/Faqs', {
        faqs: [...db.faqs].sort((a, b) => b.id - a.id),
    });
});

admin.post('/faqs', (req, res) => {
    const question = String(req.body.question || '').trim();
    const answer = String(req.body.answer || '').trim();
    if (!question || !answer) {
        return flashAndRedirect(req, res, '/admin/faqs', { error: 'Question and answer are required.' });
    }
    db.faqs.push({
        id: seq.faq++,
        question: question.slice(0, 255),
        answer,
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/faqs', { success: 'FAQ added.' });
});

admin.delete('/faqs/:id', (req, res) => {
    const idx = db.faqs.findIndex((f) => f.id === Number(req.params.id));
    if (idx !== -1) db.faqs.splice(idx, 1);
    return flashAndRedirect(req, res, '/admin/faqs');
});

// Users
admin.get('/users', (req, res) => {
    const users = [...db.users]
        .sort((a, b) => b.id - a.id)
        .map(({ id, name, email, role, is_admin, created_at }) => ({
            id,
            name,
            email,
            role,
            is_admin,
            created_at,
        }));
    return renderInertia(req, res, 'Admin/Users', { users });
});

admin.post('/users', (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const role = ['admin', 'editor', 'customer'].includes(req.body.role) ? req.body.role : 'customer';

    if (!name || !email || password.length < 6) {
        return flashAndRedirect(req, res, '/admin/users', { error: 'Name, email, and 6+ char password required.' });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return flashAndRedirect(req, res, '/admin/users', { error: 'Email already exists.' });
    }
    db.users.push({
        id: seq.user++,
        name,
        email,
        password: bcrypt.hashSync(password, 10),
        role,
        is_admin: role === 'admin' || role === 'editor',
        country: null,
        phone: null,
        address: null,
        email_verified_at: nowIso(),
        created_at: nowIso(),
    });
    return flashAndRedirect(req, res, '/admin/users', { success: 'User created.' });
});

admin.delete('/users/:id', (req, res) => {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
        return flashAndRedirect(req, res, '/admin/users', { error: 'You cannot delete your own account.' });
    }
    const idx = db.users.findIndex((u) => u.id === targetId);
    if (idx !== -1) db.users.splice(idx, 1);
    return flashAndRedirect(req, res, '/admin/users', { info: 'User deleted.' });
});

app.use('/admin', admin);

// Fallback 404
app.use((req, res) => {
    return flashAndRedirect(req, res, '/', { error: `Page not found: ${req.path}` });
});

app.listen(PORT, HOST, () => {
    console.log(`EasyCommerce running at http://${HOST}:${PORT}`);
});
