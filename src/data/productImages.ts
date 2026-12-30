import {
  PANTRY_HOUSEHOLD_IMAGE,
  SPICES_IMAGE,
  STAPLES_IMAGE,
  TEA_SNACKS_IMAGE,
} from './categories';

/**
 * Verified authentic product photograph mapping keyed by product ID.
 * All 54 URLs were checked to return HTTP 200 with unique real product image files.
 */
export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  // 1. Atta & Flour
  'prod-01': 'https://www.bbassets.com/media/uploads/p/l/40127506_11-aashirvaad-shudh-chakki-atta.jpg',
  'prod-02': 'https://media.dmart.in/images/products/AUG110000197xx7AUG26vvF_4_B.jpg',
  'prod-03': 'https://www.bbassets.com/media/uploads/p/l/30005415_8-fortune-chana-besan-made-from-100-chana-dal-100-taste.jpg',

  // 2. Rice
  'prod-04': 'https://www.bbassets.com/media/uploads/p/l/204002_6-india-gate-basmati-rice-classic.jpg',
  'prod-05': 'https://www.bbassets.com/media/uploads/p/l/255849_11-daawat-basmati-rice-rozana-gold.jpg',
  'prod-06': 'https://img3.exportersindia.com/product_images/bc-500/dir_147/4398839/kohinoor-sona-masoori-rice-1485943799-2707082.jpeg',

  // 3. Dal & Pulses
  'prod-07': 'https://www.tatanutrikorner.com/cdn/shop/files/Tata-Sampann-Toor-Arhar-Dal--500g-_FOP_-with-Sanjeev-kapoor_f1f98892-6dbf-40be-822b-a922be48b2b9.png?v=1748858329&width=1946',
  'prod-08': 'https://www.tatanutrikorner.com/cdn/shop/files/71IP2PSNzSL._SL1200.jpg?v=1744804887&width=1445',
  'prod-09': 'https://www.bbassets.com/media/uploads/p/l/279826_10-24-mantra-organic-rajma.jpg',

  // 4. Cooking Oil & Ghee
  'prod-10': 'https://shop.amul.com/s/62fa94df8c13af2e242eba16/65ba25a7a55405fa02e1881f/webp/01-hero-image_amul-pure-ghee-tetrapack-1l-640x640.png',
  'prod-11': 'https://www.bbassets.com/media/uploads/p/l/274145_21-fortune-sun-lite-sunflower-refined-oil.jpg',
  'prod-12': 'https://www.bbassets.com/media/uploads/p/l/276756_16-fortune-fortune-premium-kachi-ghani-pure-mustard-oil.jpg',

  // 5. Spices & Masala
  'prod-13': 'https://www.bbassets.com/media/uploads/p/l/40059446_5-everest-powder-kashmirilal-chilli.jpg',
  'prod-14': 'https://www.bbassets.com/media/uploads/p/l/40070769_16-tata-sampann-turmeric-powder.jpg',
  'prod-15': 'https://www.bbassets.com/media/uploads/p/l/100004502_7-mdh-masala-kitchen-king.jpg',

  // 6. Sugar & Salt
  'prod-16': 'https://www.bbassets.com/media/uploads/p/l/241600_11-tata-salt-iodized.jpg',
  'prod-17': 'https://www.bbassets.com/media/uploads/p/l/244096_7-madhur-sugar-refined.jpg',
  'prod-54': 'https://www.bbassets.com/media/uploads/p/l/279803_13-24-mantra-organic-jaggery-powder.jpg',

  // 7. Dry Fruits
  'prod-18': 'https://www.bbassets.com/media/uploads/p/l/40087191_8-happilo-premium-natural-californian-almonds.jpg',
  'prod-49': 'https://www.bbassets.com/media/uploads/p/l/40087196_7-happilo-premium-natural-whole-cashews.jpg',
  'prod-50': 'https://www.bbassets.com/media/uploads/p/l/1238070_1-happilo-premium-seedless-green-raisins.jpg',

  // 8. Biscuits & Cookies
  'prod-19': 'https://www.bbassets.com/media/uploads/p/l/40023488_14-britannia-good-day-butter-cookies.jpg',
  'prod-20': 'https://www.bbassets.com/media/uploads/p/l/40009934_11-parle-g-gold-gluco-biscuits.jpg',
  'prod-21': 'https://www.bbassets.com/media/uploads/p/l/100012345_18-britannia-nutrichoice-digestive-high-fibre-biscuits.jpg',

  // 9. Snacks & Namkeen
  'prod-22': 'https://www.bbassets.com/media/uploads/p/l/264454_4-haldirams-namkeen-aloo-bhujia.jpg',
  'prod-23': 'https://www.bbassets.com/media/uploads/p/l/30011839_6-bikaji-namkeen-navrattan-mix-sub-kuch.jpg',
  'prod-24': 'https://www.bbassets.com/media/uploads/p/l/100022651_15-lays-potato-chips-simple-classic-salted.jpg',

  // 10. Chocolates & Sweets
  'prod-25': 'https://www.bbassets.com/media/uploads/p/l/40019373_57-cadbury-dairy-milk-silk-chocolate-bar.jpg',
  'prod-26': 'https://www.bbassets.com/media/uploads/p/l/40003735_9-amul-dark-chocolate-55-rich-in-cocoa.jpg',
  'prod-27': 'https://www.bbassets.com/media/uploads/p/l/215759_2-haldirams-gulab-jamun.jpg',

  // 11. Tea & Coffee
  'prod-28': 'https://www.bbassets.com/media/uploads/p/l/240067_24-tata-tea-gold-tea.jpg',
  'prod-29': 'https://www.bbassets.com/media/uploads/p/l/274791_20-red-label-tea-natural-care.jpg',
  'prod-30': 'https://www.nescafe.com/in/sites/default/files/styles/pdp_banner_image/public/2025-05/IN_2025_Nescafe-Cl_180g-Jar-960x960-3D.png.webp',

  // 12. Packaged Food
  'prod-33': 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/e15372ef-a624-4981-ac7d-7e8bd3df08fd.png',
  'prod-51': 'https://www.bbassets.com/media/uploads/p/l/266577_11-kissan-mixed-fruit-jam.jpg',
  'prod-52': 'https://www.bbassets.com/media/uploads/p/l/240122_24-dabur-100-pure-honey-worlds-no1-honey-brand-with-no-sugar-adulteration.jpg',

  // 13. Dairy Products
  'prod-31': 'https://www.bbassets.com/media/uploads/p/l/306926_6-amul-homogenised-toned-milk.jpg',
  'prod-32': 'https://www.bbassets.com/media/uploads/p/l/104864_8-amul-butter-pasteurised.jpg',
  'prod-53': 'https://www.bbassets.com/media/uploads/p/l/40096747_11-amul-malai-fresh-paneer.jpg',

  // 14. Cold Drinks & Beverages
  'prod-34': 'https://www.bbassets.com/media/uploads/p/l/229922_17-real-fruit-power-juice-mixed.jpg',
  'prod-35': 'https://www.bbassets.com/media/uploads/p/l/256091_4-roohafza-sharbat.jpg',
  'prod-36': 'https://www.bbassets.com/media/uploads/p/l/265680_14-kinley-sparkling-water-club-soda.jpg',

  // 15. Personal Care
  'prod-37': 'https://www.dettol.co.in/static/ee2d19754f8b2b39d98d183dd76583e9/e0804/blted1816cfa34183c8.png',
  'prod-38': 'https://static2.medplusmart.com/products/_9067956_/MESW0002_L.jpg',
  'prod-39': 'https://www.bbassets.com/media/uploads/p/xl/267337_6-parachute-coconut-oil-100-pure.jpg',

  // 16. Home Cleaning
  'prod-40': 'https://www.bbassets.com/media/uploads/p/l/40101707_17-surf-excel-easy-wash-detergent-powder.jpg',
  'prod-41': 'https://www.bbassets.com/media/uploads/p/l/307195_26-vim-dishwash-liquid-gel-lemon.jpg',
  'prod-42': 'https://healthyhome.co.in/cdn/shop/products/1_0703860d-3a6a-4941-9b03-9f1f6926280d_1024x1024.jpg?v=1623298412',

  // 17. Household Essentials
  'prod-43': 'https://cdn.zeptonow.com/production/ik-seo/cms/product_variant/59b264f5-5a28-44c3-860e-b5bf61ee998d/Freshwrapp-Aluminium-Foil.jpg',
  'prod-44': 'https://media.dmart.in/images/products/NOV150000240xx18NOV26vvG2u_5_B.jpg',
  'prod-45': 'https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,h_600/NI_CATALOG/IMAGES/CIW/2025/8/13/110c67e8-6e5f-4944-bc5c-3478502e0e8f_532151_1.png',

  // 18. Instant Food & Noodles
  'prod-46': 'https://www.bbassets.com/media/uploads/p/l/40125873_23-maggi-2-minute-noodles-masala.jpg',
  'prod-47': 'https://www.bbassets.com/media/uploads/p/l/208345_25-quaker-oats-breakfast-cereal-rich-in-protein-dietary-fibre-nutritious-easy-to-cook.jpg',
  'prod-48': 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/b0dfe9c1-ac5f-4f39-ac60-58b544138a55.png',
};

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  'cat-atta': STAPLES_IMAGE,
  'cat-rice': STAPLES_IMAGE,
  'cat-dal': STAPLES_IMAGE,
  'cat-oil': SPICES_IMAGE,
  'cat-spices': SPICES_IMAGE,
  'cat-sugar-salt': STAPLES_IMAGE,
  'cat-dry-fruits': TEA_SNACKS_IMAGE,
  'cat-biscuits': TEA_SNACKS_IMAGE,
  'cat-snacks': TEA_SNACKS_IMAGE,
  'cat-chocolates': PANTRY_HOUSEHOLD_IMAGE,
  'cat-tea': TEA_SNACKS_IMAGE,
  'cat-packaged': PANTRY_HOUSEHOLD_IMAGE,
  'cat-dairy': PANTRY_HOUSEHOLD_IMAGE,
  'cat-beverages': PANTRY_HOUSEHOLD_IMAGE,
  'cat-personal-care': PANTRY_HOUSEHOLD_IMAGE,
  'cat-cleaning': PANTRY_HOUSEHOLD_IMAGE,
  'cat-household': PANTRY_HOUSEHOLD_IMAGE,
  'cat-instant': PANTRY_HOUSEHOLD_IMAGE,
};

export function getCategoryFallbackImage(categoryId: string): string {
  return CATEGORY_FALLBACK_IMAGES[categoryId] ?? PANTRY_HOUSEHOLD_IMAGE;
}

export function resolveProductImage(productId: string, categoryId: string, explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.trim()) return explicitUrl.trim();
  return PRODUCT_IMAGE_MAP[productId] ?? getCategoryFallbackImage(categoryId);
}
