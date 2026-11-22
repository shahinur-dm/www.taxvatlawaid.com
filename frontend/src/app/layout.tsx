import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { CustomGavelCursor } from '@/components/public/CustomGavelCursor';
import { FloatingWhatsAppButton } from '@/components/public/FloatingWhatsAppButton';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://taxvatlawaid.com'),
  title: {
    default: 'TaxVat LawAid | Strategic Legal Counsel, Tax, VAT, Customs & Corporate Law in Bangladesh',
    template: '%s | TaxVat LawAid',
  },
  description:
    'Integrated legal, income tax, VAT, customs, RJSC company compliance, intellectual property, and litigation counsel in Bangladesh. Chamber in Ramna, Dhaka. Advocate Hossain Ahmed (Khan).',
  icons: {
    icon: [
      { url: '/images/taxvat-logo.svg', type: 'image/svg+xml' },
      { url: '/images/taxvat-favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico', sizes: '32x32 48x48' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  keywords: [
    'Tax Lawyer Bangladesh',
    'Tax Consultant Bangladesh',
    'Income Tax Lawyer Bangladesh',
    'Income Tax Consultant Dhaka',
    'VAT Consultant Bangladesh',
    'VAT Lawyer Bangladesh',
    'VAT & Mushak Consultant',
    'Tax Return Bangladesh',
    'Corporate Lawyer Bangladesh',
    'Corporate Legal Consultant Bangladesh',
    'RJSC Consultant Bangladesh',
    'RJSC Company Compliance',
    'Customs Lawyer Bangladesh',
    'Customs Consultant Bangladesh',
    'Tax Appeal Bangladesh',
    'Tax Tribunal Lawyer Bangladesh',
    'High Court Writ Lawyer Bangladesh',
    'Company Legal Compliance Bangladesh',
    'Intellectual Property Lawyer Bangladesh',
    'Legal Consultant Dhaka',
    'Business Legal Consultant Bangladesh',
    'Hossain Ahmed Khan Advocate',
    'TaxVat LawAid',
    'TaxAid',
    'আয়কর আইনজীবী ঢাকা',
    'ভ্যাট পরামর্শক বাংলাদেশ',
    'কাস্টমস আইনজীবী',
    'কোম্পানি রেজিস্ট্রেশন আরজেএসসি',
    'হাইকোর্ট রিট পিটিশন',
  ],
  alternates: {
    canonical: 'https://taxvatlawaid.com',
    languages: {
      'en-US': 'https://taxvatlawaid.com',
      'bn-BD': 'https://taxvatlawaid.com',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    url: 'https://taxvatlawaid.com/',
    siteName: 'TaxVat LawAid',
    title: 'TaxVat LawAid | Strategic Legal Counsel & Trusted Business Protection',
    description:
      'Integrated legal, taxation, VAT, customs, RJSC corporate compliance, and High Court writ representation in Bangladesh. Chamber in Ramna, Dhaka.',
    images: [
      {
        url: 'https://taxvatlawaid.com/images/taxvat-og-preview.png',
        width: 1200,
        height: 630,
        alt: 'TaxVat LawAid — Strategic Legal Counsel, Tax, VAT & Corporate Law Firm Bangladesh',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TaxVat LawAid | Strategic Legal Counsel & Trusted Business Protection',
    description:
      'Integrated legal, taxation, VAT, customs, RJSC corporate compliance, and litigation counsel in Bangladesh.',
    images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'LegalService',
      '@id': 'https://taxvatlawaid.com/#legalservice',
      name: 'TaxVat LawAid',
      alternateName: ['TaxAid', 'ট্যাক্সভ্যাট ল-এইড'],
      url: 'https://taxvatlawaid.com',
      logo: 'https://taxvatlawaid.com/images/taxvat-lawaid-logo.png',
      image: 'https://taxvatlawaid.com/images/taxvat-og-preview.png',
      description:
        'Integrated legal, income tax, VAT, customs, RJSC company law, intellectual property, tribunal and High Court writ services in Bangladesh.',
      telephone: ['+8801614446444', '+8801343226633'],
      email: 'taxvatlawaid@gmail.com',
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '14/7, Eastern Mansion, Lift-14, 67/9, Pioneer Road, Ramna',
        addressLocality: 'Dhaka',
        addressRegion: 'Dhaka Division',
        postalCode: '1000',
        addressCountry: 'BD',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '23.7334',
        longitude: '90.4074',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '15:00',
          closes: '20:00',
        },
      ],
      founder: {
        '@type': 'Person',
        name: 'Hossain Ahmed (Khan)',
        jobTitle: 'Advocate & Tax Consultant',
      },
      areaServed: [
        {
          '@type': 'Country',
          name: 'Bangladesh',
        },
        {
          '@type': 'City',
          name: 'Dhaka',
        },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Legal & Tax Services Bangladesh',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Income Tax Lawyer & Tax Return Consultant Bangladesh' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'VAT & Mushak 9.1 Consultant Bangladesh' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Customs & International Trade Lawyer Bangladesh' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'RJSC Company Registration & Corporate Compliance' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Taxes Appellate Tribunal & CEVAT Appeal Representation' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'High Court Writ Petition Advocate Bangladesh' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Intellectual Property, Trademark & Patent Registration' } },
        ],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://taxvatlawaid.com/#website',
      url: 'https://taxvatlawaid.com',
      name: 'TaxVat LawAid',
      description: 'Strategic Legal Counsel & Trusted Business Protection in Bangladesh',
      inLanguage: ['en-US', 'bn-BD'],
      publisher: {
        '@id': 'https://taxvatlawaid.com/#legalservice',
      },
    },
  ];

  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="font-sans antialiased bg-white text-charcoal-800 selection:bg-champagne-200 selection:text-midnight-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <CustomGavelCursor />
        <FloatingWhatsAppButton />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
