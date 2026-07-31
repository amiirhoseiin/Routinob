export const catalogBrands = [
  { slug: "cerita", name: "سریتا", country: "ایران" },
  { slug: "sivand", name: "سیوند", country: "ایران" },
  { slug: "deo-derag", name: "دئو دراگ", country: "ایران" },
  { slug: "fulica", name: "فولیکا", country: "ایران" },
  { slug: "cinere", name: "سینره", country: "ایران" },
  { slug: "vitaplex", name: "ویتاپلکس", country: "ایران" },
  { slug: "neuderm", name: "نئودرم", country: "ایران" },
  { slug: "cyspera", name: "سیسپرسا", country: "ایران" },
  { slug: "svi", name: "اس‌وی‌آی", country: "ایران" },
  { slug: "candid", name: "کاندید", country: "ایران" },
  { slug: "petal-fresh", name: "پتال فرش", country: "ایالات متحده" },
  { slug: "bionij", name: "بیونیج", country: "ایران" },
  { slug: "ginagen", name: "ژیناژن", country: "ایران" },
] as const;

export const catalogCategories = [
  {
    slug: "shampoo",
    name: "شامپو",
    description: "شوینده‌های مو و پوست سر با کاربردهای روزانه یا تخصصی",
  },
  {
    slug: "conditioner",
    name: "نرم‌کننده",
    description: "نرم‌کننده‌های آبکشی برای ساقه و انتهای مو",
  },
  {
    slug: "hair-mask",
    name: "ماسک مو",
    description: "مراقبت عمیق ساقه برای رطوبت‌رسانی و کاهش آسیب",
  },
  {
    slug: "hair-serum",
    name: "سرم مو",
    description: "سرم‌های سبک بدون آبکشی برای ساقه مو",
  },
  {
    slug: "hair-oil",
    name: "روغن مو",
    description: "روغن‌های مراقبتی برای ساقه و انتهای مو",
  },
  {
    slug: "leave-in",
    name: "مراقبت بدون آبکشی",
    description: "کرم و اسپری‌هایی که بعد از حمام روی مو باقی می‌مانند",
  },
  {
    slug: "scalp-tonic",
    name: "تونیک پوست سر",
    description: "محصولات بدون آبکشی مخصوص پوست سر",
  },
] as const;

type HairType = "STRAIGHT" | "WAVY" | "CURLY";
type ScalpType = "DRY" | "NORMAL" | "OILY";
type Concern = "FRIZZ" | "DRYNESS" | "DANDRUFF" | "HAIR_LOSS" | "DAMAGE";
type Claim =
  | "SULFATE_FREE"
  | "PARABEN_FREE"
  | "SILICONE_FREE"
  | "SALT_FREE"
  | "FRAGRANCE_FREE"
  | "LEAVE_IN"
  | "HEAT_PROTECTION"
  | "KERATIN_SAFE";
type ProductForm =
  | "LIQUID"
  | "CREAM"
  | "GEL"
  | "OIL"
  | "SERUM"
  | "SPRAY"
  | "LOTION"
  | "FOAM";
type ProductApplicationArea = "SCALP" | "LENGTHS" | "BOTH";

export type CatalogProductSeed = {
  slug: string;
  name: string;
  englishName: string | null;
  aliases: string[];
  brandSlug: string;
  categorySlug: string;
  price: number;
  marketPriceMin: number;
  marketPriceMax: number;
  priceConfidence: "VERIFIED" | "ESTIMATED";
  priceCheckedAt: string;
  priceSourceName: string;
  priceSourceUrl: string;
  purchaseUrl: string;
  sourceUrl: string;
  dataVerifiedAt: string;
  sizeValue: number;
  sizeUnit: "ML" | "GRAM" | "COUNT";
  form: ProductForm;
  keyIngredients: string[];
  fullIngredients: string | null;
  benefits: string[];
  claims: Claim[];
  minimumAge: number | null;
  availability: "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK" | "UNKNOWN";
  requiresProfessionalReview: boolean;
  professionalReviewNote: string | null;
  suitableHairTypes: HairType[];
  suitableScalpTypes: ScalpType[];
  supportedConcerns: Concern[];
  isColorSafe: boolean | null;
  hasStrongFragrance: boolean | null;
  applicationArea: ProductApplicationArea;
  shortDescription: string;
  description: string;
  usageInstructions: string;
  warnings: string;
  image: {
    url: string;
    altText: string;
    sourceName: string;
    sourcePageUrl: string;
    usageRightsNote: string;
  };
};

const OBSERVED_AT = "2026-07-30T00:00:00.000Z";
const ALL_HAIR: HairType[] = ["STRAIGHT", "WAVY", "CURLY"];
const ALL_SCALPS: ScalpType[] = ["DRY", "NORMAL", "OILY"];
const IMAGE_RIGHTS_NOTE =
  "تصویر از صفحه عمومی فروشنده پیوند داده شده است؛ حقوق تصویر متعلق به صاحب اثر است.";
const EXTERNAL_WARNING =
  "فقط برای مصرف خارجی است. از تماس با چشم و پوست تحریک‌شده خودداری کنید و در صورت بروز حساسیت مصرف را قطع کنید.";

function poostemanProduct(
  input: Omit<
    CatalogProductSeed,
    | "marketPriceMin"
    | "marketPriceMax"
    | "priceConfidence"
    | "priceCheckedAt"
    | "priceSourceName"
    | "priceSourceUrl"
    | "purchaseUrl"
    | "sourceUrl"
    | "dataVerifiedAt"
    | "availability"
    | "fullIngredients"
    | "warnings"
    | "image"
  > & {
    pageUrl: string;
    imageUrl: string;
    fullIngredients?: string | null;
    warnings?: string;
  },
): CatalogProductSeed {
  const {
    pageUrl,
    imageUrl,
    fullIngredients = null,
    warnings = EXTERNAL_WARNING,
    ...product
  } = input;

  return {
    ...product,
    marketPriceMin: product.price,
    marketPriceMax: product.price,
    priceConfidence: "VERIFIED",
    priceCheckedAt: OBSERVED_AT,
    priceSourceName: "فروشگاه پوست‌من",
    priceSourceUrl: pageUrl,
    purchaseUrl: pageUrl,
    sourceUrl: pageUrl,
    dataVerifiedAt: OBSERVED_AT,
    availability: "IN_STOCK",
    fullIngredients,
    warnings,
    image: {
      url: imageUrl,
      altText: `تصویر ${product.name}`,
      sourceName: "فروشگاه پوست‌من",
      sourcePageUrl: pageUrl,
      usageRightsNote: IMAGE_RIGHTS_NOTE,
    },
  };
}

function daroochehProduct(
  input: Omit<
    CatalogProductSeed,
    | "marketPriceMin"
    | "marketPriceMax"
    | "priceConfidence"
    | "priceCheckedAt"
    | "priceSourceName"
    | "priceSourceUrl"
    | "purchaseUrl"
    | "sourceUrl"
    | "dataVerifiedAt"
    | "availability"
    | "fullIngredients"
    | "warnings"
    | "image"
  > & {
    pageUrl: string;
    imageUrl: string;
    fullIngredients?: string | null;
    warnings?: string;
  },
): CatalogProductSeed {
  const {
    pageUrl,
    imageUrl,
    fullIngredients = null,
    warnings = EXTERNAL_WARNING,
    ...product
  } = input;

  return {
    ...product,
    marketPriceMin: product.price,
    marketPriceMax: product.price,
    priceConfidence: "VERIFIED",
    priceCheckedAt: OBSERVED_AT,
    priceSourceName: "فروشگاه داروچه",
    priceSourceUrl: pageUrl,
    purchaseUrl: pageUrl,
    sourceUrl: pageUrl,
    dataVerifiedAt: OBSERVED_AT,
    availability: "IN_STOCK",
    fullIngredients,
    warnings,
    image: {
      url: imageUrl,
      altText: `تصویر ${product.name}`,
      sourceName: "فروشگاه داروچه",
      sourcePageUrl: pageUrl,
      usageRightsNote: IMAGE_RIGHTS_NOTE,
    },
  };
}

