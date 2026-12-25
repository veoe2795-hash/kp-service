import fs from 'fs';
import path from 'path';
import type { DatabaseSchema, PublicSitePayload } from './types';
import { createInitialDatabase } from './seed';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), 'data');

const DB_FILE = path.join(DATA_DIR, 'kp-services-db.json');

let cachedDb: DatabaseSchema | null = null;
let cachedMtimeMs = 0;
let writeQueue: Promise<void> = Promise.resolve();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeAtomic(db: DatabaseSchema) {
  ensureDataDir();
  const tempFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempFile, DB_FILE);
  try {
    cachedMtimeMs = fs.statSync(DB_FILE).mtimeMs;
  } catch {
    cachedMtimeMs = Date.now();
  }
  cachedDb = db;
}

export function getDb(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDatabase();
    writeAtomic(initial);
    return initial;
  }

  try {
    const stat = fs.statSync(DB_FILE);
    if (cachedDb && stat.mtimeMs === cachedMtimeMs) {
      return cachedDb;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    cachedDb = parsed;
    cachedMtimeMs = stat.mtimeMs;
    return parsed;
  } catch {
    const fallback = cachedDb || createInitialDatabase();
    if (!cachedDb) {
      writeAtomic(fallback);
    }
    return fallback;
  }
}

export async function mutateDb<T>(mutator: (db: DatabaseSchema) => T): Promise<T> {
  let result!: T;
  const run = async () => {
    const current = getDb();
    const cloned = JSON.parse(JSON.stringify(current)) as DatabaseSchema;
    result = mutator(cloned);
    cloned.updatedAt = new Date().toISOString();
    writeAtomic(cloned);
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => {});
  await next;
  return result;
}

export function getPublicPayload(): PublicSitePayload {
  const db = getDb();
  const categories = [...db.categories]
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  const enabledCategoryIds = new Set(categories.map((c) => c.id));

  const services = [...db.services]
    .filter((s) => s.active && s.published && (!s.categoryId || enabledCategoryIds.has(s.categoryId)))
    .sort((a, b) => a.order - b.order);

  const gallery = [...db.gallery]
    .filter((g) => g.published)
    .sort((a, b) => a.order - b.order);

  const nowDate = new Date().toISOString().slice(0, 10);
  const offers = [...db.offers]
    .filter((o) => {
      if (!o.active || !o.published) return false;
      if (o.validUntil && o.validUntil < nowDate) return false;
      return true;
    })
    .sort((a, b) => a.order - b.order);

  const reviews = [...(db.reviews || [])]
    .filter((r) => r.published)
    .sort((a, b) => a.order - b.order);

  const defaultOrder = [
    'categories',
    'services',
    'about',
    'whyChooseUs',
    'gallery',
    'offers',
    'reviews',
    'contact',
    'maps',
  ] as const;

  const existingOrder = db.settings.home.sectionOrder;
  const mergedOrder = Array.isArray(existingOrder) && existingOrder.length > 0
    ? [
        ...existingOrder.filter((k) => (defaultOrder as readonly string[]).includes(k)),
        ...defaultOrder.filter((k) => !existingOrder.includes(k)),
      ]
    : [...defaultOrder];

  return {
    settings: {
      ...db.settings,
      logo: {
        size: 'md',
        position: 'left',
        animationEnabled: true,
        animationStyle: 'shine',
        ...db.settings.logo,
      },
      banner: {
        introText: '',
        taglineLine: 'Your Satisfaction, Our Priority',
        trustBadgeTitle: 'Trusted Service',
        trustBadgeSubtitle: 'Vasai (E)',
        showTrustBadge: true,
        sideKeywords: ['Repair', 'Design', 'Support'],
        showHeroServiceStrip: true,
        ...db.settings.banner,
      },
      about: {
        sectionLabel: 'About Our Company',
        ctaText: 'Learn More About Us',
        homeImage: '',
        flowchartTitle: 'Complete Services Hub',
        flowchartSubtitle: 'Every core category under one trusted contact',
        flowchartCenterLabel: 'KP Services',
        flowchartCenterSublabel: 'One-Stop Partner',
        ...db.settings.about,
      },
      home: {
        showAboutSection: true,
        showGallerySection: true,
        showOffersSection: true,
        showReviewsSection: true,
        showContactSection: true,
        showMapsSection: true,
        mobileServiceLimit: 3,
        promoBannerEnabled: false,
        promoBannerText: '',
        promoBannerLink: '/offers',
        promoBannerButtonText: 'Explore Offers',
        galleryHeading: 'Our Gallery',
        gallerySubtitle: 'Our Work, Our Pride',
        offersHeading: 'Latest Offers',
        offersSubtitle: 'Check current promotions & service updates',
        reviewsHeading: 'What Our Clients Say',
        reviewsSubtitle: 'Verified feedback shared by our customers',
        contactHeading: 'Contact Us',
        contactSubtitle: 'Get in touch with KP Services',
        ...db.settings.home,
        sectionOrder: mergedOrder,
      },
      navigation: [...db.settings.navigation].sort((a, b) => a.order - b.order),
      social: [...db.settings.social].sort((a, b) => a.order - b.order),
    },
    categories,
    services,
    gallery,
    offers,
    reviews,
    updatedAt: db.updatedAt,
  };
}

export function isNavTabEnabled(href: string): boolean {
  const db = getDb();
  const normalized = href === '/' ? '/' : href.replace(/\/+$/, '');
  const match = db.settings.navigation.find((n) => n.href === normalized);
  return match ? match.enabled : true;
}

export function getUploadDir(): string {
  const dir = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), 'data', 'uploads');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}
