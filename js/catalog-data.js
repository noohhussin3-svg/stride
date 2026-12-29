/* STRIDE Storefront — Catalog Data
 * NOTE: Exact product prices, strikethrough prices, exact size strings,
 * and empty categories are intentionally preserved as requested by the store owner.
 */
window.STRIDE_CONFIG = Object.freeze({
  brandNameAr: "سترايد",
  brandNameEn: "STRIDE",
  supportPhonePrimary: "01103308929",
  supportPhoneSecondary: "01026612050",
  whatsappDigits: "201103308929",
  freeShippingThreshold: 3000,
  heroStartPrice: 420
});

window.STRIDE_CATEGORIES = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "sportswear", ar: "ملابس رياضية", en: "Sportswear" },
  { id: "sneakers", ar: "سنيكرز", en: "Sneakers" },
  { id: "football-boots", ar: "أحذية كرة قدم", en: "Football Boots" },
  { id: "slides", ar: "سلايدز", en: "Slides" },
  { id: "pants", ar: "بنطلونات", en: "Pants" }
];

window.STRIDE_PRODUCTS = [
  {
    id: "liverpool-fc-track",
    category: "sportswear",
    badgeAr: "ليفربول",
    badgeEn: "Liverpool",
    titleAr: "تراك نادي ليفربول",
    titleEn: "Liverpool FC Track",
    descAr: "تراك رياضي بتصميم نادي ليفربول بخامة عملية مريحة للتمرين والخروج اليومي، متاح باللونين الأبيض والأسود.",
    descEn: "Liverpool FC inspired tracksuit crafted with breathable everyday athletic fabric, available in White and Black.",
    price: 600,
    oldPrice: 850,
    sizes: ["M", "L", "XL", "2XL"],
    colors: [
      { id: "white", labelAr: "أبيض", labelEn: "White", swatchClass: "swatch-white", image: "assets/images/pimg-1797573949520-mfexvo5g.webp" },
      { id: "black", labelAr: "أسود", labelEn: "Black", swatchClass: "swatch-black", image: "assets/images/pimg-1797573892301-holl13sa.webp" }
    ]
  },
  {
    id: "real-madrid-tshirt",
    category: "sportswear",
    badgeAr: "ريال مدريد",
    badgeEn: "Real Madrid",
    titleAr: "تيشيرت نادي ريال مدريد",
    titleEn: "Real Madrid Club T-shirt",
    descAr: "تيشيرت رياضي بتصميم ريال مدريد بخامة خفيفة ومريحة للحركة والتمرين والخروج.",
    descEn: "Real Madrid inspired athletic T-shirt with lightweight breathable fabric for training and casual wear.",
    price: 600,
    oldPrice: 900,
    sizes: ["M", "L", "XL", "2XL", "3XL"],
    colors: [
      { id: "white", labelAr: "أبيض", labelEn: "White", swatchClass: "swatch-white", image: "assets/images/pimg-1797573714210-tpdfg715.webp" }
    ]
  },
  {
    id: "zamalek-tshirt",
    category: "sportswear",
    badgeAr: "زمالك",
    badgeEn: "Zamalek",
    titleAr: "تيشيرت نادي الزمالك",
    titleEn: "Zamalek Club T-shirt",
    descAr: "تيشيرت رياضي بتصميم نادي الزمالك بخامة ناعمة ومريحة طوال اليوم، متاح بالأبيض والأسود.",
    descEn: "Zamalek inspired sportswear T-shirt with soft all-day comfort fabric, available in White and Black.",
    price: 600,
    oldPrice: 800,
    sizes: ["M", "L", "XL", "2XL"],
    colors: [
      { id: "white", labelAr: "أبيض", labelEn: "White", swatchClass: "swatch-white", image: "assets/images/pimg-1797562174413-pestor7t.webp" },
      { id: "black", labelAr: "أسود", labelEn: "Black", swatchClass: "swatch-black", image: "assets/images/pimg-1797562174413-pestor7t.webp" }
    ]
  },
  {
    id: "real-madrid-track",
    category: "sportswear",
    badgeAr: "ريال مدريد",
    badgeEn: "Real Madrid",
    titleAr: "تراك نادي ريال مدريد",
    titleEn: "Real Madrid Track",
    descAr: "تراك رياضي كامل مستوحى من ريال مدريد بقصّة مريحة وخامة مناسبة للتمرين والمشوار اليومي.",
    descEn: "Full tracksuit inspired by Real Madrid with a comfortable athletic fit for training and daily movement.",
    price: 650,
    oldPrice: 850,
    sizes: ["M", "L", "XL", "2XL، 3XL"],
    colors: [
      { id: "white", labelAr: "أبيض", labelEn: "White", swatchClass: "swatch-white", image: "assets/images/pimg-1797555165327-xdrhzmnx.webp" },
      { id: "black", labelAr: "أسود", labelEn: "Black", swatchClass: "swatch-black", image: "assets/images/pimg-1797555165327-xdrhzmnx.webp" }
    ]
  },
  {
    id: "nike-phantom-luna-fg-mint",
    category: "football-boots",
    badgeAr: "حذاء نايك فانتوم",
    badgeEn: "Nike Phantom Cleats",
    titleAr: "ستارز نايك فانتوم لونا FG",
    titleEn: "Stars Nike Phantom Luna FG",
    descAr: "حذاء كرة قدم للملاعب الطبيعية بثبات عالي وتحكم ممتاز في الكرة — اللون الأبيض والمنت.",
    descEn: "Firm-ground football boot engineered for traction and close ball control — White & Mint edition.",
    price: 2300,
    oldPrice: 3000,
    sizes: ["41", "42", "43", "44", "45"],
    colors: [
      { id: "mint", labelAr: "أبيض / منت", labelEn: "White / Mint", swatchClass: "swatch-mint", image: "assets/images/pimg-1797595011245-hgrtjpen.webp" }
    ]
  },
  {
    id: "al-ahly-track",
    category: "sportswear",
    badgeAr: "تراك الأهلي",
    badgeEn: "Al Ahly Track",
    titleAr: "تراك النادي الأهلي",
    titleEn: "Al Ahly Club Track",
    descAr: "تراك رياضي بتصميم النادي الأهلي بخامة عملية عالية التحمل مناسب للتمرين والخروج.",
    descEn: "Al Ahly inspired athletic tracksuit built with durable, comfortable fabric for training and streetwear.",
    price: 700,
    oldPrice: 850,
    sizes: ["S", "M", "L", "XL", "2XL"],
    colors: [
      { id: "red", labelAr: "أحمر / أسود", labelEn: "Red / Black", swatchClass: "swatch-red", image: "assets/images/pimg-1797562239553-rtof1lmj.webp" }
    ]
  },
  {
    id: "nike-phantom-luna-fg-peach",
    category: "football-boots",
    badgeAr: "حذاء نايك فانتوم",
    badgeEn: "Nike Phantom Cleats",
    titleAr: "ستارز نايك فانتوم لونا FG",
    titleEn: "Stars Nike Phantom Luna FG",
    descAr: "حذاء كرة قدم بخفة وزن وثبات عالي في الملعب — اللون الخوخي والوردي.",
    descEn: "Lightweight firm-ground football boot for agile cuts and ball grip — Peach / Pink edition.",
    price: 2300,
    oldPrice: 3000,
    sizes: ["41", "42", "43", "44", "45"],
    colors: [
      { id: "peach", labelAr: "خوخي / وردي", labelEn: "Peach / Pink", swatchClass: "swatch-peach", image: "assets/images/pimg-1797594895160-csphzmkn.webp" }
    ]
  },
  {
    id: "trabzonspor-tshirt",
    category: "sportswear",
    badgeAr: "تيشيرت ترابزون",
    badgeEn: "Trabzonspor T-shirt",
    titleAr: "تيشيرت نادي ترابزون",
    titleEn: "Trabzonspor T-shirt",
    descAr: "تيشيرت رياضي بتصميم نادي ترابزون سبور بخامة خفيفة ومريحة للتمرين والارتداء اليومي.",
    descEn: "Trabzonspor inspired sports T-shirt featuring lightweight comfort fabric for daily wear and matches.",
    price: 600,
    oldPrice: 800,
    sizes: ["M", "L", "XL", "2XL"],
    colors: [
      { id: "burgundy", labelAr: "عنابي / سماوي", labelEn: "Claret / Blue", swatchClass: "swatch-burgundy", image: "assets/images/pimg-1797562137326-b9ddb789.webp" }
    ]
  },
  {
    id: "egypt-national-track",
    category: "sportswear",
    badgeAr: "منتخب مصر",
    badgeEn: "Egypt Team",
    titleAr: "تراك منتخب مصر",
    titleEn: "Egypt National Team Track",
    descAr: "تراك رياضي بتصميم منتخب مصر بخامة مريحة وجودة عالية، متاح بالأحمر والأسود.",
    descEn: "Egypt national team inspired tracksuit with comfortable athletic fit, available in Red and Black.",
    price: 650,
    oldPrice: 850,
    sizes: ["M", "L", "2XL 3XL"],
    colors: [
      { id: "red", labelAr: "أحمر", labelEn: "Red", swatchClass: "swatch-red", image: "assets/images/pimg-1797562093342-sh83r3sz.webp" },
      { id: "black", labelAr: "أسود", labelEn: "Black", swatchClass: "swatch-black", image: "assets/images/pimg-1797562093342-sh83r3sz.webp" }
    ]
  },
  {
    id: "chelsea-fc-track",
    category: "sportswear",
    badgeAr: "تراك تشيلسي",
    badgeEn: "Chelsea Track",
    titleAr: "تراك نادي تشيلسي",
    titleEn: "Chelsea FC Track",
    descAr: "تراك رياضي بتصميم نادي تشيلسي بخامة عملية ومريحة للاستخدام الرياضي واليومي.",
    descEn: "Chelsea FC inspired tracksuit designed for active training and comfortable street styling.",
    price: 600,
    oldPrice: 850,
    sizes: ["M", "L", "XL 2XL"],
    colors: [
      { id: "blue", labelAr: "أزرق ملكي", labelEn: "Royal Blue", swatchClass: "swatch-blue", image: "assets/images/pimg-1797573789948-6wgqe5rq.webp" }
    ]
  },
  {
    id: "nike-phantom-luna-fg-pink",
    category: "football-boots",
    badgeAr: "حذاء نايك فانتوم",
    badgeEn: "Nike Phantom Cleats",
    titleAr: "ستارز نايك فانتوم لونا FG",
    titleEn: "Stars Nike Phantom Luna FG",
    descAr: "حذاء كرة قدم للملاعب الطبيعية بثبات وتوازن ممتاز بسعر 2500 جنيه مصري قبل الخصم الحالي — اللون الفوشيا.",
    descEn: "Firm-ground football boot offering stability and responsive touch (2500 EGP edition description) — Hot Pink.",
    price: 2300,
    oldPrice: 3000,
    sizes: ["41", "42", "43", "44", "45"],
    colors: [
      { id: "pink", labelAr: "وردي / فوشيا", labelEn: "Hot Pink", swatchClass: "swatch-pink", image: "assets/images/pimg-1797594358821-qtrood1i.webp" }
    ]
  },
  {
    id: "al-ahly-tshirt",
    category: "sportswear",
    badgeAr: "الأهلي",
    badgeEn: "Al Ahly",
    titleAr: "تيشيرت النادي الأهلي",
    titleEn: "Al Ahly Club T-shirt",
    descAr: "تيشيرت رياضي بتصميم النادي الأهلي بخامة خفيفة ومناسبة للخروج والتمرين، متاح بالأحمر والأسود.",
    descEn: "Al Ahly inspired athletic T-shirt with breathable comfort, available in Red and Black.",
    price: 600,
    oldPrice: 800,
    sizes: ["M", "L", "XL", "2XL"],
    colors: [
      { id: "red", labelAr: "أحمر", labelEn: "Red", swatchClass: "swatch-red", image: "assets/images/pimg-1797562205171-inu50ryc.webp" },
      { id: "black", labelAr: "أسود", labelEn: "Black", swatchClass: "swatch-black", image: "assets/images/pimg-1797562205171-inu50ryc.webp" }
    ]
  },
  {
    id: "zamalek-track",
    category: "sportswear",
    badgeAr: "تراك الزمالك",
    badgeEn: "Zamalek Track",
    titleAr: "تراك نادي الزمالك",
    titleEn: "Zamalek Club Track",
    descAr: "تراك رياضي بتصميم نادي الزمالك بخامة عملية ناعمة، متاح بالأبيض والأزرق الملكي.",
    descEn: "Zamalek inspired tracksuit crafted with soft athletic fabric, available in White and Royal Blue.",
    price: 600,
    oldPrice: 850,
    sizes: ["M", "L", "XL", "2XL"],
    colors: [
      { id: "white", labelAr: "أبيض", labelEn: "White", swatchClass: "swatch-white", image: "assets/images/pimg-1797573994823-3qdjr5jk.webp" },
      { id: "blue", labelAr: "أزرق ملكي", labelEn: "Royal Blue", swatchClass: "swatch-blue", image: "assets/images/pimg-1797573994823-3qdjr5jk.webp" }
    ]
  }
];
