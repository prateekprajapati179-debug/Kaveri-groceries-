import type { Language } from '../types/store';

export interface Translations {
  nav: {
    home: string;
    products: string;
    categories: string;
    about: string;
    contact: string;
    whatsapp: string;
    adminDemo: string;
    searchLabel: string;
    wishlist: string;
    compare: string;
    qrCode: string;
  };
  hero: {
    eyebrow: string;
    browseProducts: string;
    contactStore: string;
    footnote: string;
    whatsappDesk: string;
  };
  home: {
    browseByAisle: string;
    featuredCategories: string;
    exploreAllCategories: string;
    frequentlyRequested: string;
    popularProducts: string;
    popularSubtitle: string;
    viewAllProducts: string;
    recentlyViewed: string;
    recentlyViewedSubtitle: string;
    clearHistory: string;
    offersEyebrow: string;
    offersHeading: string;
    campaignEyebrow: string;
    viewCampaignItems: string;
    whyChooseEyebrow: string;
    whyChooseHeading: string;
    trustedBrandsEyebrow: string;
    trustedBrandsHeading: string;
    aboutLocationEyebrow: string;
    directionsContact: string;
    readMoreAbout: string;
    scanCatalogueQr: string;
  };
  catalogue: {
    eyebrow: string;
    allProductsTitle: string;
    searchPlaceholder: string;
    searchHint: string;
    filtersSort: string;
    hideFilters: string;
    allBrands: string;
    allPrices: string;
    allAvailability: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNameAsc: string;
    resetFilters: string;
    noResults: string;
    noResultsHint: string;
    viewAll: string;
    showing: string;
    of: string;
    productsLabel: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    onlySaved: string;
  };
  product: {
    details: string;
    enquire: string;
    notifyRestock: string;
    enquireWhatsApp: string;
    requestRestockWhatsApp: string;
    callStore: string;
    copyDetails: string;
    packSize: string;
    sku: string;
    barcode: string;
    storageTip: string;
    pickupOnlyNote: string;
    relatedHeading: string;
    addWishlist: string;
    savedWishlist: string;
    addCompare: string;
    addedCompare: string;
    compareLimit: string;
    outOfStockNote: string;
  };
  drawers: {
    wishlistTitle: string;
    wishlistEmpty: string;
    wishlistEmptyHint: string;
    clearWishlist: string;
    compareTitle: string;
    compareSubtitle: string;
    compareEmpty: string;
    clearCompare: string;
    attribute: string;
    brand: string;
    price: string;
    mrp: string;
    packSize: string;
    estUnitPrice: string;
    availability: string;
    sku: string;
    lowestPrice: string;
    qrTitle: string;
    qrSubtitle: string;
    qrDownloadPng: string;
    qrCopyLink: string;
    qrPrintHint: string;
  };
  footer: {
    explore: string;
    popularAisles: string;
    visitContact: string;
    catalogueOnlyNote: string;
    demoNote: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      products: 'Products',
      categories: 'Categories',
      about: 'About Us',
      contact: 'Contact',
      whatsapp: 'WhatsApp',
      adminDemo: 'Store Admin (Demo)',
      searchLabel: 'Search products',
      wishlist: 'Saved',
      compare: 'Compare',
      qrCode: 'Store QR',
    },
    hero: {
      eyebrow: 'Neighbourhood Grocery Store',
      browseProducts: 'Browse Products',
      contactStore: 'Contact Store',
      footnote: 'In-store catalogue & enquiry experience · No online checkout or delivery',
      whatsappDesk: 'WhatsApp Desk',
    },
    home: {
      browseByAisle: 'Browse by Aisle',
      featuredCategories: 'Featured Categories',
      exploreAllCategories: 'Explore all categories',
      frequentlyRequested: 'Frequently Requested',
      popularProducts: 'Popular Products',
      popularSubtitle: 'Indicative demo pricing and illustrative stock status across everyday grocery essentials.',
      viewAllProducts: 'View All Products',
      recentlyViewed: 'Recently Viewed',
      recentlyViewedSubtitle: 'Saved in your browser for quick comparison on your next visit.',
      clearHistory: 'Clear History',
      offersEyebrow: 'In-Store Offers & Notices · Demo Data',
      offersHeading: 'Current Store Promotions',
      campaignEyebrow: 'Seasonal Campaign · Demo',
      viewCampaignItems: 'Explore Campaign Items',
      whyChooseEyebrow: 'Why Choose Our Store',
      whyChooseHeading: 'Built for Simple, Stress-Free Grocery Visits',
      trustedBrandsEyebrow: 'Trusted Brands',
      trustedBrandsHeading: 'Select a Brand to Filter Products',
      aboutLocationEyebrow: 'About & Location',
      directionsContact: 'Directions & Contact Form',
      readMoreAbout: 'Read More About Us',
      scanCatalogueQr: 'Catalogue QR Code',
    },
    catalogue: {
      eyebrow: 'Product Discovery Engine',
      allProductsTitle: 'All Grocery Products',
      searchPlaceholder: 'Search products, brands, SKU, barcode, or Hindi keywords...',
      searchHint: 'Search by product name, brand, SKU, barcode, or everyday Hindi keywords (like namak, kaju, gud, atta).',
      filtersSort: 'Filters & Sort',
      hideFilters: 'Hide Filters',
      allBrands: 'All Brands',
      allPrices: 'All Prices',
      allAvailability: 'All Availability',
      sortFeatured: 'Sort: Featured',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortNameAsc: 'Name: A to Z',
      resetFilters: 'Reset all filters',
      noResults: 'No matching products found',
      noResultsHint: 'Try one of these popular grocery searches or reset your active filters.',
      viewAll: 'View All Products',
      showing: 'Showing',
      of: 'of',
      productsLabel: 'products',
      inStock: 'In Stock',
      lowStock: 'Limited Stock',
      outOfStock: 'Out of Stock',
      onlySaved: 'Saved only',
    },
    product: {
      details: 'Details',
      enquire: 'Enquire',
      notifyRestock: 'Ask Restock',
      enquireWhatsApp: 'Enquire on WhatsApp',
      requestRestockWhatsApp: 'Request Restock on WhatsApp',
      callStore: 'Call Store',
      copyDetails: 'Copy Details',
      packSize: 'Pack size',
      sku: 'SKU',
      barcode: 'Barcode',
      storageTip: 'Storage tip',
      pickupOnlyNote: 'For in-store pickup only. Confirm current shelf availability and final price via WhatsApp or phone before visiting.',
      relatedHeading: 'Related Product Recommendations',
      addWishlist: 'Save to wishlist',
      savedWishlist: 'Saved in wishlist',
      addCompare: 'Compare',
      addedCompare: 'Comparing',
      compareLimit: 'You can compare up to 3 products at a time.',
      outOfStockNote: 'Currently out of stock. Send a WhatsApp enquiry to ask about expected restock timing.',
    },
    drawers: {
      wishlistTitle: 'Saved Wishlist',
      wishlistEmpty: 'No saved products yet',
      wishlistEmptyHint: 'Tap the heart icon on any grocery item to save it here for your next store visit.',
      clearWishlist: 'Clear Wishlist',
      compareTitle: 'Compare Products',
      compareSubtitle: 'Side-by-side comparison by brand, price, pack size, estimated unit rate, SKU, and availability.',
      compareEmpty: 'Select up to 3 products to compare side by side.',
      clearCompare: 'Clear Selection',
      attribute: 'Attribute',
      brand: 'Brand',
      price: 'Listed Price',
      mrp: 'MRP',
      packSize: 'Pack Size',
      estUnitPrice: 'Approx. Rate',
      availability: 'Availability',
      sku: 'SKU / Barcode',
      lowestPrice: 'Lowest price',
      qrTitle: 'Store Catalogue QR Code',
      qrSubtitle: 'Scan with any phone camera to open this digital product catalogue at the store counter or share with family.',
      qrDownloadPng: 'Download PNG',
      qrCopyLink: 'Copy Link',
      qrPrintHint: 'Tip: Print this QR code and place it on your billing desk, shop window, or WhatsApp status.',
    },
    footer: {
      explore: 'Explore',
      popularAisles: 'Popular Aisles',
      visitContact: 'Visit & Contact',
      catalogueOnlyNote: 'In-store shopping catalogue · No online checkout or home delivery',
      demoNote: 'Fictional demo storefront with sample inventory, prices, and placeholder contact details.',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      products: 'उत्पाद',
      categories: 'श्रेणियां',
      about: 'हमारे बारे में',
      contact: 'संपर्क',
      whatsapp: 'व्हाट्सएप',
      adminDemo: 'एडमिन डेमो',
      searchLabel: 'उत्पाद खोजें',
      wishlist: 'पसंदीदा',
      compare: 'तुलना',
      qrCode: 'स्टोर QR',
    },
    hero: {
      eyebrow: 'आपका भरोसेमंद मोहल्ला किराना स्टोर',
      browseProducts: 'सभी उत्पाद देखें',
      contactStore: 'स्टोर से संपर्क करें',
      footnote: 'केवल स्टोर कैटलॉग और पूछताछ · ऑनलाइन ऑर्डर या डिलीवरी नहीं',
      whatsappDesk: 'व्हाट्सएप डेस्क',
    },
    home: {
      browseByAisle: 'श्रेणी के अनुसार देखें',
      featuredCategories: 'प्रमुख श्रेणियां',
      exploreAllCategories: 'सभी श्रेणियां देखें',
      frequentlyRequested: 'सबसे अधिक मांगे जाने वाले उत्पाद',
      popularProducts: 'लोकप्रिय उत्पाद',
      popularSubtitle: 'रोजमर्रा के किराना सामान की डेमो कीमतें और स्टॉक स्थिति।',
      viewAllProducts: 'सभी उत्पाद देखें',
      recentlyViewed: 'हाल ही में देखे गए',
      recentlyViewedSubtitle: 'अगली बार तुरंत देखने के लिए आपके ब्राउज़र में सहेजे गए उत्पाद।',
      clearHistory: 'इतिहास हटाएं',
      offersEyebrow: 'स्टोर ऑफ़र और सूचनाएं · डेमो डेटा',
      offersHeading: 'वर्तमान स्टोर प्रमोशन',
      campaignEyebrow: 'त्योहार / मौसमी अभियान · डेमो',
      viewCampaignItems: 'अभियान के उत्पाद देखें',
      whyChooseEyebrow: 'हमें क्यों चुनें',
      whyChooseHeading: 'आसान और भरोसेमंद किराना खरीदारी के लिए',
      trustedBrandsEyebrow: 'भरोसेमंद ब्रांड्स',
      trustedBrandsHeading: 'उत्पाद छांटने के लिए ब्रांड चुनें',
      aboutLocationEyebrow: 'स्टोर परिचय और पता',
      directionsContact: 'रास्ता और संपर्क फ़ॉर्म',
      readMoreAbout: 'और जानकारी पढ़ें',
      scanCatalogueQr: 'कैटलॉग QR कोड',
    },
    catalogue: {
      eyebrow: 'स्मार्ट उत्पाद खोज',
      allProductsTitle: 'सभी किराना उत्पाद',
      searchPlaceholder: 'उत्पाद, ब्रांड, SKU, बारकोड या हिंदी नाम खोजें...',
      searchHint: 'नाम, ब्रांड, SKU, बारकोड या बोलचाल के शब्दों (जैसे नमक, काजू, गुड़, आटा) से खोजें।',
      filtersSort: 'फ़िल्टर और क्रम',
      hideFilters: 'फ़िल्टर छिपाएं',
      allBrands: 'सभी ब्रांड',
      allPrices: 'सभी कीमतें',
      allAvailability: 'सभी उपलब्धता',
      sortFeatured: 'क्रम: प्रमुख',
      sortPriceAsc: 'कीमत: कम से अधिक',
      sortPriceDesc: 'कीमत: अधिक से कम',
      sortNameAsc: 'नाम: A से Z',
      resetFilters: 'फ़िल्टर रीसेट करें',
      noResults: 'कोई उत्पाद नहीं मिला',
      noResultsHint: 'नीचे दिए गए लोकप्रिय शब्द आज़माएं या फ़िल्टर हटाएं।',
      viewAll: 'सभी उत्पाद देखें',
      showing: 'दिखा रहे हैं',
      of: 'में से',
      productsLabel: 'उत्पाद',
      inStock: 'उपलब्ध',
      lowStock: 'सीमित स्टॉक',
      outOfStock: 'स्टॉक समाप्त',
      onlySaved: 'केवल पसंदीदा',
    },
    product: {
      details: 'विवरण',
      enquire: 'पूछताछ',
      notifyRestock: 'रीस्टॉक पूछें',
      enquireWhatsApp: 'व्हाट्सएप पर पूछताछ करें',
      requestRestockWhatsApp: 'रीस्टॉक के लिए व्हाट्सएप करें',
      callStore: 'स्टोर को कॉल करें',
      copyDetails: 'विवरण कॉपी करें',
      packSize: 'पैक साइज़',
      sku: 'SKU',
      barcode: 'बारकोड',
      storageTip: 'सुरक्षा सुझाव',
      pickupOnlyNote: 'केवल स्टोर से सीधे खरीद के लिए। आने से पहले व्हाट्सएप या कॉल से उपलब्धता और अंतिम कीमत की पुष्टि करें।',
      relatedHeading: 'मिलते-जुलते अन्य उत्पाद',
      addWishlist: 'पसंदीदा में सहेजें',
      savedWishlist: 'पसंदीदा में सहेजा गया',
      addCompare: 'तुलना करें',
      addedCompare: 'तुलना में शामिल',
      compareLimit: 'एक बार में अधिकतम 3 उत्पादों की तुलना कर सकते हैं।',
      outOfStockNote: 'यह उत्पाद अभी स्टॉक में नहीं है। कब उपलब्ध होगा यह जानने के लिए व्हाट्सएप पर पूछें।',
    },
    drawers: {
      wishlistTitle: 'पसंदीदा सूची (Wishlist)',
      wishlistEmpty: 'अभी कोई उत्पाद सहेजा नहीं गया',
      wishlistEmptyHint: 'अपनी अगली खरीदारी के लिए किसी भी उत्पाद पर दिल के आइकन को दबाकर यहां सहेजें।',
      clearWishlist: 'सूची साफ करें',
      compareTitle: 'उत्पादों की तुलना',
      compareSubtitle: 'ब्रांड, कीमत, पैक साइज़, अनुमानित दर, SKU और उपलब्धता की सीधी तुलना।',
      compareEmpty: 'तुलना करने के लिए अधिकतम 3 उत्पाद चुनें।',
      clearCompare: 'चयन हटाएं',
      attribute: 'विवरण',
      brand: 'ब्रांड',
      price: 'अंकित मूल्य',
      mrp: 'MRP',
      packSize: 'पैक साइज़',
      estUnitPrice: 'अनुमानित दर',
      availability: 'उपलब्धता',
      sku: 'SKU / बारकोड',
      lowestPrice: 'सबसे कम कीमत',
      qrTitle: 'स्टोर कैटलॉग QR कोड',
      qrSubtitle: 'किसी भी फोन के कैमरे से स्कैन करके इस डिजिटल कैटलॉग को तुरंत खोलें या परिवार के साथ साझा करें।',
      qrDownloadPng: 'PNG डाउनलोड करें',
      qrCopyLink: 'लिंक कॉपी करें',
      qrPrintHint: 'टिप: इस QR कोड को प्रिंट कर काउंटर, दुकान के बाहर या व्हाट्सएप स्टेटस पर लगाएं।',
    },
    footer: {
      explore: 'एक्सप्लोर करें',
      popularAisles: 'लोकप्रिय श्रेणियां',
      visitContact: 'पता और संपर्क',
      catalogueOnlyNote: 'केवल स्टोर कैटलॉग · ऑनलाइन चेकआउट या होम डिलीवरी उपलब्ध नहीं',
      demoNote: 'यह एक डेमो स्टोर वेबसाइट है जिसमें नमूना उत्पाद, कीमतें और संपर्क जानकारी है।',
    },
  },
};

