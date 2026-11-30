import type { Metadata } from 'next';
import Script from 'next/script';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { CustomGavelCursor } from '@/components/public/CustomGavelCursor';
import { FloatingWhatsAppButton } from '@/components/public/FloatingWhatsAppButton';
import { ScrollProgressBar } from '@/components/public/ScrollProgressBar';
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
    'Integrated legal, income tax, VAT, customs, RJSC company compliance, intellectual property, and litigation counsel in Bangladesh. Chamber in Ramna, Dhaka. Advocate Hossain Ahmed (Khan). Phone: +880 1614-446444.',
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
    'Tax Consultant Bangladesh',
    'Tax Consultant in Dhaka',
    'Income Tax Lawyer Bangladesh',
    'Income Tax Consultant Dhaka',
    'VAT Consultant Bangladesh',
    'VAT Lawyer Bangladesh',
    'VAT & Mushak 9.1 Consultant',
    'Corporate Tax Lawyer Bangladesh',
    'RJSC Company Registration Bangladesh',
    'RJSC Company Compliance',
    'Customs Lawyer Bangladesh',
    'Taxes Appellate Tribunal Bangladesh',
    'High Court Writ Lawyer Bangladesh',
    'Intellectual Property Lawyer Bangladesh',
    'Legal Consultant Dhaka',
    'Corporate Legal Advisory Dhaka',
    'Hossain Ahmed Khan Advocate',
    'TaxVat LawAid',
    'TaxAid',
    'ট্যাক্স কনসালটেন্ট বাংলাদেশ',
    'আয়কর আইনজীবী ঢাকা',
    'ভ্যাট পরামর্শক বাংলাদেশ',
    'কাস্টমস আইনজীবী বাংলাদেশ',
    'কোম্পানি রেজিস্ট্রেশন আরজেএসসি',
    'হাইকোর্ট রিট পিটিশন আইনজীবী',
  ],
  alternates: {
    canonical: 'https://taxvatlawaid.com',
    languages: {
      'en-US': 'https://taxvatlawaid.com',
      'bn-BD': 'https://taxvatlawaid.com',
      'x-default': 'https://taxvatlawaid.com',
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
  verification: {
    google: 'AnefbMaJA-XHJfr5kHd_2RdfMwIH4B5UpBUEomtaYKo',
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
      '@type': ['LegalService', 'ProfessionalService'],
      '@id': 'https://taxvatlawaid.com/#legalservice',
      name: 'TaxVat LawAid',
      alternateName: ['TaxAid', 'ট্যাক্সভ্যাট ল-এইড', 'TaxVat Law Aid Chambers'],
      url: 'https://taxvatlawaid.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://taxvatlawaid.com/images/taxvat-logo.svg',
        width: '512',
        height: '512',
      },
      image: [
        'https://taxvatlawaid.com/images/taxvat-og-preview.png',
        'https://taxvatlawaid.com/images/about-chamber.jpg',
        'https://taxvatlawaid.com/images/hero-chamber.jpg',
      ],
      description:
        'Leading integrated legal and taxation chamber in Bangladesh providing comprehensive direct income tax, VAT & Mushak 9.1 compliance, customs classification, RJSC company formation, intellectual property, Appellate Tribunal representation, and High Court writ litigation.',
      telephone: ['+8801614446444', '+8801343226633'],
      email: 'taxvatlawaid@gmail.com',
      priceRange: '$$',
      currenciesAccepted: 'BDT, USD',
      paymentAccepted: 'Cash, Bank Transfer, bKash, Nagad',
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
        latitude: 23.7334,
        longitude: 90.4074,
      },
      hasMap: 'https://maps.google.com/?q=23.7334,90.4074',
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
        jobTitle: 'Lead Counsel & Advocate, Supreme Court of Bangladesh',
        honorificPrefix: 'Advocate',
        description: 'Advocate & Tax Consultant with specialized mastery in Income Tax, VAT, Customs, and Corporate Law.',
        alumniOf: 'Dhaka University',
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
        {
          '@type': 'AdministrativeArea',
          name: 'Chittagong',
        },
        {
          '@type': 'AdministrativeArea',
          name: 'Sylhet',
        },
      ],
      sameAs: [
        'https://www.facebook.com/taxvatlawaid',
        'https://www.linkedin.com/company/taxvatlawaid',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Tax, VAT, Customs & Corporate Legal Services Bangladesh',
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Income Tax Advisory & Tax Return Assessment Bangladesh',
              description: 'Corporate and personal income tax return filing, audits, penalty relief, and tax assessments under Income Tax Act 2023.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'VAT & Mushak 9.1 Compliance Advisory Bangladesh',
              description: 'Value Added Tax registration, monthly Mushak 9.1 returns, input tax rebate, VAT audit defense, and VDS compliance.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Customs, Bond & International Trade Legal Representation',
              description: 'Customs valuation disputes, HS Code classification, bond commissionerate approvals, and port clearance advocacy.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'RJSC Company Registration & Corporate Compliance',
              description: 'Private limited company incorporation, partnership firm registration, annual statutory return filings, and share transfers.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Taxes Appellate Tribunal & CEVAT Appeal Litigation',
              description: 'Statutory appellate disputes, hearings, and stay petitions before Taxes Appellate Tribunal and CEVAT.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'High Court Division Writ Petitions & Constitutional Litigation',
              description: 'Constitutional writ litigation challenging arbitrary administrative notices, customs confiscations, and tax demands.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Intellectual Property, Trademark & Patent Registration',
              description: 'Trademark search, filing, opposition, patent registration, copyright protection, and anti-counterfeiting enforcement in Bangladesh.',
            },
          },
        ],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': 'https://taxvatlawaid.com/#organization',
      name: 'TaxVat LawAid',
      legalName: 'TaxVat LawAid',
      alternateName: 'TaxAid',
      url: 'https://taxvatlawaid.com',
      logo: 'https://taxvatlawaid.com/images/taxvat-logo.svg',
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+880-1614-446444',
          contactType: 'customer service',
          areaServed: 'BD',
          availableLanguage: ['English', 'Bengali'],
        },
        {
          '@type': 'ContactPoint',
          telephone: '+880-1343-226633',
          contactType: 'emergency desk',
          areaServed: 'BD',
          availableLanguage: ['English', 'Bengali'],
        },
      ],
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
        '@id': 'https://taxvatlawaid.com/#organization',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://taxvatlawaid.com/services?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <head>
        {/* Google Tag Manager */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-W5LM6PMK"
        />
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-white text-charcoal-800 selection:bg-champagne-200 selection:text-midnight-900">
        {/* Google Tag Manager (noscript fallback) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W5LM6PMK"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <CustomGavelCursor />
        <ScrollProgressBar />
        <FloatingWhatsAppButton />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
