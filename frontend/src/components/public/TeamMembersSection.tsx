'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Scale } from 'lucide-react';
import { TeamMemberItem } from '@/types';

interface TeamMembersSectionProps {
  members?: TeamMemberItem[];
}

export function TeamMembersSection({ members = [] }: TeamMembersSectionProps) {
  const publishedMembers = members.filter((m) => m.isPublished !== false);

  if (publishedMembers.length === 0) {
    return null;
  }

  return (
    <section
      id="team"
      className="relative py-20 lg:py-28 bg-[#0B1528] text-white overflow-hidden border-t border-b border-navy-900/60"
    >
      {/* Subtle background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[#C29B38]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header matching Screenshot 1 */}
        <div className="max-w-3xl mb-14 lg:mb-18">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="text-sm font-bold tracking-[0.2em] uppercase text-[#C29B38] font-sans flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-[#C29B38]" />
              OUR LAWYERS
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal text-white tracking-tight leading-[1.15]">
            A team that prioritises your success.
          </h2>

          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed font-sans max-w-2xl font-light">
            Dedicated professionals delivering tailored, strategic solutions — building lasting partnerships based on trust and excellence.
          </p>
        </div>

        {/* 5 Lawyer Circular Portrait Cards Grid (Exact visual match with Screenshot 1) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-10 gap-x-6 sm:gap-x-8 lg:gap-x-10 items-start justify-center">
          {publishedMembers.map((member) => (
            <Link
              key={member._id || member.slug}
              href={`/lawyers/${member.slug}`}
              className="group flex flex-col items-center text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 focus:outline-none"
            >
              {/* Circular Portrait Frame with Ornamental Gold Gradient Ring */}
              <div className="relative mb-5">
                <div className="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full p-1 bg-gradient-to-tr from-[#8E6920] via-[#DFBF6A] to-[#694A0E] shadow-xl group-hover:shadow-[0_0_24px_rgba(218,175,70,0.35)] transition duration-300">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#070D19] border-2 border-[#0B1528] relative">
                    <img
                      src={member.profilePhoto || '/images/counsel-desk.jpg'}
                      alt={member.fullName}
                      className="w-full h-full object-cover group-hover:scale-108 transition duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images/counsel-desk.jpg';
                      }}
                    />
                  </div>
                </div>

                {/* Corner hover link indicator */}
                <div className="absolute -bottom-1 right-1 w-7 h-7 rounded-full bg-[#C29B38] text-navy-950 flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition duration-300 translate-y-1 group-hover:translate-y-0">
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>

              {/* Designation in Gold tracking uppercase */}
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase text-[#C29B38] mb-1.5 transition group-hover:text-[#E2C77A]">
                {member.designation}
              </span>

              {/* Lawyer Name in White Bold Serif */}
              <h3 className="text-base sm:text-lg font-serif font-bold text-white group-hover:text-gold-200 transition duration-200 leading-snug">
                {member.fullName}
              </h3>

              {/* Professional Qualification / Supreme Court subtitle */}
              {member.professionalQualifications && (
                <p className="mt-1 text-xs text-slate-300/80 font-sans font-light leading-relaxed max-w-[200px]">
                  {member.professionalQualifications}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
