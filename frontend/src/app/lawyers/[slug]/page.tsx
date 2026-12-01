import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { FloatingWhatsAppButton } from '@/components/public/FloatingWhatsAppButton';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicSiteData, fetchPublicTeamMemberBySlug } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await fetchPublicTeamMemberBySlug(slug);

  if (!member) {
    return { title: 'Lawyer Profile Not Found | TaxVat LawAid' };
  }

  const title = `${member.fullName} — ${member.designation} | TaxVat LawAid Bangladesh`;
  const description =
    member.shortDescription ||
    `${member.fullName} is ${member.designation} at TaxVat LawAid, specializing in ${
      member.practiceAreas?.slice(0, 3).join(', ') || 'Tax, VAT & Corporate Law'
    } in Bangladesh. Supreme Court Bar Association. Chamber in Ramna, Dhaka.`;
  const url = `https://taxvatlawaid.com/lawyers/${member.slug}`;

  return {
    title,
    description,
    keywords: [
      member.fullName,
      `${member.fullName} Lawyer Dhaka`,
      `${member.fullName} Supreme Court`,
      member.designation,
      'Tax Lawyer Bangladesh',
      'Corporate Advocate Dhaka',
      'TaxVat LawAid Partners',
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      images: [
        {
          url: member.profilePhoto?.startsWith('http')
            ? member.profilePhoto
            : `https://taxvatlawaid.com${member.profilePhoto || '/images/taxvat-og-preview.png'}`,
          width: 800,
          height: 800,
          alt: member.fullName,
        },
      ],
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [member.profilePhoto || '/images/taxvat-og-preview.png'],
    },
  };
}

