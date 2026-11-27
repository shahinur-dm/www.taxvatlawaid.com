import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { TeamMember } from '../models/TeamMember';
import { AppError } from '../utils/appError';

export const INITIAL_TEAM_MEMBERS = [
  {
    fullName: 'Barrister Md. Bodruddoza',
    slug: 'barrister-md-bodruddoza',
    designation: 'Managing Partner',
    profilePhoto: '/images/lawyer-1.png',
    professionalQualifications: 'Senior Advocate, Supreme Court of Bangladesh',
    academicQualifications: 'Barrister-at-Law (Lincoln’s Inn), LL.B. (Hons) UK, LL.M.',
    shortDescription:
      'Over 25 years of high-stakes appellate litigation, corporate restructuring, constitutional writs, and complex cross-border commercial disputes.',
    biography:
      'Barrister Md. Bodruddoza is the Managing Partner of TaxVat LawAid. With over two decades of experience before the High Court Division and Appellate Division of the Supreme Court of Bangladesh, he provides authoritative leadership in corporate dispute resolution, commercial arbitration, and regulatory litigation.',
    practiceAreas: [
      'High Court Division Litigation',
      'Constitutional Writ Petitions',
      'Corporate Governance & Mergers',
      'Banking & Commercial Arbitration',
    ],
    experience: '25+ Years of Supreme Court & Appellate Practice',
    memberships: [
      'Supreme Court Bar Association (SCBA)',
      'Dhaka Bar Association',
      'Honourable Society of Lincoln’s Inn, UK',
    ],
    achievements: [
      'Senior Advocate, Supreme Court of Bangladesh',
      'Lead Counsel in 100+ Reported Landmark Judgments',
      'Senior Arbitrator in Cross-Border Trade & Shipping Disputes',
    ],
    email: 'bodruddoza@taxvatlawaid.com',
    phone: '+880 1614-446444',
    consultationCtaText: 'Request Consultation with Barrister Bodruddoza',
    consultationCtaLink: '/booking',
    displayOrder: 1,
    isFeatured: true,
    isPublished: true,
  },
  {
    fullName: 'Zibon Nesa Mukti',
    slug: 'zibon-nesa-mukti',
    designation: 'Partner',
    profilePhoto: '/images/lawyer-2.png',
    professionalQualifications: 'Advocate, Supreme Court of Bangladesh',
    academicQualifications: 'B.A. (Hon’s), M.A., LL.B., LL.M. (Dhaka University)',
    shortDescription:
      'Specialist in corporate revenue advisory, income tax appellate representation, RJSC compliance, and corporate transaction vetting.',
    biography:
      'Advocate Zibon Nesa Mukti is a distinguished Partner focusing on revenue disputes, taxes appellate tribunal litigation, and multinational entity compliance. She counsels major industrial manufacturers, trading houses, and financial institutions on statutory direct and indirect taxation.',
    practiceAreas: [
      'Corporate Income Tax Advisory & Audits',
      'Taxes Appellate Tribunal Practice',
      'RJSC Entity Incorporations & Governance',
      'Commercial Property & Contract Vetting',
    ],
    experience: '18+ Years of Specialized Tax & Civil Practice',
    memberships: [
      'Supreme Court Bar Association (SCBA)',
      'Dhaka Taxes Bar Association',
      'Bangladesh Women Lawyers Association',
    ],
    achievements: [
      'Appellate Counsel before Taxes Appellate Tribunal',
      'Advisor to Leading Ready-Made Garments (RMG) Exporters',
      'Specialist in NBR Alternate Dispute Resolution (ADR)',
    ],
    email: 'mukti@taxvatlawaid.com',
    phone: '+880 1614-446444',
    consultationCtaText: 'Schedule Consultation with Advocate Mukti',
    consultationCtaLink: '/booking',
    displayOrder: 2,
    isFeatured: true,
    isPublished: true,
  },
  {
    fullName: 'Kazi Zawad Bodruddoza',
    slug: 'kazi-zawad-bodruddoza',
    designation: 'Partner',
    profilePhoto: '/images/lawyer-3.png',
    professionalQualifications: 'Barrister | Advocate | ACIArb',
    academicQualifications: 'Barrister-at-Law, LL.B. (Hons) London, Associate CIArb',
    shortDescription:
      'Focusing on international trade law, customs classification, international commercial arbitration, and intellectual property enforcement.',
    biography:
      'Kazi Zawad Bodruddoza is an international commercial lawyer and Associate of the Chartered Institute of Arbitrators (ACIArb). He advises overseas investors, digital commerce startups, and maritime importers on customs valuation, bilateral investment treaties, and intellectual property portfolio management.',
    practiceAreas: [
      'Customs & International Trade Advisory',
      'Commercial Arbitration (CIArb)',
      'Trademarks, Patents & IP Litigation',
      'Foreign Direct Investment & BIDA Approvals',
    ],
    experience: '12+ Years of Cross-Border & Commercial Practice',
    memberships: [
      'Chartered Institute of Arbitrators (CIArb, UK)',
      'Supreme Court Bar Association (SCBA)',
      'International Bar Association (IBA)',
    ],
    achievements: [
      'Counsel in High Court Customs Benchmark Cases',
      'Accredited Associate Arbitrator (ACIArb)',
      'Advisor on Tech Startup Equity & IP Structuring',
    ],
    email: 'zawad@taxvatlawaid.com',
    phone: '+880 1614-446444',
    consultationCtaText: 'Consult Barrister Kazi Zawad',
    consultationCtaLink: '/booking',
    displayOrder: 3,
    isFeatured: true,
    isPublished: true,
  },
  {
    fullName: 'Md. Shahidul Islam',
    slug: 'md-shahidul-islam',
    designation: 'Sr. Associate',
    profilePhoto: '/images/lawyer-4.png',
    professionalQualifications: 'Advocate, Supreme Court of Bangladesh',
    academicQualifications: 'LL.B. (Hons), LL.M.',
    shortDescription:
      'Dedicated statutory litigator specializing in VAT Commissionerate disputes, customs assessments, and company bench applications.',
    biography:
      'Advocate Md. Shahidul Islam manages statutory dispute representation across VAT Commissionerates, Customs, Excise & VAT Appellate Tribunal (CEVAT), and the High Court Division. He has represented diverse manufacturing and service conglomerates in value-added tax audits and duty drawback claims.',
    practiceAreas: [
      'VAT & Supplementary Duty Dispute Resolution',
      'Customs Tribunal Representation (CEVAT)',
      'Company Bench Matter Applications',
      'Banking Loan Recovery & Cheque Dishonor (NI Act)',
    ],
    experience: '14+ Years of Revenue & Civil Litigation',
    memberships: [
      'Supreme Court Bar Association (SCBA)',
      'Dhaka Bar Association',
      'Customs & VAT Bar Association',
    ],
    achievements: [
      'Successful CEVAT Appellate Stay & Quashment Petitions',
      'Advisory to Pharmaceutical & Infrastructure Contractors',
    ],
    email: 'shahidul@taxvatlawaid.com',
    phone: '+880 1614-446444',
    consultationCtaText: 'Book with Advocate Shahidul Islam',
    consultationCtaLink: '/booking',
    displayOrder: 4,
    isFeatured: true,
    isPublished: true,
  },
  {
    fullName: 'Md. Azharul Islam Chowdhury',
    slug: 'md-azharul-islam-chowdhury',
    designation: 'Sr. Associate',
    profilePhoto: '/images/lawyer-5.png',
    professionalQualifications: 'Advocate, Supreme Court of Bangladesh',
    academicQualifications: 'LL.B. (Hons), LL.M.',
    shortDescription:
      'Expert in corporate regulatory filings, labor law compliance, industrial licensing, and corporate secretarial governance.',
    biography:
      'Advocate Md. Azharul Islam Chowdhury leads corporate compliance, joint venture documentation, and trade licensing at TaxVat LawAid. He assists foreign and local enterprises through RJSC annual returns, BIDA work permit processing, and factory compliance inspections.',
    practiceAreas: [
      'RJSC Secretarial & Statutory Audits',
      'Labor Law & Factory Compliance (DIFE)',
      'Trade Licencing, Fire & DoE Clearances',
      'Commercial Contract Drafting & NDAs',
    ],
    experience: '11+ Years of Corporate & Regulatory Practice',
    memberships: [
      'Supreme Court Bar Association (SCBA)',
      'Dhaka Bar Association',
    ],
    achievements: [
      'Supervised 300+ Company Formations & Annual Compliances',
      'Corporate Counsel to Fast-Moving Consumer Goods (FMCG) Brands',
    ],
    email: 'azharul@taxvatlawaid.com',
    phone: '+880 1614-446444',
    consultationCtaText: 'Book with Advocate Azharul Islam',
    consultationCtaLink: '/booking',
    displayOrder: 5,
    isFeatured: true,
    isPublished: true,
  },
];

