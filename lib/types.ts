export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';

export type AnimationStyle = 'smooth' | 'dynamic' | 'minimal';
export type FontChoice = 'outfit' | 'jakarta' | 'manrope' | 'dm-sans';
export type CardStyle = 'glow' | 'clean' | 'bordered';
export type BorderRadiusChoice = 'rounded' | 'soft' | 'sharp';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  enabled: boolean;
  order: number;
  isDropdown?: boolean;
  isSystem?: boolean;
  openInNewTab?: boolean;
}

export interface SocialLink {
  id: string;
  platform: 'facebook' | 'youtube' | 'instagram' | 'whatsapp' | 'google' | 'linkedin' | 'x' | 'custom';
  label: string;
  url: string;
  enabled: boolean;
  order: number;
}

export interface HighlightItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  image?: string;
  accentColor: string;
  order: number;
  enabled: boolean;
  showInStrip: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  availableInfo: string;
  image?: string;
  gallery: string[];
  icon: string;
  featured: boolean;
  active: boolean;
  published: boolean;
  order: number;
  buttonText: string;
  enquiryLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  image: string;
  order: number;
  published: boolean;
  createdAt: string;
}

export interface OfferItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  validUntil?: string;
  badgeText?: string;
  active: boolean;
  published: boolean;
  order: number;
  createdAt: string;
}

export interface EnquiryItem {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  serviceId?: string;
  serviceName: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  createdAtIST: string;
  sourcePage?: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  roleOrLocation: string;
  rating: number;
  comment: string;
  avatarUrl?: string;
  dateLabel?: string;
  published: boolean;
  order: number;
  createdAt: string;
}

export type HomeSectionKey =
  | 'categories'
  | 'services'
  | 'about'
  | 'whyChooseUs'
  | 'gallery'
  | 'offers'
  | 'reviews'
  | 'contact'
  | 'maps';

export interface WebsiteSettings {
  brandName: string;
  brandHighlight: string;
  brandSecondary: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
}

export interface HeaderSettings {
  announcementEnabled: boolean;
  announcementText: string;
  callButtonText: string;
  enquiryButtonText: string;
  enquiryButtonLink: string;
}

export interface LogoSettings {
  customLogoUrl: string;
  monogram: string;
  showMonogramBadge: boolean;
  showTaglineInHeader: boolean;
  size?: 'sm' | 'md' | 'lg';
  position?: 'left' | 'center';
  animationEnabled?: boolean;
  animationStyle?: 'shine' | 'glow' | 'float' | 'none';
}

export interface BannerSettings {
  titleHighlight: string;
  titleWhite: string;
  subtitleLine1: string;
  subtitleHighlight: string;
  badgeText: string;
  introText?: string;
  taglineLine?: string;
  trustBadgeTitle?: string;
  trustBadgeSubtitle?: string;
  showTrustBadge?: boolean;
  sideKeywords?: string[];
  showHeroServiceStrip?: boolean;
  bullets: string[];
  rightCallout: string;
  desktopImage: string;
  mobileImage: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  gradientPreset: 'white-light' | 'royal-magenta' | 'deep-electric' | 'midnight-gold' | 'cyber-indigo';
}

export interface HomeSettings {
  servicesHeading: string;
  servicesDescription: string;
  viewAllButtonText: string;
  showCategoryStrip: boolean;
  showFeaturedServices: boolean;
  showAboutSection?: boolean;
  showHighlightsStrip: boolean;
  showGallerySection?: boolean;
  showOffersSection?: boolean;
  showReviewsSection?: boolean;
  showContactSection?: boolean;
  showMapsSection?: boolean;
  showContactBar: boolean;
  maxFeaturedServices: number;
  mobileServiceLimit?: number;
  promoBannerEnabled?: boolean;
  promoBannerText?: string;
  promoBannerLink?: string;
  promoBannerButtonText?: string;
  galleryHeading?: string;
  gallerySubtitle?: string;
  offersHeading?: string;
  offersSubtitle?: string;
  reviewsHeading?: string;
  reviewsSubtitle?: string;
  contactHeading?: string;
  contactSubtitle?: string;
  sectionOrder?: HomeSectionKey[];
  highlights: HighlightItem[];
}

export interface AboutSettings {
  sectionLabel?: string;
  ctaText?: string;
  homeImage?: string;
  headline: string;
  intro: string;
  description: string;
  mission: string;
  vision: string;
  whyChooseUs: string[];
  businessHighlights: { label: string; value: string }[];
  showBusinessCardImage: boolean;
  businessCardImage: string;
  portfolioImage: string;
  flowchartTitle?: string;
  flowchartSubtitle?: string;
  flowchartCenterLabel?: string;
  flowchartCenterSublabel?: string;
}

export interface ContactSettings {
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  whatsappServiceMessageTemplate: string;
  email: string;
  address: string;
  workingHours: string;
}

export interface MapsSettings {
  addressLabel: string;
  googleMapsLink: string;
  embedUrl: string;
  buttonText: string;
}

export interface ThemeSettings {
  preset: 'kp-white-premium' | 'kp-signature' | 'electric-navy' | 'magenta-luxury' | 'clean-corporate';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  buttonColor: string;
  cardBackground: string;
  borderColor: string;
  headerBackground: string;
  footerBackground: string;
  fontFamily: FontChoice;
  borderRadius: BorderRadiusChoice;
  cardStyle: CardStyle;
}

export interface AnimationSettings {
  enabled: boolean;
  style: AnimationStyle;
  reduceMotion: boolean;
  logoShine: boolean;
}

export interface FooterSettings {
  brandIntro: string;
  copyrightText: string;
  showAdminLink: boolean;
  adminLinkLabel: string;
}

export interface AdminAuthRecord {
  username: string;
  passwordHash: string;
  salt: string;
  updatedAt: string;
}

export interface SiteSettings {
  website: WebsiteSettings;
  header: HeaderSettings;
  logo: LogoSettings;
  banner: BannerSettings;
  home: HomeSettings;
  about: AboutSettings;
  contact: ContactSettings;
  social: SocialLink[];
  maps: MapsSettings;
  theme: ThemeSettings;
  animations: AnimationSettings;
  navigation: NavItem[];
  footer: FooterSettings;
}

export interface DatabaseSchema {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  offers: OfferItem[];
  reviews?: ReviewItem[];
  enquiries: EnquiryItem[];
  adminAuth: AdminAuthRecord | null;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  offers: OfferItem[];
  reviews: ReviewItem[];
  updatedAt: string;
}