export default async function LawyerPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ content, settings, services, navigation }, member] = await Promise.all([
    fetchPublicSiteData(),
    fetchPublicTeamMemberBySlug(slug),
  ]);

  if (!member) {
    notFound();
  }

  // Schema.org Person & LegalService structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `https://taxvatlawaid.com/lawyers/${member.slug}#person`,
    name: member.fullName,
    jobTitle: member.designation,
    worksFor: {
      '@type': 'LegalService',
      '@id': 'https://taxvatlawaid.com/#legalservice',
      name: 'TaxVat LawAid',
      url: 'https://taxvatlawaid.com',
      telephone: '+8801614446444',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '14/7, Eastern Mansion, Lift-14, 67/9, Pioneer Road',
        addressLocality: 'Ramna, Dhaka',
        addressCountry: 'BD',
      },
    },
    description: member.shortDescription || member.biography,
    knowsAbout: member.practiceAreas || [
      'Tax Law',
      'VAT Law',
      'Company Law',
      'Supreme Court Litigation',
    ],
    alumniOf: member.academicQualifications,
    telephone: member.phone || '+8801614446444',
    email: member.email || 'taxvatlawaid@gmail.com',
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://taxvatlawaid.com/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Our Lawyers',
        item: 'https://taxvatlawaid.com/#team',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: member.fullName,
        item: `https://taxvatlawaid.com/lawyers/${member.slug}`,
      },
    ],
  };

  const whatsappHref = `https://wa.me/${(content.contactWhatsapp || '01614446444').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello, I would like to schedule a consultation with ${member.fullName} at TaxVat LawAid.`)}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <SiteHeader content={content} settings={settings} services={services} navigation={navigation} />

      <main className="flex-1">
        {/* Lawyer Hero Banner (Screenshot 1 Visual Identity: Dark Navy #0B1528 with Gold Accents) */}
        <section className="bg-[#0B1528] text-white pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-navy-900 relative overflow-hidden">
          {/* Subtle radial gold glow background */}
          <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-[#C29B38]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-8">
              <Link
                href="/#team"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C29B38] hover:text-[#E4C777] transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to All Lawyers &amp; Team
              </Link>
            </div>

            {/* Profile Hero Header Card */}
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8 lg:gap-12">
              {/* Circular Portrait Frame with Ornamental Gold Gradient Ring */}
              <div className="flex-shrink-0">
                <div className="w-40 h-40 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-full p-1.5 bg-gradient-to-tr from-[#8E6920] via-[#DFBF6A] to-[#694A0E] shadow-2xl">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#070D19] border-4 border-[#0B1528] relative">
                    <img
                      src={member.profilePhoto || '/images/counsel-desk.jpg'}
                      alt={member.fullName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Header Text & Identity Badges */}
              <div className="flex-1 text-center md:text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#C29B38]/10 border border-[#C29B38]/30 text-[#DFBF6A] text-xs font-semibold uppercase tracking-widest">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#DFBF6A]" />
                  <span>{member.designation}</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
                  {member.fullName}
                </h1>

                {member.professionalQualifications && (
                  <p className="text-base sm:text-lg text-[#C29B38] font-medium font-serif">
                    {member.professionalQualifications}
                  </p>
                )}

                {member.academicQualifications && (
                  <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-slate-300">
                    <GraduationCap className="w-4 h-4 text-[#C29B38] flex-shrink-0" />
                    <span>{member.academicQualifications}</span>
                  </div>
                )}

                {member.shortDescription && (
                  <p className="text-sm sm:text-base text-slate-300/90 max-w-3xl leading-relaxed pt-1">
                    {member.shortDescription}
                  </p>
                )}

                {/* Primary Action Buttons */}
                <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-4">
                  <Link
                    href={member.consultationCtaLink || '/booking'}
                    className="inline-flex items-center gap-2.5 bg-[#C29B38] hover:bg-[#D5AE49] text-[#0B1528] font-bold px-6 py-3 rounded text-sm transition shadow-lg shadow-[#C29B38]/20"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{member.consultationCtaText || 'Schedule Consultation'}</span>
                  </Link>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#128C7E] hover:bg-[#075E54] text-white font-medium px-5 py-3 rounded text-sm transition shadow"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Chamber</span>
                  </a>

                  {member.phone && (
                    <a
                      href={`tel:${member.phone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center gap-2 border border-slate-700 hover:border-[#C29B38] text-slate-200 hover:text-white font-medium px-4 py-3 rounded text-sm transition bg-slate-900/40"
                    >
                      <Phone className="w-4 h-4 text-[#C29B38]" />
                      <span>{member.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Profile Details Grid */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              {/* Left Column: Biography & Practice Areas */}
              <div className="lg:col-span-8 space-y-8">
                {/* Detailed Biography Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#987627] mb-3">
                    <UserCheck className="w-4 h-4" />
                    <span>Professional Background &amp; Leadership</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 mb-4">
                    About {member.fullName}
                  </h2>
                  <div className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-line space-y-4">
                    {member.biography || member.shortDescription}
                  </div>
                </div>

                {/* Practice Areas / Specialisations */}
                {member.practiceAreas && member.practiceAreas.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#987627] mb-3">
                      <Scale className="w-4 h-4" />
                      <span>Legal Practice Mandates</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-slate-900 mb-6">
                      Core Areas of Specialisation
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {member.practiceAreas.map((area, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 hover:border-[#C29B38]/50 transition"
                        >
                          <CheckCircle2 className="w-5 h-5 text-[#987627] flex-shrink-0 mt-0.5" />
                          <span className="text-sm font-medium text-slate-800">{area}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Achievements & Case Representation */}
                {member.achievements && member.achievements.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#987627] mb-3">
                      <Award className="w-4 h-4" />
                      <span>Milestones &amp; Case Representation</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-slate-900 mb-5">
                      Key Career Achievements
                    </h3>
                    <ul className="space-y-3">
                      {member.achievements.map((ach, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#C29B38]/15 text-[#8E6920] font-bold text-xs flex-shrink-0 mt-0.5">
                            ✓
                          </span>
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right Sidebar: Professional Standing, Memberships, Chamber Contact */}
              <div className="lg:col-span-4 space-y-6">
                {/* Chamber Standing & Credentials Card */}
                <div className="bg-[#0B1528] text-white rounded-xl border border-navy-800 p-6 shadow-md space-y-5">
                  <div className="border-b border-slate-700/60 pb-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-[#DFBF6A]">
                      Professional Standing
                    </div>
                    <div className="font-serif text-lg font-semibold text-white mt-1">
                      {member.designation}
                    </div>
                  </div>

                  {member.experience && (
                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-[#C29B38] flex-shrink-0 mt-1" />
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-400">Experience</div>
                        <div className="text-sm font-semibold text-slate-200">{member.experience}</div>
                      </div>
                    </div>
                  )}

                  {member.professionalQualifications && (
                    <div className="flex items-start gap-3">
                      <Award className="w-4 h-4 text-[#C29B38] flex-shrink-0 mt-1" />
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-400">Qualifications</div>
                        <div className="text-sm font-semibold text-slate-200">{member.professionalQualifications}</div>
                      </div>
                    </div>
                  )}

                  {member.academicQualifications && (
                    <div className="flex items-start gap-3">
                      <GraduationCap className="w-4 h-4 text-[#C29B38] flex-shrink-0 mt-1" />
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-400">Education</div>
                        <div className="text-sm font-semibold text-slate-200">{member.academicQualifications}</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Professional Memberships Card */}
                {member.memberships && member.memberships.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#987627]">
                      <BookOpen className="w-4 h-4" />
                      <span>Bar &amp; Institutional Memberships</span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-slate-900">
                      Affiliations &amp; Credentials
                    </h4>
                    <ul className="space-y-2.5">
                      {member.memberships.map((m, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C29B38] flex-shrink-0 mt-1.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Contact & Consultation Scheduling Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#987627]">
                    Chamber Desk Direct
                  </div>
                  <h4 className="font-serif text-lg font-bold text-slate-900">
                    Consultation &amp; Inquiries
                  </h4>
                  <div className="space-y-3 text-sm text-slate-600">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#987627] flex-shrink-0 mt-0.5" />
                      <span>14/7 Eastern Mansion, Lift-14, 67/9 Pioneer Road, Ramna, Dhaka - 1000</span>
                    </div>

                    {member.phone && (
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#987627] flex-shrink-0" />
                        <a href={`tel:${member.phone.replace(/[^0-9+]/g, '')}`} className="hover:text-[#987627] font-medium">
                          {member.phone}
                        </a>
                      </div>
                    )}

                    {member.email && (
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 text-[#987627] flex-shrink-0" />
                        <a href={`mailto:${member.email}`} className="hover:text-[#987627] truncate">
                          {member.email}
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <Link
                      href={member.consultationCtaLink || '/booking'}
                      className="w-full flex items-center justify-center gap-2 bg-[#0B1528] hover:bg-[#152542] text-white font-bold py-3 px-4 rounded-lg text-xs uppercase tracking-wider transition"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#DFBF6A]" />
                      <span>Reserve Appointment</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter content={content} services={services} />
      <FloatingWhatsAppButton />
    </div>
  );
}