export const catalogProducts: CatalogProductSeed[] = [
  poostemanProduct({
    slug: "cerita-lavender-shampoo",
    name: "شامپو لوندر سریتا",
    englishName: "Cerita Lavender Shampoo",
    aliases: ["شامپو اسطوخودوس سریتا", "شامپو روزانه سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 526_500,
    sizeValue: 350,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["روغن اسطوخودوس", "روغن درخت چای"],
    benefits: [
      "کمک به کنترل چربی پوست سر",
      "کمک به کاهش پوسته، خارش و التهاب",
      "مناسب شست‌وشوی روزانه انواع مو",
    ],
    claims: ["PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["NORMAL", "OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: false,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی روزانه با اسطوخودوس و درخت چای برای کنترل چربی، خارش و پوسته پوست سر",
    description:
      "این شامپو برای شست‌وشوی روزانه و کمک به تعادل چربی پوست سر معرفی شده است. رایحه آن در منبع محصول ملایم توصیف شده، اما فاقد اسانس نیست.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید، کف را ۲ تا ۳ دقیقه نگه دارید و سپس کاملاً آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-لوندر-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/07/شامپو-لوندر-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-matcha-shampoo",
    name: "شامپو ماچا سریتا",
    englishName: "Cerita Matcha Shampoo",
    aliases: ["شامپو مورینگا سریتا", "شامپو ضد کدری سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 526_500,
    sizeValue: 350,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["عصاره ماچا", "مورینگا", "فیلتر فرابنفش"],
    benefits: [
      "کمک به کاهش کدری و خشکی مو",
      "پشتیبانی آنتی‌اکسیدانی از ساقه",
      "کمک به کاهش شکنندگی موی رنگ‌شده",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپوی آنتی‌اکسیدان ماچا و مورینگا برای موی کدر، خشک، شکننده و رنگ‌شده",
    description:
      "فرمول ماچا سریتا برای موهای کدر یا در معرض رنگ و عوامل محیطی معرفی شده و دارای ترکیبات رطوبت‌رسان و فیلتر UV است.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید و پس از ۲ تا ۳ دقیقه آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-ماچا-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/06/شامپو-ماچا-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-seaweed-volume-shampoo",
    name: "شامپو جلبک دریایی سریتا",
    englishName: "Cerita Seaweed Volumizing Shampoo",
    aliases: ["شامپو حجم دهنده سریتا", "شامپو مو نازک سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 526_500,
    sizeValue: 350,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["عصاره فوکوس", "عصاره لامیناریا"],
    benefits: [
      "کمک به افزایش ظاهر حجم و ضخامت مو",
      "رطوبت‌رسانی به ساقه",
      "کمک به استحکام موی نازک",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپوی جلبک دریایی برای موهای نازک و کم‌حجم با هدف آبرسانی و استحکام",
    description:
      "عصاره‌های جلبک دریایی در این محصول برای کمک به آبرسانی و بهبود ظاهر موهای نازک و کم‌حجم به‌کار رفته‌اند.",
    usageInstructions:
      "روی مو و پوست سر مرطوب ماساژ دهید و سپس به‌طور کامل آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-جلبک-دریایی-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/06/شامپو-جلبک-دریایی-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-keratin-shampoo",
    name: "شامپو کراتین سریتا",
    englishName: "Cerita Keratin Shampoo",
    aliases: ["شامپو مو کراتینه سریتا", "شامپو بدون سولفات سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 550_000,
    sizeValue: 350,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["آرژینین", "پانتنول", "سدیم PCA"],
    benefits: [
      "کمک به کاهش خشکی و وز",
      "مناسب موهای کراتینه، بوتاکس‌شده و رنگ‌شده",
      "کمک به حفظ رطوبت ساقه",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "KERATIN_SAFE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپوی فاقد سولفات و پارابن برای موی کراتینه، رنگ‌شده و آسیب‌دیده",
    description:
      "این شامپو با ترکیبات رطوبت‌رسان برای مراقبت از موهای کراتینه، بوتاکس‌شده، رنگ‌شده یا آسیب‌دیده طراحی شده است.",
    usageInstructions:
      "روی مو و پوست سر خیس به‌آرامی ماساژ دهید و پس از ایجاد کف آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-کراتین-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/07/شامپو-کراتین-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-curly-hair-shampoo",
    name: "شامپو موهای فر سریتا",
    englishName: "Cerita Curly Hair Shampoo",
    aliases: ["شامپو موی حالت دار سریتا", "شامپو ضد وز مو فر"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 515_000,
    sizeValue: 350,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["روغن ماکادمیا", "شیر نارگیل", "عسل"],
    benefits: [
      "کمک به حفظ رطوبت موی فر",
      "کاهش وز و گره‌خوردگی",
      "کمک به حفظ حالت طبیعی فر",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ["WAVY", "CURLY"],
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپوی رطوبت‌رسان موی فر و حالت‌دار برای کاهش وز، خشکی و گره",
    description:
      "شیر نارگیل، ماکادمیا و عسل برای مراقبت از موهای فر خشک و مستعد وز در این محصول به‌کار رفته‌اند.",
    usageInstructions:
      "روی پوست سر و موی خیس با فشار کم ماساژ دهید و سپس آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-موهای-فر-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/06/شامپو-موهای-فر-سریتا.webp",
  }),
  poostemanProduct({
    slug: "sivand-oily-hair-shampoo",
    name: "شامپو موی چرب سیوند",
    englishName: "Sivand Oily Hair Shampoo",
    aliases: ["شامپو کنترل چربی سیوند", "شامپو خاک رس سیوند"],
    brandSlug: "sivand",
    categorySlug: "shampoo",
    price: 330_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [
      "سالیسیلیک اسید",
      "روغن درخت چای",
      "عصاره لیمو",
      "خاک رس",
      "جوانه گندم",
    ],
    benefits: [
      "کمک به کنترل سبوم پوست سر",
      "کمک به کاهش خارش و التهاب ناشی از چربی",
      "پاکسازی پوست سر چرب",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی کنترل چربی با سالیسیلیک اسید، درخت چای و خاک رس برای پوست سر چرب",
    description:
      "این محصول برای پاکسازی و کمک به تعادل چربی پوست سر چرب معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، چند دقیقه مکث کنید و سپس کاملاً آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-موی-چرب-سیوند/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/03/شامپو-موی-چرب-سیوند.webp",
  }),
  poostemanProduct({
    slug: "sivand-anti-dandruff-shampoo",
    name: "شامپو ضد شوره سیوند",
    englishName: "Sivand Anti-Dandruff Shampoo",
    aliases: ["شامپو کلیمبازول سیوند", "شامپو ضد پوسته سیوند"],
    brandSlug: "sivand",
    categorySlug: "shampoo",
    price: 290_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["سالیسیلیک اسید", "کلیمبازول", "پیروکتون اولامین"],
    benefits: [
      "کمک به کنترل پوسته و شوره",
      "کمک به کاهش خارش پوست سر",
      "کمک به تنظیم چربی و رطوبت پوست سر",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی ضد شوره با کلیمبازول، پیروکتون اولامین و سالیسیلیک اسید",
    description:
      "این شامپو برای شوره، پوسته و خارش پوست سر و کمک به تعادل چربی و رطوبت معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید و طبق دفعات درج‌شده روی بسته یا توصیه متخصص آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-ضد-شوره-سیوند/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/03/شامپو-ضد-شوره-سیوند.webp",
  }),
  poostemanProduct({
    slug: "deo-derag-seborrheic-dermatitis-shampoo",
    name: "شامپو درماتیت سبورئیک دئو دراگ",
    englishName: "Deo Derag Seborrheic Dermatitis Shampoo",
    aliases: ["شامپو سبورئیک دئودراگ", "شامپو ضد قارچ دئو دراگ"],
    brandSlug: "deo-derag",
    categorySlug: "shampoo",
    price: 585_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["کلیمبازول", "پیروکتون اولامین", "سالیسیلیک اسید"],
    benefits: [
      "فرمول تخصصی برای پوست سر شوره‌دار",
      "لایه‌برداری و کمک به کاهش خارش",
      "ادعای ضدقارچ ثبت‌شده توسط سازنده",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "درماتیت سبورئیک یک وضعیت پزشکی است؛ تشخیص و برنامه مصرف باید با نظر پزشک باشد.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی تخصصی برای درماتیت سبورئیک، شوره، خارش و التهاب پوست سر",
    description:
      "این ردیف برای کشف کاتالوگ نگه‌داری می‌شود، اما به‌دلیل کاربرد پزشکی وارد پیشنهاد خودکار نمی‌شود.",
    usageInstructions:
      "فقط طبق دستور روی بسته و برنامه‌ای که پزشک یا متخصص تعیین کرده است استفاده شود.",
    warnings:
      "برای درماتیت سبورئیک بدون تشخیص خودسرانه استفاده نشود. در صورت زخم، ترشح، درد شدید یا بدترشدن سریع به پزشک مراجعه کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-درماتیت-سبورئیک-دئو-دراگ/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/03/شامپو-درماتیت-سبورئیک-دئو-دراگ.webp",
  }),
  poostemanProduct({
    slug: "deo-derag-post-transplant-foam-shampoo",
    name: "شامپو فوم موی کاشته‌شده دئو دراگ",
    englishName: "Deo Derag Post-Transplant Foam Shampoo",
    aliases: ["فوم بعد کاشت مو دئو دراگ", "شامپو کاشت مو"],
    brandSlug: "deo-derag",
    categorySlug: "shampoo",
    price: 620_000,
    sizeValue: 150,
    sizeUnit: "ML",
    form: "FOAM",
    keyIngredients: [],
    benefits: [
      "پاکسازی ملایم پوست سر پس از کاشت",
      "کمک به کنترل چربی و التهاب",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "زمان شروع و روش شست‌وشوی ناحیه کاشت باید توسط پزشک یا کلینیک تعیین شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو فوم ملایم برای مراقبت از پوست سر پس از کاشت مو",
    description:
      "این محصول صرفاً در کاتالوگ قابل مشاهده است و به دلیل نیاز به برنامه مراقبتی پزشکی پیشنهاد خودکار نمی‌شود.",
    usageInstructions:
      "فقط از زمان و با روشی که پزشک یا کلینیک کاشت تعیین کرده است استفاده شود.",
    warnings:
      "پس از کاشت مو از مصرف خودسرانه هر شوینده‌ای خودداری کنید. در صورت درد، ترشح یا خون‌ریزی با پزشک تماس بگیرید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-فوم-کاشت-مو-دئو-دراگ/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/03/شامپو-فوم-کاشت-مو-دئو-دراگ.webp",
  }),
  poostemanProduct({
    slug: "fulica-dry-damaged-conditioner",
    name: "نرم‌کننده موهای خشک و آسیب‌دیده فولیکا",
    englishName: "Fulica Dry and Damaged Hair Conditioner",
    aliases: ["نرم کننده خشک فولیکا", "نرم کننده ترمیم کننده فولیکا"],
    brandSlug: "fulica",
    categorySlug: "conditioner",
    price: 290_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: [],
    benefits: [
      "رطوبت‌رسانی به ساقه خشک",
      "کمک به کاهش وز و گره",
      "کمک به ترمیم ظاهر موی رنگ‌شده و آسیب‌دیده",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "DAMAGE", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "نرم‌کننده آبکشی فاقد سولفات و پارابن برای موی خشک، رنگ‌شده و آسیب‌دیده",
    description:
      "برای رطوبت‌رسانی، کاهش گره و بهبود ظاهر ساقه خشک یا آسیب‌دیده طراحی شده است.",
    usageInstructions:
      "پس از شامپو روی ساقه و انتهای مو بزنید، ۲ تا ۳ دقیقه مکث کنید و کاملاً آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/نرم-کننده-موهای-خشک-و-آسیب-دیده-فولیکا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/06/نرم-کننده-موهای-خشک-و-آسیب-دیده-فولیکا.webp",
  }),
  poostemanProduct({
    slug: "fulica-frizzy-brittle-conditioner",
    name: "نرم‌کننده موهای وزدار و شکننده فولیکا",
    englishName: "Fulica Frizzy and Brittle Hair Conditioner",
    aliases: ["نرم کننده ضد وز فولیکا", "نرم کننده مو شکننده فولیکا"],
    brandSlug: "fulica",
    categorySlug: "conditioner",
    price: 220_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["پانتنول (ویتامین B5)"],
    benefits: [
      "کمک به کاهش وز و الکتریسیته ساکن",
      "افزایش رطوبت و نرمی ساقه",
      "کمک به ظاهر ضخیم‌تر موی نازک و ضعیف",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DAMAGE", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "نرم‌کننده اقتصادی برای کاهش وز، شکنندگی و الکتریسیته ساکن ساقه",
    description:
      "این نرم‌کننده با پانتنول برای موی نازک، ضعیف، شکننده و مستعد وز معرفی شده است.",
    usageInstructions:
      "بعد از شامپو فقط روی ساقه و انتهای مو پخش کنید و پس از چند دقیقه آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/نرم-کننده-مو-مخصوص-موهای-شکننده-و-وزدار/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/06/نرم-کننده-مو-مخصوص-موهای-شکننده-و-وزدار.webp",
  }),
  poostemanProduct({
    slug: "fulica-color-treated-conditioner",
    name: "نرم‌کننده موهای رنگ‌شده فولیکا",
    englishName: "Fulica Color-Treated Hair Conditioner",
    aliases: ["نرم کننده تثبیت رنگ فولیکا", "نرم کننده انار فولیکا"],
    brandSlug: "fulica",
    categorySlug: "conditioner",
    price: 290_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["عصاره انار", "ویتامین‌ها"],
    benefits: [
      "کمک به حفظ رنگ مو",
      "رطوبت‌رسانی و کاهش وز",
      "کمک به کاهش موخوره و گره",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "FRIZZ", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "نرم‌کننده عصاره انار برای حفظ رنگ، رطوبت و کاهش وز موی رنگ‌شده",
    description:
      "این محصول برای مراقبت از ساقه رنگ‌شده و کمک به حفظ ظاهر رنگ و کاهش خشکی طراحی شده است.",
    usageInstructions:
      "پس از شست‌وشو روی ساقه و انتهای مو قرار دهید و بعد از ۲ تا ۳ دقیقه آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/نرم-کننده-مو-فولیکا-مخصوص-موهای-رنگ-شده/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/06/نرم-کننده-مو-فولیکا-مخصوص-موهای-رنگ-شده.webp",
  }),
  poostemanProduct({
    slug: "cinere-colored-deep-conditioner",
    name: "نرم‌کننده عمیق موی رنگ‌شده سینره",
    englishName: "Cinere Deep Conditioner for Colored Hair",
    aliases: ["نرم کننده رنگ شده سینره", "نرم کننده انار سینره"],
    brandSlug: "cinere",
    categorySlug: "conditioner",
    price: 450_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["عصاره انار", "آمینواسیدها", "PCA"],
    benefits: [
      "کمک به تثبیت ظاهر رنگ",
      "کاهش الکتریسیته ساکن",
      "محافظت از ساقه در برابر حرارت",
    ],
    claims: ["HEAT_PROTECTION"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "FRIZZ", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "نرم‌کننده عمیق عصاره انار برای موی رنگ‌شده با ادعای محافظت حرارتی",
    description:
      "این نرم‌کننده برای حفظ رطوبت و ظاهر رنگ و کاهش الکتریسیته ساکن ساقه معرفی شده است.",
    usageInstructions:
      "پس از شامپو روی ساقه مرطوب پخش کنید، چند دقیقه مکث کنید و سپس آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/نرم-کننده-موی-رنگ-شده-سینره-حجم-250ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/05/Untitled-1-min-1.jpg",
  }),
  poostemanProduct({
    slug: "cerita-curly-hair-mask",
    name: "ماسک موهای فر سریتا",
    englishName: "Cerita Curly Hair Mask",
    aliases: ["ماسک موی فر سریتا", "ماسک ضد وز سریتا"],
    brandSlug: "cerita",
    categorySlug: "hair-mask",
    price: 642_600,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["روغن ماکادمیا", "کراتین هیدرولیزه", "پانتنول"],
    benefits: [
      "رطوبت‌رسانی موی فر و خشک",
      "کمک به کاهش وز و گره",
      "کمک به ترمیم ظاهر ساقه",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ["WAVY", "CURLY"],
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "ماسک ماکادمیا و کراتین هیدرولیزه برای موی فر خشک، وز و گره‌خور",
    description:
      "این ماسک برای رطوبت‌رسانی، افزایش نرمی و کمک به حالت‌پذیری موی فر معرفی شده است.",
    usageInstructions:
      "پس از شامپو روی ساقه مرطوب بزنید، ۵ تا ۱۰ دقیقه مکث کنید و آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/ماسک-مو-فر-سریتا-حجم-200ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2022/06/ماسک-مو-فر-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-keratin-hair-mask",
    name: "ماسک موهای کراتینه سریتا",
    englishName: "Cerita Keratin Hair Mask",
    aliases: ["ماسک کراتینه سریتا", "ماسک بدون سولفات سریتا"],
    brandSlug: "cerita",
    categorySlug: "hair-mask",
    price: 655_200,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: [
      "کراتین هیدرولیزه",
      "پانتنول",
      "آرژینین",
      "آلوئه‌ورا",
      "روغن آووکادو",
    ],
    benefits: [
      "کمک به کاهش شکستگی و خشکی",
      "محافظت از ساقه در برابر حرارت و UV",
      "مناسب موی کراتینه و آسیب‌دیده",
    ],
    claims: [
      "SULFATE_FREE",
      "PARABEN_FREE",
      "KERATIN_SAFE",
      "HEAT_PROTECTION",
    ],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "ماسک فاقد سولفات و پارابن برای موی کراتینه و آسیب‌دیده با محافظت حرارتی",
    description:
      "ترکیبات پروتئینی، رطوبت‌رسان و روغنی این ماسک برای مراقبت از ساقه کراتینه یا آسیب‌دیده معرفی شده‌اند.",
    usageInstructions:
      "روی ساقه تمیز و مرطوب پخش کنید، ۵ تا ۱۰ دقیقه مکث کنید و کاملاً آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/ماسک-مو-کراتینه-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2025/05/ماسک-مو-کراتینه-سریتا-1.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-vitamin-dry-normal-mask",
    name: "ماسک ویتامینه موهای خشک و نرمال ویتاپلکس",
    englishName: "Vitaplex Vitamin Hair Mask for Dry and Normal Hair",
    aliases: ["ماسک ویتامینه ویتاپلکس", "ماسک بیوتین ویتاپلکس"],
    brandSlug: "vitaplex",
    categorySlug: "hair-mask",
    price: 718_200,
    sizeValue: 500,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["بیوتین", "پانتنول"],
    benefits: [
      "رطوبت‌رسانی به ساقه خشک",
      "کمک به کاهش شکستگی و موخوره",
      "مناسب موی رنگ‌شده یا آسیب‌دیده از حرارت",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "DAMAGE", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "ماسک ۵۰۰ میلی‌لیتری بیوتین و B5 برای موی خشک، نرمال و آسیب‌دیده",
    description:
      "ماسک ویتامینه ویتاپلکس برای آبرسانی و بهبود ظاهر ساقه دچار خشکی، موخوره یا آسیب حرارتی معرفی شده است.",
    usageInstructions:
      "پس از شامپو روی ساقه و انتهای مو قرار دهید، ۵ تا ۱۰ دقیقه مکث کنید و آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/ماسک-مو-ویتامینه-موهای-خشک-نرمال/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2025/03/ماسک-مو-ویتامینه.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-colored-hair-mask",
    name: "ماسک موهای رنگ‌شده ویتاپلکس",
    englishName: "Vitaplex Colored Hair Mask",
    aliases: ["ماسک تثبیت رنگ ویتاپلکس", "ماسک نارگیل ویتاپلکس"],
    brandSlug: "vitaplex",
    categorySlug: "hair-mask",
    price: 629_800,
    sizeValue: 500,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["روغن نارگیل", "آمینواسیدها"],
    benefits: [
      "کمک به حفظ رنگ مو",
      "کاهش خشکی و شکنندگی",
      "کمک به بهبود کدری ساقه",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DRYNESS", "DAMAGE", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "ماسک روغن نارگیل و آمینواسید برای حفظ رنگ و کاهش خشکی و شکنندگی",
    description:
      "این ماسک حجیم برای مراقبت از ساقه رنگ‌شده و کمک به نرمی، درخشش و کاهش آسیب معرفی شده است.",
    usageInstructions:
      "روی ساقه تمیز و مرطوب پخش کنید، چند دقیقه مکث کنید و سپس آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/ماسک-موهای-رنگ-شده-ویتاپلکس/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2024/12/ماسک-مو-رنگ-شده.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-keratin-treated-hair-mask",
    name: "ماسک موهای کراتین‌شده ویتاپلکس",
    englishName: "Vitaplex Keratin-Treated Hair Mask",
    aliases: ["ماسک کراتین ویتاپلکس", "ماسک بدون سولفات کراتینه"],
    brandSlug: "vitaplex",
    categorySlug: "hair-mask",
    price: 657_300,
    sizeValue: 500,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["کراتین", "ترکیبات رطوبت‌رسان"],
    benefits: [
      "کمک به تغذیه ظاهر کوتیکول",
      "کمک به افزایش ماندگاری مراقبت کراتین",
      "کاهش خشکی و آسیب ساقه",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "KERATIN_SAFE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "ماسک فاقد سولفات و پارابن برای موی کراتین‌شده، خشک و آسیب‌دیده",
    description:
      "این ماسک برای کمک به حفظ نتیجه کراتین و کاهش خشکی و آسیب ساقه طراحی شده است.",
    usageInstructions:
      "پس از شامپو روی ساقه مرطوب استفاده کنید و بعد از ۵ تا ۱۰ دقیقه آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/ماسک-موهای-کراتین-شده-ویتاپلکس/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2024/12/ماسک-مو-کراتین.webp",
  }),
  poostemanProduct({
    slug: "cerita-keratin-hair-serum",
    name: "سرم موی کراتینه سریتا",
    englishName: "Cerita Keratin Hair Serum",
    aliases: ["سرم کراتین سریتا", "سرم موخوره سریتا"],
    brandSlug: "cerita",
    categorySlug: "hair-serum",
    price: 774_000,
    sizeValue: 100,
    sizeUnit: "ML",
    form: "SERUM",
    keyIngredients: ["کراتین", "ویتامین E", "پروتئین هیدرولیزه", "سیلیکون"],
    benefits: [
      "کمک به کاهش وز و موخوره",
      "حفظ رطوبت و نرمی ساقه",
      "مناسب موی رنگ‌شده، مش‌شده و آسیب‌دیده",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DAMAGE", "DRYNESS"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "سرم بدون آبکشی کراتین و ویتامین E برای وز، موخوره و آسیب ساقه",
    description:
      "این سرم سیلیکونی برای استفاده روی ساقه و کمک به نرمی، درخشش و کاهش ظاهر وز و موخوره معرفی شده است.",
    usageInstructions:
      "یک تا دو پمپ را بین دست‌ها پخش کنید و روی ساقه نم‌دار یا خشک بزنید؛ روی پوست سر استفاده نشود.",
    pageUrl:
      "https://poosteman.com/product/سرم-مو-کراتینه-سریتا-حجم-120-میلی-لیتر/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/07/سرم-مو-کراتینه-سریتا-1.webp",
  }),
  poostemanProduct({
    slug: "cerita-anti-frizz-hair-serum",
    name: "سرم ضد وز مو سریتا",
    englishName: "Cerita Anti-Frizz Hair Serum",
    aliases: ["اسپری ضد وز سریتا", "سرم آبرسان سریتا"],
    brandSlug: "cerita",
    categorySlug: "hair-serum",
    price: 456_300,
    sizeValue: 230,
    sizeUnit: "ML",
    form: "SPRAY",
    keyIngredients: ["عصاره سویا", "آلوئه‌ورا"],
    benefits: [
      "کمک به کاهش وز و خشکی",
      "آبرسانی و افزایش نرمی ساقه",
      "کمک به حالت‌پذیری و کاهش گره",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "سرم اسپری بدون آبکشی سویا و آلوئه‌ورا برای کاهش وز و خشکی",
    description:
      "سرم ضد وز سریتا برای رطوبت‌رسانی، افزایش نرمی و حالت‌پذیری موی خشک و وز معرفی شده است.",
    usageInstructions:
      "روی ساقه مرطوب یا خشک اسپری کنید و مو را به حالت دلخواه درآورید؛ نیاز به آبکشی ندارد.",
    pageUrl:
      "https://poosteman.com/product/سرم-ضد-وز-مو-سریتا-حجم-230ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2021/04/سرم-ضد-وز-مو-سریتا.webp",
  }),
  poostemanProduct({
    slug: "neuderm-nutrisol-keratin-serum",
    name: "سرم کراتین نوتریسول نئودرم",
    englishName: "Neuderm Nutrisol Keratin Hair Serum",
    aliases: ["سرم کراتین نئودرم", "سرم محافظ حرارت نئودرم"],
    brandSlug: "neuderm",
    categorySlug: "hair-serum",
    price: 650_000,
    sizeValue: 100,
    sizeUnit: "ML",
    form: "SERUM",
    keyIngredients: ["کراتین", "روغن آرگان", "روغن مورینگا"],
    benefits: [
      "کمک به ترمیم ظاهر خلل ساقه",
      "کاهش خشکی و وز",
      "محافظت از ساقه در برابر حرارت",
    ],
    claims: ["LEAVE_IN", "HEAT_PROTECTION"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "سرم کراتین، آرگان و مورینگا برای موی خشک، وز و آسیب‌دیده با محافظت حرارتی",
    description:
      "نوتریسول نئودرم برای پوشاندن و نرم‌کردن ساقه آسیب‌دیده و محافظت پیش از حرارت معرفی شده است.",
    usageInstructions:
      "مقدار کمی روی ساقه نم‌دار پخش کنید؛ پیش از سشوار یا اتو اجازه دهید یکنواخت پخش شود.",
    pageUrl:
      "https://poosteman.com/product/سرم-مو-کراتین-نوتریسول-نئودرم-حجم-100ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2022/10/سرم-کراتین-نوتریسول-نئودرم-1.webp",
  }),
  poostemanProduct({
    slug: "cerita-curly-leave-in-cream",
    name: "کرم موی فر بدون آبکشی سریتا",
    englishName: "Cerita Curly Hair Leave-In Cream",
    aliases: ["کرم مو فر سریتا", "کرم تعریف فر سریتا"],
    brandSlug: "cerita",
    categorySlug: "leave-in",
    price: 642_600,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "CREAM",
    keyIngredients: ["روغن آرگان", "روغن ماکادمیا", "پروتئین ابریشم"],
    benefits: [
      "کمک به تعریف و نظم فر",
      "رطوبت‌رسانی و کاهش وز",
      "کمک به شانه‌پذیری و کاهش گره",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ["WAVY", "CURLY"],
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "کرم بدون آبکشی آرگان، ماکادمیا و پروتئین ابریشم برای تعریف فر و کاهش وز",
    description:
      "این کرم برای موی فر خشک و مستعد گره طراحی شده و پس از حمام روی ساقه باقی می‌ماند.",
    usageInstructions:
      "مقدار مناسب را روی موی نم‌دار از میانه تا انتها پخش و فرها را با دست شکل دهید؛ آبکشی نکنید.",
    pageUrl:
      "https://poosteman.com/product/کرم-مو-فر-سریتا-حجم-200ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2022/06/کرم-مو-فر-سریتا.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-bleached-leave-in-spray",
    name: "اسپری بدون آبکشی موی دکلره‌شده ویتاپلکس",
    englishName: "Vitaplex Bleached Hair Leave-In Spray",
    aliases: ["اسپری مو دکلره ویتاپلکس", "اسپری نرم کننده ویتاپلکس"],
    brandSlug: "vitaplex",
    categorySlug: "leave-in",
    price: 456_000,
    sizeValue: 300,
    sizeUnit: "ML",
    form: "SPRAY",
    keyIngredients: ["روغن نارگیل", "آمینواسیدها"],
    benefits: [
      "کمک به شانه‌پذیری موی دکلره",
      "کاهش خشکی و شکنندگی",
      "مناسب ساقه رنگ‌شده",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "اسپری روغن نارگیل و آمینواسید برای ساقه دکلره، رنگ‌شده، خشک و شکننده",
    description:
      "این اسپری بدون آبکشی برای کمک به بازشدن گره و کاهش خشکی ساقه دکلره یا رنگ‌شده معرفی شده است.",
    usageInstructions:
      "روی ساقه تمیز و نم‌دار از فاصله مناسب اسپری کنید، شانه بزنید و آبکشی نکنید.",
    pageUrl:
      "https://poosteman.com/product/اسپری-نرم-کننده-موهای-دکلره-شده-ویتاپل/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2024/12/اسپری-نرم-کننده-موهای-دکلره-شده-ویتاپلکس.webp",
  }),
  poostemanProduct({
    slug: "cerita-minuta-anti-hair-loss-tonic",
    name: "تونیک ضد ریزش مینوتا سریتا",
    englishName: "Cerita Minuta Anti-Hair Loss Tonic",
    aliases: ["تونیک مینوتا", "تونیک تقویت مو سریتا"],
    brandSlug: "cerita",
    categorySlug: "scalp-tonic",
    price: 1_348_000,
    sizeValue: 50,
    sizeUnit: "ML",
    form: "LOTION",
    keyIngredients: ["پپتیدها", "پلی‌فنول‌ها", "عصاره‌های گیاهی"],
    benefits: [
      "ادعای کمک به تنظیم چرخه رشد مو",
      "ادعای کمک به خون‌رسانی پوست سر",
      "فرمول بدون آبکشی",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "علت ریزش، به‌ویژه ریزش ناگهانی، تکه‌ای، هورمونی یا دوران بارداری باید ابتدا بررسی شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["HAIR_LOSS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "تونیک تخصصی پوست سر با پپتید، پلی‌فنول و عصاره‌های گیاهی برای ادعای ضد ریزش",
    description:
      "این محصول به دلیل ادعاهای مرتبط با چرخه رشد و علل هورمونی ریزش، صرفاً برای مشاهده در کاتالوگ است و خودکار پیشنهاد نمی‌شود.",
    usageInstructions:
      "فقط پس از روشن‌شدن علت ریزش و طبق دستور متخصص روی پوست سر استفاده شود.",
    warnings:
      "در ریزش ناگهانی، تکه‌ای، پس از زایمان، بارداری یا شیردهی پیش از مصرف با پزشک مشورت کنید.",
    pageUrl:
      "https://poosteman.com/product/تونیک-ضد-ریزش-مینوتا-سریتا-حجم-50ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/12/تونیک-ضد-ریزش-مینوتا-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-t2-anti-hair-loss-tonic",
    name: "تونیک ضد ریزش T2 سریتا",
    englishName: "Cerita T2 Anti-Hair Loss Tonic",
    aliases: ["تونیک تی دو سریتا", "تونیک ساوپالمتو سریتا"],
    brandSlug: "cerita",
    categorySlug: "scalp-tonic",
    price: 484_500,
    sizeValue: 50,
    sizeUnit: "ML",
    form: "LOTION",
    keyIngredients: ["ساوپالمتو", "نعناع فلفلی", "رزماری"],
    benefits: [
      "ادعای کمک به ریزش با زمینه هورمونی",
      "کمک به تقویت ظاهر ریشه",
      "محصول بدون آبکشی پوست سر",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "ریزش با زمینه هورمونی نیازمند تشخیص است و این تونیک بدون ارزیابی حرفه‌ای پیشنهاد نمی‌شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["HAIR_LOSS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "تونیک ساوپالمتو، رزماری و نعناع برای ادعای ریزش با زمینه هورمونی",
    description:
      "این ردیف برای مقایسه و کشف کاتالوگ ثبت شده است، اما به‌دلیل ادعای هورمونی وارد پیشنهاد خودکار نمی‌شود.",
    usageInstructions:
      "تنها پس از بررسی علت ریزش، مقدار توصیه‌شده را روی پوست سر تمیز استفاده کنید و آبکشی نکنید.",
    warnings:
      "در بارداری، شیردهی، ریزش ناگهانی یا مصرف داروهای هورمونی پیش از مصرف نظر پزشک لازم است.",
    pageUrl:
      "https://poosteman.com/product/تونیک-ضد-ریزش-مو-سریتا-مدل-t2/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/11/تونیک-ضد-ریزش-مو-سریتا-مدل-t2.webp",
  }),
  poostemanProduct({
    slug: "cerita-t1-anti-dandruff-tonic",
    name: "تونیک ضد شوره T1 سریتا",
    englishName: "Cerita T1 Anti-Dandruff Tonic",
    aliases: ["تونیک تی یک سریتا", "تونیک کلیمبازول سریتا"],
    brandSlug: "cerita",
    categorySlug: "scalp-tonic",
    price: 428_400,
    sizeValue: 50,
    sizeUnit: "ML",
    form: "LOTION",
    keyIngredients: [
      "کلیمبازول",
      "سالیسیلیک اسید",
      "رزماری",
      "شنبلیله",
      "ویتامین B5",
      "ویتامین B6",
    ],
    benefits: [
      "کمک به کنترل شوره مقاوم",
      "کمک به کاهش چربی و خارش",
      "محصول بدون آبکشی پوست سر",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "برای شوره مقاوم یا همراه با التهاب شدید ابتدا باید علت پزشکی بررسی شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "تونیک کلیمبازول و سالیسیلیک اسید برای شوره مقاوم، چربی و خارش پوست سر",
    description:
      "تونیک T1 برای شوره مقاوم معرفی شده و به همین دلیل بدون بررسی حرفه‌ای وارد توصیه خودکار نمی‌شود.",
    usageInstructions:
      "طبق برنامه متخصص روی پوست سر تمیز و خشک یا نم‌دار استفاده کنید و آبکشی نکنید.",
    warnings:
      "در صورت زخم، قرمزی شدید، درد، ترشح یا شوره مقاوم از خوددرمانی پرهیز کنید.",
    pageUrl:
      "https://poosteman.com/product/تتونیک-ضد-شوره-سریتا-مدل-t1-حجم-60ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/11/تتونیک-ضد-شوره-سریتا-مدل-t1.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-anti-dandruff-oil-control-tonic",
    name: "تونیک ضد شوره و کنترل چربی ویتاپلکس",
    englishName: "Vitaplex Anti-Dandruff and Oil Control Scalp Tonic",
    aliases: ["تونیک چربی کف سر ویتاپلکس", "تونیک شوره ویتاپلکس"],
    brandSlug: "vitaplex",
    categorySlug: "scalp-tonic",
    price: 738_000,
    sizeValue: 100,
    sizeUnit: "ML",
    form: "LOTION",
    keyIngredients: ["Asebiol", "Dermosoft"],
    benefits: [
      "کمک به کنترل سبوم پوست سر",
      "کمک به تعادل میکروبیوم و کاهش خارش",
      "مناسب پوست سر چرب و شوره‌دار",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "تونیک فاقد سولفات و پارابن برای کنترل چربی، شوره و خارش پوست سر",
    description:
      "این تونیک سبک برای مراقبت از پوست سر چرب و شوره‌دار و کمک به تعادل سبوم و میکروبیوم معرفی شده است.",
    usageInstructions:
      "روی پوست سر تمیز بخش‌بندی و اسپری کنید، آرام ماساژ دهید و آبکشی نکنید.",
    pageUrl:
      "https://poosteman.com/product/تونیک-ضد-شوره-و-کنترل-چربی-کف-سر-ویتاپلکس/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/06/تونیک-ضد-شوره-و-کنترل-چربی-کف-سر-ویتاپلکس.webp",
  }),
  poostemanProduct({
    slug: "cyspera-anti-hair-loss-tonic",
    name: "تونیک ضد ریزش مو سیسپرسا",
    englishName: "Cyspera Anti-Hair Loss Tonic",
    aliases: ["تونیک سیسپرسا", "تونیک کافئین سیسپرسا"],
    brandSlug: "cyspera",
    categorySlug: "scalp-tonic",
    price: 699_000,
    sizeValue: 115,
    sizeUnit: "ML",
    form: "LOTION",
    keyIngredients: ["کافئین", "نیاسینامید", "عصاره‌های گیاهی"],
    benefits: [
      "ادعای کمک به مراقبت از موی کم‌پشت",
      "فرمول سبک و بدون چربی",
      "کمک به آرامش پوست سر خارش‌دار",
    ],
    claims: ["LEAVE_IN"],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "علت کم‌پشتی و التهاب یا خارش مداوم باید پیش از انتخاب تونیک بررسی شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["HAIR_LOSS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "تونیک کافئین و نیاسینامید برای موی کم‌پشت و پوست سر مستعد خارش",
    description:
      "به دلیل همراهی ادعای ضدریزش با پوست سر ملتهب یا خارش‌دار، این محصول به‌صورت خودکار پیشنهاد نمی‌شود.",
    usageInstructions:
      "پس از بررسی علت ریزش یا التهاب، طبق دستور محصول روی پوست سر تمیز استفاده و ماساژ داده شود.",
    warnings:
      "ریزش ناگهانی یا تکه‌ای، زخم، درد، ترشح و خارش مداوم نیازمند بررسی پزشک است.",
    pageUrl:
      "https://poosteman.com/product/تونیک-ضد-ریزش-مو-سیسپرسا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2025/10/تونیک-ضد-ریزش-مو-سیسپرسا.webp",
  }),
  poostemanProduct({
    slug: "cerita-oily-anti-hair-loss-shampoo",
    name: "شامپو ضد ریزش موی چرب سریتا",
    englishName: "Cerita Anti-Hair Loss Shampoo for Oily Hair",
    aliases: ["شامپو ضدریزش چرب سریتا", "شامپو کنترل سبوم سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 289_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [],
    benefits: [
      "کمک به کنترل سبوم و پاکسازی پوست سر",
      "کمک به کاهش خارش و التهاب",
      "مراقبت حمایتی از موی مستعد ریزش و شوره",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["HAIR_LOSS", "DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی روزانه کنترل سبوم برای پوست سر چرب و مراقبت حمایتی از ریزش",
    description:
      "این محصول یک شوینده آرایشی‌بهداشتی حمایتی است و درمان علت ریزش محسوب نمی‌شود. الگوهای ناگهانی یا تکه‌ای باید توسط پزشک بررسی شوند.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، ۲ تا ۳ دقیقه مکث کنید و سپس آبکشی کنید.",
    warnings:
      "در ریزش ناگهانی، تکه‌ای، شدید یا همراه با درد و زخم، پیش از انتخاب محصول به پزشک مراجعه کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-ریزش-موهای-چرب-سریتا-حجم-200ml/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2021/12/شامپو-ضد-ریزش-موهای-چرب-سریتا.webp",
  }),
  poostemanProduct({
    slug: "cerita-minuta-dry-anti-hair-loss-shampoo",
    name: "شامپو ضد ریزش مینوتا موی خشک سریتا",
    englishName: "Cerita Minuta Anti-Hair Loss Shampoo for Dry Hair",
    aliases: ["شامپو مینوتا خشک سریتا", "شامپو پپتید سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 461_700,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["پپتیدهای مخمر", "ترکیبات آبرسان"],
    benefits: [
      "رطوبت‌رسانی به پوست سر و موی خشک",
      "ادعای کمک به ظاهر ضخیم‌تر مو",
      "ادعای کمک به چرخه رشد و گردش خون پوست سر",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "ادعای تنظیم چرخه رشد نیازمند شناخت علت ریزش است؛ این محصول خودکار پیشنهاد نمی‌شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["HAIR_LOSS", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی آبرسان پپتیدی برای موی خشک و نازک با ادعای حمایت از چرخه رشد",
    description:
      "به دلیل ادعای مستقیم درباره چرخه رشد مو، این ردیف در کاتالوگ قابل مشاهده است اما وارد پیشنهاد خودکار نمی‌شود.",
    usageInstructions:
      "پس از بررسی علت ریزش، طبق دستور روی بسته روی پوست سر خیس استفاده و آبکشی شود.",
    warnings:
      "ریزش ناگهانی، تکه‌ای، پس از زایمان یا همراه با علائم پوست سر نیازمند ارزیابی پزشکی است.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-ریزش-مینوتا-سریتا-مخصوص-موهای/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/10/شامپو-ضد-ریزش-مینوتا-سریتا-مخصوص-موهای-خشک.webp",
  }),
  poostemanProduct({
    slug: "svi-hairloss-stop-g-shampoo",
    name: "شامپو ضد ریزش موی چرب Hairloss Stop-G اس‌وی‌آی",
    englishName: "SVI Hairloss Stop-G Shampoo",
    aliases: ["شامپو ضدریزش چرب اس وی آی", "شامپو کافئین ساوپالمتو"],
    brandSlug: "svi",
    categorySlug: "shampoo",
    price: 389_700,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [
      "سالیسیلیک اسید",
      "کافئین",
      "ساوپالمتو",
      "گلیسیرین",
      "بوتیلن گلیکول",
    ],
    benefits: [
      "کمک به کنترل سبوم و سلول‌های مرده",
      "رطوبت‌رسانی هم‌زمان به پوست سر",
      "مراقبت حمایتی از موی مستعد ریزش",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["HAIR_LOSS", "DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو کافئین، ساوپالمتو و سالیسیلیک اسید برای پوست سر چرب و موی مستعد ریزش",
    description:
      "فرمول با pH ثبت‌شده ۵٫۸ برای پاکسازی پوست سر چرب و مراقبت حمایتی از ریزش معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید و بعد از چند دقیقه کاملاً آبکشی کنید.",
    warnings:
      "این شامپو درمان ریزش نیست. در الگوی ناگهانی، تکه‌ای یا شدید علت باید توسط پزشک بررسی شود.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-ریزش-موی-چرب-اس-وی-آی/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/01/شامپو-ضد-ریزش-موی-چرب-اس-وی-آی.webp",
  }),
  poostemanProduct({
    slug: "svi-hairloss-stop-d-shampoo",
    name: "شامپو ضد ریزش موی خشک Hairloss Stop-D اس‌وی‌آی",
    englishName: "SVI Hairloss Stop-D Shampoo",
    aliases: ["شامپو ضدریزش خشک اس وی آی", "شامپو کافئین بیوتین"],
    brandSlug: "svi",
    categorySlug: "shampoo",
    price: 256_900,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["کافئین", "بیوتین", "عصاره سابال"],
    benefits: [
      "رطوبت‌رسانی به پوست سر خشک",
      "کمک به کاهش خارش و التهاب",
      "مراقبت حمایتی از فولیکول و موی مستعد ریزش",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["HAIR_LOSS", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو اقتصادی کافئین، بیوتین و سابال برای موی خشک و مستعد ریزش",
    description:
      "این شوینده روزانه برای رطوبت‌رسانی پوست سر خشک و مراقبت حمایتی از ریشه معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید و بعد از چند دقیقه کاملاً آبکشی کنید.",
    warnings:
      "در ریزش ناگهانی، تکه‌ای، شدید یا پس از زایمان، ابتدا علت ریزش را بررسی کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-ریزش-موی-خشک-اس-وی-آی/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/01/شامپو-ضد-ریزش-موی-خشک-اس-وی-آی.webp",
  }),
  poostemanProduct({
    slug: "fulica-dry-scalp-anti-dandruff-shampoo",
    name: "شامپو ضد شوره پوست سر خشک فولیکا",
    englishName: "Fulica Anti-Dandruff Shampoo for Dry Scalp",
    aliases: ["شامپو ضدشوره خشک فولیکا", "شامپو کلیمبازول فولیکا"],
    brandSlug: "fulica",
    categorySlug: "shampoo",
    price: 315_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["پیروکتون اولامین", "کلیمبازول"],
    benefits: [
      "کمک به کنترل شوره و عوامل قارچی",
      "رطوبت‌رسانی و کاهش خشکی پوست سر",
      "کمک به کاهش خارش و پوسته",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DANDRUFF", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی پیروکتون اولامین و کلیمبازول برای شوره همراه با خشکی و خارش",
    description:
      "این محصول برای کنترل شوره در پوست سر خشک و کمک به حفظ رطوبت معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، چند دقیقه مکث کنید و سپس کاملاً آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-شوره-مخصوص-پوست-سر-خشک-فولیکا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2020/01/شامپو-ضد-شوره-مخصوص-پوست-سر-خشک-فولیکا.webp",
  }),
  poostemanProduct({
    slug: "cerita-oily-anti-dandruff-shampoo",
    name: "شامپو ضد شوره موی چرب سریتا",
    englishName: "Cerita Anti-Dandruff Shampoo for Oily Hair",
    aliases: ["شامپو ضدشوره چرب سریتا", "شامپو درخت بید سریتا"],
    brandSlug: "cerita",
    categorySlug: "shampoo",
    price: 392_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["کلیمبازول", "عصاره درخت بید"],
    benefits: [
      "کمک به کنترل چربی پوست سر",
      "کمک به کاهش عوامل قارچی و باکتریایی",
      "کاهش خارش همراه با رطوبت‌رسانی",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی کلیمبازول و درخت بید برای شوره و چربی پوست سر",
    description:
      "شامپوی ضدشوره سریتا برای مصرف روزانه پوست سر چرب و کمک به کاهش خارش معرفی شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، ۲ تا ۳ دقیقه مکث کنید و آبکشی کنید.",
    pageUrl: "https://poosteman.com/product/شامپو-ضد-شوره-چرب-سریتا/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2021/04/شامپو-ضد-شوره-چرب-سریتا-1.webp",
  }),
  poostemanProduct({
    slug: "svi-dandruff-stop-d-shampoo",
    name: "شامپو ضد شوره موی خشک Dandruff Stop-D اس‌وی‌آی",
    englishName: "SVI Dandruff Stop-D Shampoo",
    aliases: ["شامپو ضدشوره خشک اس وی آی", "شامپو زینک پیریتیون"],
    brandSlug: "svi",
    categorySlug: "shampoo",
    price: 299_000,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["زینک پیریتیون", "رزماری"],
    benefits: [
      "کمک به کنترل عوامل قارچی و باکتریایی شوره",
      "کمک به کاهش خارش و قرمزی",
      "حفظ رطوبت پوست سر خشک",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DANDRUFF", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی زینک پیریتیون و رزماری با pH ۵٫۸ برای شوره پوست سر خشک",
    description:
      "این شامپو برای کمک به کنترل شوره در کنار حفظ رطوبت پوست سر خشک معرفی شده است.",
    usageInstructions:
      "روی پوست سر مرطوب ماساژ دهید، چند دقیقه مکث کنید و آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-شوره-موی-خشک-اس-وی-آی/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/01/شامپو-ضد-شوره-موی-خشک-اس-وی-آی.webp",
  }),
  poostemanProduct({
    slug: "candid-resistant-oily-dandruff-shampoo",
    name: "شامپو ضد شوره چرب و مقاوم کاندید",
    englishName: "Candid Resistant Oily Dandruff Shampoo",
    aliases: ["شامپو ضدشوره کاندید", "شامپو پیروکتون اولامین کاندید"],
    brandSlug: "candid",
    categorySlug: "shampoo",
    price: 503_800,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["پیروکتون اولامین", "ترکیبات کراتولیتیک"],
    benefits: [
      "کمک به کنترل شوره چرب و مقاوم",
      "کمک به کنترل سبوم",
      "کاهش خارش و قرمزی پوست سر حساس",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: true,
    professionalReviewNote:
      "شوره مقاوم یا همراه با التهاب باید پیش از انتخاب محصول از نظر پزشکی بررسی شود.",
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپوی فاقد سولفات و پارابن برای شوره چرب و مقاوم و پوست سر حساس",
    description:
      "به دلیل کاربرد برای شوره مقاوم، این محصول در کاتالوگ نمایش داده می‌شود ولی وارد پیشنهاد خودکار نمی‌شود.",
    usageInstructions:
      "فقط طبق دستور محصول و پس از بررسی علت شوره مقاوم استفاده شود.",
    warnings:
      "شوره مقاوم، زخم، درد، ترشح یا قرمزی شدید نیازمند بررسی پزشک است.",
    pageUrl:
      "https://poosteman.com/product/شامپو-ضد-شوره-چرب-کاندید-مناسب-شوره-های/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2021/03/شامپو-ضد-شوره-چرب-کاندید.webp",
  }),
  poostemanProduct({
    slug: "svi-color-fix-sulfate-free-shampoo",
    name: "شامپو بدون سولفات موی رنگ‌شده Color Fix اس‌وی‌آی",
    englishName: "SVI Color Fix Sulfate-Free Shampoo",
    aliases: ["شامپو کالر فیکس اس وی آی", "شامپو مو دکلره بدون سولفات"],
    brandSlug: "svi",
    categorySlug: "shampoo",
    price: 198_900,
    sizeValue: 200,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["کراتین", "پانتنول", "پلی‌سیلیکون"],
    benefits: [
      "کمک به تثبیت ظاهر رنگ",
      "کاهش خشکی و شکستگی",
      "مناسب موی رنگ‌شده، دکلره و آسیب‌دیده",
    ],
    claims: ["SULFATE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپوی اقتصادی فاقد سولفات برای موی رنگ‌شده، دکلره و آسیب‌دیده",
    description:
      "فرمول Color Fix با pH ثبت‌شده ۵٫۸ برای مراقبت از رنگ و کمک به کاهش خشکی و شکستگی معرفی شده است.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید و پس از کف‌کردن کاملاً آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-موی-رنگ-شده-بدون-سولفات-اس-وی-آی/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/01/شامپو-موی-رنگ-شده-بدون-سولفات-اس-وی-آی.webp",
  }),
  poostemanProduct({
    slug: "petal-fresh-pomegranate-color-shampoo",
    name: "شامپو انار تقویت‌کننده موی رنگ‌شده پتال فرش",
    englishName: "Petal Fresh Pomegranate Color Protection Shampoo",
    aliases: ["شامپو انار پتال فرش", "شامپو رنگ شده پتال فرش"],
    brandSlug: "petal-fresh",
    categorySlug: "shampoo",
    price: 350_000,
    sizeValue: 475,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [
      "انار",
      "بابونه",
      "ساوپالمتو",
      "بومادران",
      "ویتامین‌های B، C و E",
      "امگا ۳، ۶ و ۹",
    ],
    benefits: [
      "کمک به حفظ رنگ و pH مو",
      "مناسب پوست سر حساس طبق منبع محصول",
      "تقویت ظاهر ساقه رنگ‌شده",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DAMAGE", "DRYNESS"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "BOTH",
    shortDescription:
      "شامپو انار فاقد سولفات و پارابن برای حفظ رنگ و مراقبت از پوست سر حساس",
    description:
      "شامپو انار پتال فرش برای موی رنگ‌شده و حفظ ظاهر رنگ و رطوبت معرفی شده است.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید و سپس کاملاً آبکشی کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-تقویت-کننده-موی-رنگ-شده-انار-پتال/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2025/05/شامپو-تقویت-کننده-موی-رنگ-شده-انار-پتال-فرش.webp",
  }),
  poostemanProduct({
    slug: "vitaplex-routine-care-hair-oil",
    name: "روغن مو Routine Care ویتاپلکس",
    englishName: "Vitaplex Routine Care Hair Oil",
    aliases: ["روغن مو ویتاپلکس", "روغن آرگان نارگیل ویتاپلکس"],
    brandSlug: "vitaplex",
    categorySlug: "hair-oil",
    price: 605_600,
    sizeValue: 50,
    sizeUnit: "ML",
    form: "OIL",
    keyIngredients: ["روغن آرگان", "روغن نارگیل", "اسکوالان"],
    benefits: [
      "کمک به کاهش وز و موخوره",
      "فرمول سبک و بدون حس چربی",
      "محافظت از ساقه در برابر حرارت",
    ],
    claims: [
      "SULFATE_FREE",
      "PARABEN_FREE",
      "LEAVE_IN",
      "HEAT_PROTECTION",
    ],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "روغن سبک آرگان، نارگیل و اسکوالان برای وز، موخوره و محافظت حرارتی",
    description:
      "روغن Routine Care برای موی خشک، شکننده و آسیب‌دیده و استفاده بدون آبکشی روی ساقه معرفی شده است.",
    usageInstructions:
      "یک تا چند قطره را روی ساقه نم‌دار یا خشک پخش کنید؛ از تماس با پوست سر پرهیز و آبکشی نکنید.",
    pageUrl: "https://poosteman.com/product/روغن-مو-ویتاپلکس/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2025/04/روغن-مو-ویتاپلکس.webp",
  }),
  poostemanProduct({
    slug: "bionij-elixir-heat-protection-spray",
    name: "اسپری محافظ حرارتی Elixir بیونیج",
    englishName: "Bionij Elixir Heat Protection Hair Spray",
    aliases: ["اسپری حرارتی بیونیج", "اسپری الیکسیر بیونیج"],
    brandSlug: "bionij",
    categorySlug: "leave-in",
    price: 820_000,
    sizeValue: 160,
    sizeUnit: "ML",
    form: "SPRAY",
    keyIngredients: ["شی‌باتر", "روغن آرگان"],
    benefits: [
      "ایجاد سپر حرارتی روی ساقه",
      "کمک به آبرسانی، کاهش وز و گره",
      "بدون ایجاد حس چربی",
    ],
    claims: ["SILICONE_FREE", "LEAVE_IN", "HEAT_PROTECTION", "KERATIN_SAFE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: null,
    applicationArea: "LENGTHS",
    shortDescription:
      "اسپری شی‌باتر و آرگان فاقد سیلیکون برای محافظت حرارتی انواع مو",
    description:
      "اسپری Elixir بیونیج برای استفاده پیش از سشوار یا اتو و سازگاری با موی رنگ‌شده و کراتینه معرفی شده است.",
    usageInstructions:
      "پیش از ابزار حرارتی روی ساقه نم‌دار از فاصله مناسب اسپری و یکنواخت شانه کنید؛ روی پوست سر نزنید.",
    pageUrl:
      "https://poosteman.com/product/اسپری-موی-محافظ-حرارتی-بیونیج/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2026/06/اسپری-موی-محافظ-حرارتی-بیونیج.webp",
  }),
  poostemanProduct({
    slug: "cinere-fortifying-anti-hair-loss-shampoo",
    name: "شامپو تقویتی و ضد ریزش سینره",
    englishName: "Cinere Fortifying Anti-Hair Loss Shampoo pH 5.5",
    aliases: ["شامپو ضدریزش سینره", "شامپو تقویتی سینره"],
    brandSlug: "cinere",
    categorySlug: "shampoo",
    price: 220_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["عصاره سابال", "ویتامین‌های گروه B"],
    benefits: [
      "مراقبت حمایتی از ریشه و موی مستعد ریزش",
      "کمک به افزایش استحکام ساقه",
      "pH ثبت‌شده ۵٫۵",
    ],
    claims: [],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["HAIR_LOSS", "DAMAGE"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو سابال و ویتامین‌های گروه B برای مراقبت حمایتی از موی مستعد ریزش",
    description:
      "این شامپو با pH ۵٫۵ برای تقویت ظاهری مو و مراقبت حمایتی از ریزش معرفی شده و جایگزین تشخیص علت ریزش نیست.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید، ۲ تا ۳ دقیقه مکث کنید و سپس آبکشی کنید.",
    warnings:
      "در ریزش ناگهانی، تکه‌ای، شدید یا همراه با علائم پوست سر، پیش از انتخاب محصول به پزشک مراجعه کنید.",
    pageUrl:
      "https://poosteman.com/product/شامپو-تقویتی-و-ضد-ریزش-سینره-ph-5-5-حجم-250-میلی/",
    imageUrl:
      "https://poosteman.com/wp-content/uploads/2021/02/شامپو-تقویتی-و-ضد-ریزش-سینره-300x300.webp",
  }),
  daroochehProduct({
    slug: "ginagen-oily-anti-hair-loss-shampoo",
    name: "شامپو ضد ریزش موی چرب ژیناژن",
    englishName: "Ginagen Anti-Hair Loss Shampoo for Oily Hair",
    aliases: ["شامپو ضدریزش چرب ژیناژن", "شامپو کافئین ژیناژن"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 340_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [
      "رزماری",
      "دم اسبی",
      "بیوتین",
      "ویتامین B3",
      "ویتامین B6",
      "کافئین",
    ],
    benefits: [
      "کمک به کنترل چربی و پاکسازی منافذ پوست سر",
      "مراقبت حمایتی از موی نازک و مستعد ریزش",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "FRAGRANCE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["HAIR_LOSS", "DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: false,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو فاقد اسانس، سولفات و پارابن برای پوست سر چرب و موی مستعد ریزش",
    description:
      "ژیناژن این محصول را برای کنترل چربی و مراقبت از موی نازک معرفی کرده است. ادعای فاقد اسانس به‌صورت صریح در منبع ثبت شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، ۲ تا ۳ دقیقه مکث کنید و سپس آبکشی کنید.",
    warnings:
      "این شامپو درمان علت ریزش نیست. ریزش ناگهانی، تکه‌ای یا شدید نیازمند ارزیابی پزشک است.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d8%b6%d8%af-%d8%b1%db%8c%d8%b2%d8%b4-%d9%85%d9%88-%da%98%db%8c%d9%86%d8%a7%da%98%d9%86-%d9%85%d9%86%d8%a7%d8%b3%d8%a8-%d9%85%d9%88%d9%87%d8%a7%db%8c-%da%86%d8%b1%d8%a8/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-04T134836.706.jpg",
  }),
  daroochehProduct({
    slug: "ginagen-dry-colored-anti-hair-loss-shampoo",
    name: "شامپو ضد ریزش موی خشک و رنگ‌شده ژیناژن",
    englishName: "Ginagen Anti-Hair Loss Shampoo for Dry and Colored Hair",
    aliases: ["شامپو ضدریزش خشک ژیناژن", "شامپو رنگ شده ژیناژن"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 340_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["بیوتین", "کافئین", "نخل اره‌ای", "دم اسبی"],
    benefits: [
      "رطوبت‌رسانی و کمک به کاهش وز",
      "مراقبت حمایتی از استحکام ریشه و ساقه",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "FRAGRANCE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["HAIR_LOSS", "DRYNESS", "FRIZZ", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: false,
    applicationArea: "BOTH",
    shortDescription:
      "شامپو فاقد اسانس و سولفات برای موی خشک، رنگ‌شده و مستعد ریزش",
    description:
      "این شامپو برای موی خشک و رنگ‌شده معرفی شده و شواهد منبع، فاقد اسانس بودن آن را صریحاً ثبت می‌کند.",
    usageInstructions:
      "روی مو و پوست سر خیس ماساژ دهید و پس از ۲ تا ۳ دقیقه آبکشی کنید.",
    warnings:
      "در ریزش ناگهانی، تکه‌ای، پس از زایمان یا همراه با علائم پوست سر، علت باید توسط پزشک بررسی شود.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d8%b6%d8%af-%d8%b1%db%8c%d8%b2%d8%b4-%d9%85%d9%88-%da%98%db%8c%d9%86%d8%a7%da%98%d9%86-%d9%85%d9%86%d8%a7%d8%b3%d8%a8-%d9%85%d9%88%d9%87%d8%a7%db%8c-%d8%ae%d8%b4%da%a9/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-03T161955.874.jpg",
  }),
  daroochehProduct({
    slug: "ginagen-oily-anti-dandruff-shampoo",
    name: "شامپو ضد شوره موی چرب ژیناژن",
    englishName: "Ginagen Anti-Dandruff Shampoo for Oily Hair",
    aliases: ["شامپو ضدشوره چرب ژیناژن", "شامپو سالیسیلیک اسید ژیناژن"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 285_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["سالیسیلیک اسید"],
    benefits: [
      "کمک به حذف سلول‌های مرده و تجمع سبوم",
      "کاهش چربی بدون خشک‌کردن شدید پوست سر",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "FRAGRANCE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: null,
    hasStrongFragrance: false,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو ضد شوره و فاقد اسانس برای پوست سر چرب با سالیسیلیک اسید",
    description:
      "این محصول برای شوره و تجمع چربی پوست سر معرفی شده و فاقد اسانس بودن آن در منبع صراحتاً ثبت شده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، چند دقیقه مکث کنید و کاملاً آبکشی کنید.",
    warnings:
      "شوره همراه با زخم، درد، ترشح یا قرمزی شدید نیازمند بررسی پزشکی است.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d8%b6%d8%af-%d8%b4%d9%88%d8%b1%d9%87-%da%98%db%8c%d9%86%d8%a7%da%98%d9%86-%d9%81%d8%a7%d9%82%d8%af-%d8%b3%d9%88%d9%84%d9%81%d8%a7%d8%aa-%d9%85%d9%86%d8%a7%d8%b3%d8%a8-2/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-05T145908.326.jpg",
  }),
  daroochehProduct({
    slug: "ginagen-dry-normal-anti-dandruff-shampoo",
    name: "شامپو ضد شوره موی خشک و نرمال ژیناژن",
    englishName: "Ginagen Anti-Dandruff Shampoo for Dry and Normal Hair",
    aliases: ["شامپو ضدشوره خشک ژیناژن", "شامپو پیروکتون اولامین ژیناژن"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 285_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: ["پیروکتون اولامین"],
    benefits: [
      "کمک به کنترل عوامل قارچی و باکتریایی شوره",
      "کاهش پوسته، خارش و سوزش همراه با آبرسانی",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "FRAGRANCE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DANDRUFF", "DRYNESS"],
    isColorSafe: null,
    hasStrongFragrance: false,
    applicationArea: "SCALP",
    shortDescription:
      "شامپو پیروکتون اولامین و فاقد اسانس برای شوره پوست سر خشک و نرمال",
    description:
      "این شامپو برای شوره همراه با خشکی و خارش معرفی شده و منبع آن فاقد اسانس بودن را صریحاً ثبت کرده است.",
    usageInstructions:
      "روی پوست سر خیس ماساژ دهید، چند دقیقه مکث کنید و سپس آبکشی کنید.",
    warnings:
      "در صورت زخم، درد، ترشح، قرمزی شدید یا شوره مقاوم به پزشک مراجعه کنید.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d8%b6%d8%af-%d8%b4%d9%88%d8%b1%d9%87-%da%98%db%8c%d9%86%d8%a7%da%98%d9%86-%d9%81%d8%a7%d9%82%d8%af-%d8%b3%d9%88%d9%84%d9%81%d8%a7%d8%aa-%d9%85%d9%86%d8%a7%d8%b3%d8%a8/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-04T140124.388.jpg",
  }),
  daroochehProduct({
    slug: "ginagen-oily-scalp-dry-lengths-shampoo",
    name: "شامپو پوست سر چرب و ساقه خشک ژیناژن",
    englishName: "Ginagen Shampoo for Oily Scalp and Dry Hair Lengths",
    aliases: ["شامپو موی مختلط ژیناژن", "شامپو ریشه چرب ساقه خشک"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 275_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [],
    benefits: [
      "کمک به کاهش سبوم و پاکسازی ملایم پوست سر",
      "رطوبت‌رسانی ساقه و کمک به کاهش شکستگی",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: ["SULFATE_FREE", "PARABEN_FREE", "FRAGRANCE_FREE"],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DRYNESS", "DAMAGE", "FRIZZ"],
    isColorSafe: null,
    hasStrongFragrance: false,
    applicationArea: "BOTH",
    shortDescription:
      "شامپو فاقد اسانس برای نیاز ترکیبی پوست سر چرب و ساقه خشک",
    description:
      "این محصول برای حالت ترکیبی ریشه چرب و ساقه خشک طراحی شده و هم‌زمان پاکسازی ملایم و رطوبت‌رسانی را هدف می‌گیرد.",
    usageInstructions:
      "شامپو را بیشتر روی پوست سر ماساژ دهید و اجازه دهید کف هنگام آبکشی از ساقه عبور کند.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d9%85%d9%86%d8%a7%d8%b3%d8%a8-%d9%be%d9%88%d8%b3%d8%aa-%d8%b3%d8%b1-%da%86%d8%b1%d8%a8-%d9%88-%d8%b3%d8%a7%d9%82%d9%87-%d9%85%d9%88-%d8%ae%d8%b4%da%a9-%da%98%db%8c/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-03T144752.562.jpg",
  }),
  daroochehProduct({
    slug: "ginagen-post-keratin-repair-shampoo",
    name: "شامپو بعد از کراتین و ترمیم‌کننده ژیناژن",
    englishName: "Ginagen Post-Keratin Repair Shampoo",
    aliases: ["شامپو کراتینه ژیناژن", "شامپو ترمیم کننده ژیناژن"],
    brandSlug: "ginagen",
    categorySlug: "shampoo",
    price: 330_000,
    sizeValue: 250,
    sizeUnit: "ML",
    form: "LIQUID",
    keyIngredients: [
      "کراتین هیدرولیزه",
      "روغن ماکادمیا",
      "روغن کرچک هیدروژنه",
      "لاکتیک اسید",
      "آلانتوئین",
      "هیالورونیک اسید",
    ],
    benefits: [
      "کمک به کاهش وز و خشکی",
      "مناسب موی کراتینه، رنگ‌شده و دکلره",
      "فاقد سولفات، الکل، اسانس و پارابن طبق منبع",
    ],
    claims: [
      "SULFATE_FREE",
      "PARABEN_FREE",
      "FRAGRANCE_FREE",
      "KERATIN_SAFE",
    ],
    minimumAge: null,
    requiresProfessionalReview: false,
    professionalReviewNote: null,
    suitableHairTypes: ALL_HAIR,
    suitableScalpTypes: ALL_SCALPS,
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: false,
    applicationArea: "BOTH",
    shortDescription:
      "شامپو فاقد اسانس و سولفات برای موی کراتینه، رنگ‌شده، دکلره و وز",
    description:
      "این شامپو برای مراقبت پس از کراتین و کمک به ترمیم و رطوبت ساقه معرفی شده و فاقد اسانس بودن آن مستند است.",
    usageInstructions:
      "روی مو و پوست سر خیس به‌آرامی ماساژ دهید و پس از ایجاد کف کامل آبکشی کنید.",
    pageUrl:
      "https://daroocheh.com/Product/%d8%b4%d8%a7%d9%85%d9%be%d9%88-%d8%a8%d8%b9%d8%af-%d8%a7%d8%b2-%da%a9%d8%b1%d8%a7%d8%aa%db%8c%d9%86-%d9%88-%d8%aa%d8%b1%d9%85%db%8c%d9%85-%da%a9%d9%86%d9%86%d8%af%d9%87-%da%98%db%8c%d9%86%d8%a7%da%98/",
    imageUrl:
      "https://daroocheh.com/wp-content/uploads/2024/11/New-Project-2024-11-04T100922.144.jpg",
  }),
];