const CATEGORY_HINDI_MAP: Record<string, string> = {
  'cat-atta': 'आटा और मैदा',
  'cat-rice': 'चावल',
  'cat-dal': 'दाल और दलहन',
  'cat-oil': 'खाना पकाने का तेल और घी',
  'cat-spices': 'मसाले',
  'cat-sugar-salt': 'चीनी और नमक',
  'cat-dry-fruits': 'सूखे मेवे',
  'cat-biscuits': 'बिस्कुट और कुकीज़',
  'cat-snacks': 'स्नैक्स और नमकीन',
  'cat-chocolates': 'चॉकलेट और मिठाई',
  'cat-tea': 'चाय और कॉफी',
  'cat-packaged': 'पैकेज्ड फ़ूड',
  'cat-dairy': 'डेयरी उत्पाद',
  'cat-beverages': 'कोल्ड ड्रिंक्स और पेय',
  'cat-personal': 'पर्सनल केयर',
  'cat-cleaning': 'घर की सफाई',
  'cat-household': 'घरेलू ज़रूरतें',
  'cat-instant': 'इंस्टेंट फ़ूड और नूडल्स',
};

export function getLocalizedCategoryName(
  categoryId: string,
  fallbackName: string,
  language: Language
): string {
  if (language === 'hi') {
    return CATEGORY_HINDI_MAP[categoryId] ?? fallbackName;
  }
  return fallbackName;
}
