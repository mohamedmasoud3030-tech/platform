import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Current-schema demo content. Idempotent: keyed by projects.slug.
const PROJECT_SEED = [
  {
    title: "MALEK — إدارة العقارات والإيجارات",
    slug: "malek-property-operations",
    summary: "نظام عربي أولاً لإدارة العقارات والعقود والتحصيل.",
    description:
      "عقود موثقة، وتحصيل يُتابَع بالذاكرة، وصيانة تُطلب عبر واتساب، وتقارير شهرية واضحة — كل قسم يعمل بملفاته، وواحدة تجمع الصورة.",
    status: "published",
    sortOrder: 10,
    contentBlocks: {
      overview: {
        ar: "إدارة عقارات يومية: عقارات ووحدات وملاك ومستأجرون وعقود وفواتير وتحصيلات.",
        en: "Daily property operations: properties, units, owners, tenants, contracts, invoices and receipts.",
      },
      challenge: {
        ar: "تشتت العقود والتحصيل بين الجداول اليدوية والمحادثات.",
        en: "Contracts and collections scattered across spreadsheets and chats.",
      },
      direction: { ar: "عربي أولاً، على الهاتف قبل الحاسوب.", en: "Arabic-first, phone before desktop." },
      solution: {
        ar: "ملف واحد لكل عقار وعقد، مع فوترة وتحصيل وسجل مراجعة.",
        en: "One file per property and contract, with invoicing, collection and an audit trail.",
      },
      features: { ar: ["عقود وفواتير", "تحصيل ومصروفات"], en: ["Contracts and invoices", "Collections and expenses"] },
      journey: { ar: ["إضافة عقار", "توقيع عقد", "تحصيل"], en: ["Add a property", "Sign a contract", "Collect"] },
    },
    gallery: [],
    relatedServices: ["malek"],
  },
];

async function seed() {
  console.log("Seeding projects table (current schema)...");

  for (const item of PROJECT_SEED) {
    const result = await pool.query(
      `INSERT INTO projects (title, slug, summary, description, status, sort_order, content_blocks, gallery, related_services)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        item.title,
        item.slug,
        item.summary,
        item.description,
        item.status,
        item.sortOrder,
        JSON.stringify(item.contentBlocks),
        JSON.stringify(item.gallery),
        JSON.stringify(item.relatedServices),
      ],
    );
    console.log(result.rowCount ? `Inserted project: ${item.slug}` : `Already present, skipped: ${item.slug}`);
  }

  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