// Helper: Save Base64 Image
function saveBase64Image(base64Str: string, prefix = 'lawyer'): string {
  const matches = base64Str.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!matches) {
    if (base64Str.startsWith('/uploads/') || base64Str.startsWith('/images/') || base64Str.startsWith('http')) {
      return base64Str;
    }
    throw new AppError('Invalid image data format. Expected Base64 data URL.', 400);
  }

  const rawSubtype = matches[1].toLowerCase();
  let ext = 'jpg';
  if (rawSubtype.includes('png')) ext = 'png';
  else if (rawSubtype.includes('webp')) ext = 'webp';
  else if (rawSubtype.includes('svg')) ext = 'svg';

  const buffer = Buffer.from(matches[2], 'base64');
  const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;

  const frontendUploadDir = path.resolve(process.cwd(), '../frontend/public/uploads');
  const backendUploadDir = path.resolve(process.cwd(), 'public/uploads');
  const landingUploadDir = path.resolve(process.cwd(), '../../www.taxvatlawaid.com.landingpage/public/uploads');

  for (const dir of [frontendUploadDir, backendUploadDir, landingUploadDir]) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, fileName), buffer);
    } catch {
      // Ignored for directories outside current workspace
    }
  }

  return `/uploads/${fileName}`;
}

// Helper: Generate URL-safe slug
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export async function getPublicTeamMembers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Seed default team if empty
    const count = await TeamMember.countDocuments();
    if (count === 0) {
      await TeamMember.insertMany(INITIAL_TEAM_MEMBERS);
    }

    const rawMembers: any[] = await TeamMember.find({ isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const members = rawMembers.map((member, idx) => {
      let photo = member.profilePhoto;
      if (member.photoData) {
        photo = `/api/team/photo/${member._id}`;
      } else if (!photo || photo.startsWith('/uploads/')) {
        photo = `/images/lawyer-${(idx % 5) + 1}.png`;
      }
      const { photoData, ...rest } = member;
      return {
        ...rest,
        profilePhoto: photo,
      };
    });

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicTeamMemberBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slugStr = String(req.params.slug || '').toLowerCase();
    let member: any = await TeamMember.findOne({ slug: slugStr, isPublished: true }).lean();

    if (!member) {
      // Try seeding if empty
      const count = await TeamMember.countDocuments();
      if (count === 0) {
        await TeamMember.insertMany(INITIAL_TEAM_MEMBERS);
        member = await TeamMember.findOne({ slug: slugStr, isPublished: true }).lean();
      }
    }

    if (!member) {
      return next(new AppError('Lawyer / Team Member portfolio not found.', 404));
    }

    let photo = member.profilePhoto;
    if (member.photoData) {
      photo = `/api/team/photo/${member._id}`;
    } else if (!photo || photo.startsWith('/uploads/')) {
      photo = `/images/lawyer-1.png`;
    }
    const { photoData, ...cleanMember } = member;
    cleanMember.profilePhoto = photo;

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: cleanMember,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminTeamMembers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const count = await TeamMember.countDocuments();
    if (count === 0) {
      await TeamMember.insertMany(INITIAL_TEAM_MEMBERS);
    }

    const { search, status } = req.query as { search?: string; status?: string };
    const query: Record<string, unknown> = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { fullName: regex },
        { designation: regex },
        { professionalQualifications: regex },
        { practiceAreas: regex },
      ];
    }

    if (status === 'published') query.isPublished = true;
    else if (status === 'draft') query.isPublished = false;

    const rawMembers: any[] = await TeamMember.find(query)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const members = rawMembers.map((member, idx) => {
      let photo = member.profilePhoto;
      if (member.photoData) {
        photo = `/api/team/photo/${member._id}`;
      } else if (!photo || photo.startsWith('/uploads/')) {
        photo = `/images/lawyer-${(idx % 5) + 1}.png`;
      }
      const { photoData, ...rest } = member;
      return {
        ...rest,
        profilePhoto: photo,
      };
    });

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminTeamMemberById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const member = await TeamMember.findById(req.params.id);
    if (!member) {
      return next(new AppError('Team member not found', 404));
    }
    res.status(200).json({
      success: true,
      data: member,
    });
  } catch (err) {
    next(err);
  }
}

