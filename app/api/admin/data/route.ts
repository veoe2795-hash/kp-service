import { NextRequest, NextResponse } from 'next/server';
import { isEnvAdminConfigured, requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = requireAdmin(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const totalServices = db.services.length;
  const activeServices = db.services.filter((s) => s.active && s.published).length;
  const inactiveServices = totalServices - activeServices;
  const totalEnquiries = db.enquiries.length;
  const newEnquiries = db.enquiries.filter((e) => e.status === 'New').length;

  return NextResponse.json(
    {
      username: session.sub,
      envConfigured: isEnvAdminConfigured(),
      stats: {
        totalServices,
        activeServices,
        inactiveServices,
        totalEnquiries,
        newEnquiries,
        totalCategories: db.categories.length,
        totalGallery: db.gallery.length,
        totalOffers: db.offers.length,
        totalReviews: (db.reviews || []).length,
      },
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
          ...db.settings.banner,
        },
        home: {
          showAboutSection: true,
          showGallerySection: true,
          showOffersSection: true,
          showReviewsSection: true,
          showContactSection: true,
          showMapsSection: true,
          galleryHeading: 'Our Gallery',
          gallerySubtitle: 'Our Work, Our Pride',
          offersHeading: 'Latest Offers',
          offersSubtitle: 'Check current promotions & service updates',
          reviewsHeading: 'What Our Clients Say',
          reviewsSubtitle: 'Verified feedback shared by our customers',
          contactHeading: 'Contact Us',
          contactSubtitle: 'Get in touch with KP Services',
          sectionOrder: [
            'categories',
            'services',
            'about',
            'whyChooseUs',
            'gallery',
            'offers',
            'reviews',
            'contact',
            'maps',
          ],
          ...db.settings.home,
        },
        navigation: [...db.settings.navigation].sort((a, b) => a.order - b.order),
        social: [...db.settings.social].sort((a, b) => a.order - b.order),
      },
      categories: [...db.categories].sort((a, b) => a.order - b.order),
      services: [...db.services].sort((a, b) => a.order - b.order),
      gallery: [...db.gallery].sort((a, b) => a.order - b.order),
      offers: [...db.offers].sort((a, b) => a.order - b.order),
      reviews: [...(db.reviews || [])].sort((a, b) => a.order - b.order),
      enquiries: db.enquiries,
      updatedAt: db.updatedAt,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
