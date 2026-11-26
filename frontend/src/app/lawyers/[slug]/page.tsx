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
    } in Bangladesh.`;
  const url = `https://taxvatlawaid.com/lawyers/${member.slug}`;

  return {
    title,
    description,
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
  const [{ content, settings, services }, member] = await Promise.all([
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
    name: member.fullName,
    jobTitle: member.designation,
    worksFor: {
      '@type': 'LegalService',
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

  const whatsappHref = `https://wa.me/${(content.contactWhatsapp || '01614446444').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello, I would like to schedule a consultation with ${member.fullName} at TaxVat LawAid.`)}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader content={content} settings={settings} services={services} />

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
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Title & Headline Info */}
              <div className="flex-1 text-center md:text-left space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C29B38]/15 border border-[#C29B38]/40 text-[#E7C875] text-xs font-bold tracking-widest uppercase">
                  <Scale className="w-3.5 h-3.5" />
                  {member.designation}
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
                  {member.fullName}
                </h1>

                {member.professionalQualifications && (
                  <p className="text-base sm:text-lg font-sans text-slate-200 font-medium">
                    {member.professionalQualifications}
                  </p>
                )}

                {member.academicQualifications && (
                  <p className="text-xs sm:text-sm font-sans text-slate-300 font-light flex items-center justify-center md:justify-start gap-2">
                    <GraduationCap className="w-4 h-4 text-[#C29B38] shrink-0" />
                    <span>{member.academicQualifications}</span>
                  </p>
                )}

                {member.shortDescription && (
                  <p className="pt-2 text-sm sm:text-base text-slate-300/90 leading-relaxed font-light max-w-3xl">
                    {member.shortDescription}
                  </p>
                )}

                {/* Primary Action Buttons */}
                <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Link
                    href={member.consultationCtaLink || '/booking'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#9B772A] to-[#C29B38] hover:from-[#A8822F] hover:to-[#D1AA44] text-navy-950 font-bold text-sm shadow-lg hover:shadow-xl transition"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{member.consultationCtaText || 'Book a Consultation'}</span>
                  </Link>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm shadow transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Chamber Desk</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content Body */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {/* Left Column: Biography, Practice Areas, Qualifications & Achievements */}
              <div className="lg:col-span-2 space-y-10">
                {/* Practice Areas */}
                {member.practiceAreas && member.practiceAreas.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-100">
                      <ShieldCheck className="w-5 h-5 text-[#9B772A]" />
                      <h2 className="text-lg sm:text-xl font-serif font-bold text-navy-900">
                        Practice Specialisations &amp; Core Mandates
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {member.practiceAreas.map((area, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/80 transition"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-xs sm:text-sm font-semibold text-slate-800">
                            {area}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Biography */}
                {member.biography && (
                  <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-100">
                      <BookOpen className="w-5 h-5 text-[#9B772A]" />
                      <h2 className="text-lg sm:text-xl font-serif font-bold text-navy-900">
                        Professional Background &amp; Profile
                      </h2>
                    </div>

                    <div className="text-sm sm:text-base text-slate-700 leading-relaxed font-light space-y-4 whitespace-pre-line">
                      {member.biography}
                    </div>
                  </div>
                )}

                {/* Achievements & Landmark Cases */}
                {member.achievements && member.achievements.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-100">
                      <Award className="w-5 h-5 text-[#9B772A]" />
                      <h2 className="text-lg sm:text-xl font-serif font-bold text-navy-900">
                        Landmark Representations &amp; Key Milestones
                      </h2>
                    </div>

                    <ul className="space-y-3">
                      {member.achievements.map((ach, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                          <span className="w-2 h-2 rounded-full bg-[#C29B38] mt-2 shrink-0" />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Bar Memberships */}
                {member.memberships && member.memberships.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-100">
                      <UserCheck className="w-5 h-5 text-[#9B772A]" />
                      <h2 className="text-lg sm:text-xl font-serif font-bold text-navy-900">
                        Bar Memberships &amp; Court Admissions
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {member.memberships.map((m, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 bg-navy-50 text-navy-900 border border-navy-100 rounded-lg text-xs font-semibold"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Appointment Desk Card & Contact Info */}
              <div className="space-y-6">
                <div className="bg-[#0B1528] rounded-2xl p-6 text-white border border-navy-800 shadow-xl sticky top-24">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#C29B38] block mb-2">
                    CONFIDENTIAL CONSULTATION
                  </span>

                  <h3 className="text-xl font-serif font-bold text-white mb-2">
                    Consult with {member.fullName.split(' ')[0]} {member.fullName.split(' ')[1] || ''}
                  </h3>

                  <p className="text-xs text-slate-300 font-light leading-relaxed mb-6">
                    Schedule an in-person chamber consultation at Eastern Mansion, Ramna, Dhaka, or connect via confidential Video Call / Phone.
                  </p>

                  <div className="space-y-3 pb-6 border-b border-navy-800 text-xs text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#C29B38] shrink-0" />
                      <span>Sun – Thu: 3:00 PM – 8:00 PM (BST)</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-[#C29B38] shrink-0" />
                      <span>Eastern Mansion, Lift-14, Pioneer Rd, Ramna</span>
                    </div>

                    {member.phone && (
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#C29B38] shrink-0" />
                        <span>{member.phone}</span>
                      </div>
                    )}

                    {member.email && (
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 text-[#C29B38] shrink-0" />
                        <span>{member.email}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 space-y-3">
                    <Link
                      href={member.consultationCtaLink || '/booking'}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#9B772A] to-[#C29B38] hover:from-[#A8822F] hover:to-[#D1AA44] text-navy-950 font-bold text-xs uppercase tracking-wider shadow transition"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Chamber Appointment</span>
                    </Link>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Instant WhatsApp Dispatch</span>
                    </a>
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