export async function createTeamMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body;
    if (!data.fullName || !data.designation) {
      return next(new AppError('Full name and designation are required.', 400));
    }

    // Slug calculation
    let slug = data.slug ? slugify(data.slug) : slugify(data.fullName);
    if (!slug) slug = `lawyer-${Date.now()}`;

    // Ensure slug unique
    let finalSlug = slug;
    let counter = 1;
    while (await TeamMember.findOne({ slug: finalSlug })) {
      finalSlug = `${slug}-${counter++}`;
    }

    // Image handling
    let profilePhoto = data.profilePhoto || '/images/counsel-desk.jpg';
    let photoData = '';
    let photoMimeType = 'image/jpeg';
    if (data.profilePhoto && data.profilePhoto.startsWith('data:image/')) {
      photoData = data.profilePhoto;
      const matches = data.profilePhoto.match(/^data:([a-zA-Z0-9/+.-]+);base64,/);
      if (matches) photoMimeType = matches[1];
      try {
        saveBase64Image(data.profilePhoto, `lawyer-${finalSlug}`);
      } catch {}
    }

    // Parse array fields if passed as comma-separated or JSON strings
    const parseArray = (val: unknown): string[] => {
      if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
      if (typeof val === 'string') {
        return val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [];
    };

    const newMember = await TeamMember.create({
      ...data,
      slug: finalSlug,
      profilePhoto: photoData ? `/api/team/photo/${finalSlug}?v=${Date.now()}` : profilePhoto,
      photoData,
      photoMimeType,
      practiceAreas: parseArray(data.practiceAreas),
      memberships: parseArray(data.memberships),
      achievements: parseArray(data.achievements),
      displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
      isPublished: data.isPublished !== false,
      isFeatured: data.isFeatured !== false,
    });

    if (photoData) {
      newMember.profilePhoto = `/api/team/photo/${newMember._id}?v=${Date.now()}`;
      await newMember.save();
    }

    res.status(201).json({
      success: true,
      message: 'Team member added successfully.',
      data: newMember,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateTeamMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body;

    const existing = await TeamMember.findById(id);
    if (!existing) {
      return next(new AppError('Team member not found', 404));
    }

    // If slug changed, verify uniqueness
    if (data.slug && data.slug !== existing.slug) {
      const cleanSlug = slugify(data.slug);
      const conflict = await TeamMember.findOne({ slug: cleanSlug, _id: { $ne: id } });
      if (conflict) {
        return next(new AppError('A team member with this URL slug already exists.', 400));
      }
      data.slug = cleanSlug;
    }

    // Handle new base64 image
    if (data.profilePhoto && data.profilePhoto.startsWith('data:image/')) {
      data.photoData = data.profilePhoto;
      const matches = data.profilePhoto.match(/^data:([a-zA-Z0-9/+.-]+);base64,/);
      data.photoMimeType = matches ? matches[1] : 'image/jpeg';
      data.profilePhoto = `/api/team/photo/${id}?v=${Date.now()}`;
      try {
        saveBase64Image(data.photoData, `lawyer-${existing.slug}`);
      } catch {}
    } else {
      delete data.photoData;
      delete data.photoMimeType;
      if (!data.profilePhoto && existing.profilePhoto) {
        data.profilePhoto = existing.profilePhoto;
      }
    }

    const parseArray = (val: unknown): string[] => {
      if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
      if (typeof val === 'string') {
        return val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [];
    };

    if (data.practiceAreas !== undefined) data.practiceAreas = parseArray(data.practiceAreas);
    if (data.memberships !== undefined) data.memberships = parseArray(data.memberships);
    if (data.achievements !== undefined) data.achievements = parseArray(data.achievements);

    const updated = await TeamMember.findByIdAndUpdate(id, { $set: data }, { new: true });

    res.status(200).json({
      success: true,
      message: 'Team member updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicTeamMemberPhoto(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = String(idParam || '');
    let member: any = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      member = await TeamMember.findById(id).lean();
    }
    if (!member) {
      member = await TeamMember.findOne({ slug: id.toLowerCase() }).lean();
    }

    if (member?.photoData && typeof member.photoData === 'string' && member.photoData.startsWith('data:image/')) {
      const matches = member.photoData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        res.status(200).send(buffer);
        return;
      }
    }

    const fallback =
      member?.profilePhoto && !member.profilePhoto.startsWith('/uploads/')
        ? member.profilePhoto
        : '/images/lawyer-1.png';
    res.redirect(302, fallback);
  } catch (err) {
    next(err);
  }
}

export async function deleteTeamMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await TeamMember.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Team member not found', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Team member removed successfully.',
    });
  } catch (err) {
    next(err);
  }
}
