import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const brands = [
  { slug: "fulica", name: "فولیکا", country: "ایران" },
  { slug: "cinere", name: "سینره", country: "ایران" },
  { slug: "dermalift", name: "درمالیفت", country: "ایران" },
  { slug: "prime", name: "پرایم", country: "ایران" },
  { slug: "lador", name: "لادور", country: "کره جنوبی" },
] as const;

const categories = [
  { slug: "shampoo", name: "شامپو" },
  { slug: "conditioner", name: "نرم‌کننده" },
  { slug: "hair-mask", name: "ماسک مو" },
  { slug: "hair-serum", name: "سرم مو" },
  { slug: "scalp-tonic", name: "تونیک پوست سر" },
] as const;

const products = [
  {
    slug: "fulica-anti-dandruff-oily",
    name: "شامپو ضد شوره پوست سر چرب",
    brandSlug: "fulica",
    categorySlug: "shampoo",
    price: 285_000,
    suitableHairTypes: ["STRAIGHT", "WAVY", "CURLY"],
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: false,
    hasStrongFragrance: false,
    shortDescription: "شامپوی روزانه برای کنترل شوره و چربی پوست سر",
  },
  {
    slug: "dermalift-vita-dry",
    name: "شامپو ویتا درای",
    brandSlug: "dermalift",
    categorySlug: "shampoo",
    price: 310_000,
    suitableHairTypes: ["STRAIGHT", "WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DRYNESS", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "شوینده ملایم و رطوبت‌رسان برای مو و پوست سر خشک",
  },
  {
    slug: "cinere-anti-frizz-conditioner",
    name: "نرم‌کننده ضد وز",
    brandSlug: "cinere",
    categorySlug: "conditioner",
    price: 245_000,
    suitableHairTypes: ["WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["FRIZZ", "DRYNESS"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "نرم‌کننده سبک برای کاهش وز موهای موج‌دار و فر",
  },
  {
    slug: "prime-kera-moist-mask",
    name: "ماسک مو کرا مویست",
    brandSlug: "prime",
    categorySlug: "hair-mask",
    price: 465_000,
    suitableHairTypes: ["STRAIGHT", "WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DAMAGE", "DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: true,
    shortDescription: "ماسک مغذی برای موهای خشک، رنگ‌شده و آسیب‌دیده",
  },
  {
    slug: "lador-damage-protein-mask",
    name: "ماسک پروتئینه ترمیم‌کننده",
    brandSlug: "lador",
    categorySlug: "hair-mask",
    price: 790_000,
    suitableHairTypes: ["STRAIGHT", "WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL", "OILY"],
    supportedConcerns: ["DAMAGE", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "مراقبت پروتئینی برای ساقه‌های شکننده و آسیب‌دیده",
  },
  {
    slug: "cinere-hair-loss-tonic",
    name: "تونیک تقویت‌کننده مو",
    brandSlug: "cinere",
    categorySlug: "scalp-tonic",
    price: 520_000,
    suitableHairTypes: ["STRAIGHT", "WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL", "OILY"],
    supportedConcerns: ["HAIR_LOSS"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "تونیک مراقبتی برای کمک به تقویت ریشه مو",
  },
  {
    slug: "dermalift-sebolift-shampoo",
    name: "شامپو سبولیفت",
    brandSlug: "dermalift",
    categorySlug: "shampoo",
    price: 335_000,
    suitableHairTypes: ["STRAIGHT", "WAVY"],
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF", "HAIR_LOSS"],
    isColorSafe: null,
    hasStrongFragrance: false,
    shortDescription: "شامپو متعادل‌کننده چربی و مراقبت از پوست سر",
  },
  {
    slug: "fulica-curly-hair-mask",
    name: "ماسک مو مخصوص موهای فر",
    brandSlug: "fulica",
    categorySlug: "hair-mask",
    price: 390_000,
    suitableHairTypes: ["CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["FRIZZ", "DRYNESS", "DAMAGE"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "ماسک آبرسان برای تعریف بهتر فر و کاهش خشکی",
  },
  {
    slug: "prime-crystal-hair-serum",
    name: "سرم کریستال مو",
    brandSlug: "prime",
    categorySlug: "hair-serum",
    price: 360_000,
    suitableHairTypes: ["STRAIGHT", "WAVY"],
    suitableScalpTypes: ["DRY", "NORMAL", "OILY"],
    supportedConcerns: ["FRIZZ", "DAMAGE"],
    isColorSafe: false,
    hasStrongFragrance: true,
    shortDescription: "سرم براق‌کننده برای کاهش ظاهر وز ساقه مو",
  },
  {
    slug: "lador-moisture-conditioner",
    name: "نرم‌کننده رطوبت‌رسان",
    brandSlug: "lador",
    categorySlug: "conditioner",
    price: 610_000,
    suitableHairTypes: ["WAVY", "CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DRYNESS", "FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: false,
    shortDescription: "نرم‌کننده رطوبت‌رسان برای ساقه خشک و مستعد وز",
  },
] as const;

async function main() {
  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: brand,
      create: brand,
    });
  }

  for (const category of categories) {
    await prisma.productCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  const storedBrands = await prisma.brand.findMany();
  const storedCategories = await prisma.productCategory.findMany();
  const brandIds = new Map(storedBrands.map((brand) => [brand.slug, brand.id]));
  const categoryIds = new Map(
    storedCategories.map((category) => [category.slug, category.id]),
  );

  for (const product of products) {
    const { brandSlug, categorySlug, ...data } = product;
    const brandId = brandIds.get(brandSlug);
    const categoryId = categoryIds.get(categorySlug);

    if (!brandId || !categoryId) {
      throw new Error(`Missing seed relation for ${product.slug}.`);
    }

    const productData = {
      ...data,
      suitableHairTypes: [...data.suitableHairTypes],
      suitableScalpTypes: [...data.suitableScalpTypes],
      supportedConcerns: [...data.supportedConcerns],
      brandId,
      categoryId,
    };

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: productData,
      create: productData,
    });
  }

  console.log(`Seeded ${products.length} hair-care products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
