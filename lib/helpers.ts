import type { ContactSettings, ThemeSettings } from './types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

export function generateUniqueSlug(baseName: string, existingSlugs: string[]): string {
  const base = slugify(baseName);
  const used = new Set(existingSlugs.map((s) => s.toLowerCase()));
  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}-${counter}`)) {
    counter++;
  }
  return `${base}-${counter}`;
}

export function safeHref(url?: string, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  if (trimmed.startsWith('tel:') || trimmed.startsWith('mailto:')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function safeEmbedUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const allowedHosts = [
      'www.google.com',
      'maps.google.com',
      'google.com',
      'www.google.co.in',
      'maps.google.co.in',
    ];
    if (parsed.protocol === 'https:' && allowedHosts.includes(parsed.hostname.toLowerCase())) {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function safeImageSrc(src?: string): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.trim();
  if (!cleaned) return '#';
  const hasPlus = cleaned.startsWith('+');
  const digits = normalizePhoneDigits(cleaned);
  if (!digits) return '#';
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

export function buildWhatsAppHref(contact: ContactSettings, serviceName?: string): string {
  const digits = normalizePhoneDigits(contact.whatsappNumber || contact.phoneTel || contact.phoneDisplay);
  if (!digits) return '#';
  const intlNumber = digits.length === 10 ? `91${digits}` : digits;
  const rawMsg = serviceName
    ? (contact.whatsappServiceMessageTemplate || 'Hello KP Services, I would like to enquire about {{service}}.').replace(
        /\{\{service\}\}/gi,
        serviceName
      )
    : contact.whatsappDefaultMessage || 'Hello KP Services, I would like to enquire about your services.';
  return `https://wa.me/${intlNumber}?text=${encodeURIComponent(rawMsg)}`;
}

export function formatIST(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST';
  } catch {
    return date.toISOString();
  }
}

export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildThemeStyleVars(theme: ThemeSettings): Record<string, string> {
  const radiusMap: Record<ThemeSettings['borderRadius'], string> = {
    rounded: '16px',
    soft: '10px',
    sharp: '4px',
  };
  return {
    '--kp-primary': theme.primaryColor,
    '--kp-secondary': theme.secondaryColor,
    '--kp-accent': theme.accentColor,
    '--kp-bg': theme.backgroundColor,
    '--kp-text': theme.textColor,
    '--kp-button': theme.buttonColor,
    '--kp-card-bg': theme.cardBackground,
    '--kp-border': theme.borderColor,
    '--kp-header-bg': theme.headerBackground,
    '--kp-footer-bg': theme.footerBackground,
    '--kp-radius': radiusMap[theme.borderRadius] || '16px',
  };
}

export const SERVICE_SLUG_ALIASES: Record<string, string[]> = {
  'computer-laptop-repair': ['computer-repair', 'laptop-repair'],
  'cctv-camera': ['cctv-camera-installation'],
  'ac-fridge-repair': ['ac-repair', 'fridge-repair'],
  electrician: ['electrician-services'],
  'printing-designing': ['printing', 'graphic-designing'],
  'printing-binding': ['printing', 'binding'],
  'furniture-fabrication': ['furniture-work', 'fabrication'],
  'flooring-kitchen': ['flooring', 'modular-kitchen'],
  plumber: ['plumbing'],
  insurance: ['life-insurance', 'medical-insurance'],
  designing: ['designing-services', 'graphic-designing'],
};

export function resolveServiceBySlug<T extends { slug: string }>(
  services: T[],
  requestedSlug: string
): T | undefined {
  const normalized = requestedSlug.toLowerCase().trim();
  const exact = services.find((s) => s.slug.toLowerCase() === normalized);
  if (exact) return exact;
  const aliases = SERVICE_SLUG_ALIASES[normalized];
  if (aliases) {
    for (const alias of aliases) {
      const match = services.find((s) => s.slug.toLowerCase() === alias);
      if (match) return match;
    }
  }
  return undefined;
}

export const THEME_PRESETS: Record<
  ThemeSettings['preset'],
  { label: string; values: Partial<ThemeSettings> }
> = {
  'kp-white-premium': {
    label: 'KP Royal Blue & Navy (Official Redesign)',
    values: {
      preset: 'kp-white-premium',
      primaryColor: '#061B50',
      secondaryColor: '#087BFF',
      accentColor: '#087BFF',
      backgroundColor: '#FFFFFF',
      textColor: '#0B1633',
      buttonColor: '#E11D2A',
      cardBackground: '#FFFFFF',
      borderColor: '#DBE7FB',
      headerBackground: '#FFFFFF',
      footerBackground: '#041238',
    },
  },
  'kp-signature': {
    label: 'KP Signature (Navy, Blue, Magenta & Gold)',
    values: {
      preset: 'kp-signature',
      primaryColor: '#0A0B26',
      secondaryColor: '#1D4ED8',
      accentColor: '#E6007A',
      backgroundColor: '#F5F6FB',
      textColor: '#0F172A',
      buttonColor: '#E6007A',
      cardBackground: '#FFFFFF',
      borderColor: '#FF4DA6',
      headerBackground: '#FFFFFF',
      footerBackground: '#070618',
    },
  },
  'electric-navy': {
    label: 'Electric Navy & Gold',
    values: {
      preset: 'electric-navy',
      primaryColor: '#0B1120',
      secondaryColor: '#2563EB',
      accentColor: '#F59E0B',
      backgroundColor: '#F8FAFC',
      textColor: '#0F172A',
      buttonColor: '#1D4ED8',
      cardBackground: '#FFFFFF',
      borderColor: '#3B82F6',
      headerBackground: '#FFFFFF',
      footerBackground: '#070B14',
    },
  },
  'magenta-luxury': {
    label: 'Royal Indigo & Rose',
    values: {
      preset: 'magenta-luxury',
      primaryColor: '#110826',
      secondaryColor: '#7C3AED',
      accentColor: '#EC4899',
      backgroundColor: '#FAF7FC',
      textColor: '#111827',
      buttonColor: '#DB2777',
      cardBackground: '#FFFFFF',
      borderColor: '#F472B6',
      headerBackground: '#FFFFFF',
      footerBackground: '#0A0418',
    },
  },
  'clean-corporate': {
    label: 'Crisp Corporate Slate',
    values: {
      preset: 'clean-corporate',
      primaryColor: '#0F172A',
      secondaryColor: '#0284C7',
      accentColor: '#0EA5E9',
      backgroundColor: '#F8FAFC',
      textColor: '#0F172A',
      buttonColor: '#0F172A',
      cardBackground: '#FFFFFF',
      borderColor: '#CBD5E1',
      headerBackground: '#FFFFFF',
      footerBackground: '#0F172A',
    },
  },
};

export const DEFAULT_HOME_SECTION_ORDER = [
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

export function getDefaultIconForCategory(categoryIdOrName?: string): string {
  const key = (categoryIdOrName || '').toLowerCase();
  if (key.includes('cat_it') || key.includes('computer') || key.includes('it')) return 'Monitor';
  if (key.includes('appliance') || key.includes('electronic') || key.includes('ac')) return 'Wind';
  if (key.includes('interior') || key.includes('kitchen') || key.includes('home')) return 'Home';
  if (key.includes('fabricat') || key.includes('construct') || key.includes('gate')) return 'Hammer';
  if (key.includes('print') || key.includes('design')) return 'Palette';
  if (key.includes('packer') || key.includes('mover') || key.includes('shift')) return 'Truck';
  if (key.includes('insurance') || key.includes('medical') || key.includes('life')) return 'ShieldCheck';
  return 'Wrench';
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
