import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Article, ARTICLE_CATEGORIES } from '../models/Article';
import { BlogCategory, BlogMeta } from '../models/BlogCategory';
import { AppError } from '../utils/appError';
import {
  computeSeoScore,
  estimateReadingTimeMinutes,
  extractBangladeshLegalKeywords,
  generateMetaDescriptionSuggestion,
  generateSeoTitleSuggestion,
  toCleanSeoSlug,
} from '../utils/seoHelper';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const INITIAL_DEMO_BLOG_POSTS = [
  {
    title: 'Preparing for Tax, VAT & Customs Appellate Tribunal Hearings',
    slug: 'preparing-tax-vat-customs-appellate-tribunal-hearings',
    category: 'Legal Guidelines',
    summary:
      'Step-by-step procedural guidance for compiling statutory appeal grounds, evidence books, stay petitions, and oral submissions before Taxes Appellate Tribunal and CEVAT in Bangladesh.',
    content: `<h2>Understanding Appellate Tribunal Jurisdiction in Bangladesh</h2>
<p>When a corporate entity or individual taxpayer receives an adverse appellate order from the Commissioner of Taxes (Appeals) or the Commissioner (Appeal) of Customs, Excise &amp; VAT, the next statutory remedy lies before the <strong>Taxes Appellate Tribunal</strong> or the <strong>Customs, Excise &amp; VAT Appellate Tribunal (CEVAT)</strong>.</p>
<p>Thorough pre-hearing preparation ensures that factual reconciliations, statutory limitation timelines, and evidentiary paper books withstand strict scrutiny before the Tribunal Bench.</p>
<h2>Key Procedural Requirements Before Filing</h2>
<ul>
  <li><strong>Limitation Timeline Verification:</strong> Verify exact receipt date of the impugned First Appellate Order to lodge Form of Appeal within the statutory 60-day or 90-day window.</li>
  <li><strong>Mandatory Statutory Deposit:</strong> Confirm applicable pre-deposit challan requirements under the Income Tax Act, 2023 or the VAT and Supplementary Duty Act, 2012.</li>
  <li><strong>Grounds of Appeal Drafting:</strong> Frame concise questions of law and fact addressing each disallowance, add-back, or penalty separately.</li>
</ul>
<h3>Essential Paper Book &amp; Evidence Compilation</h3>
<p>Tribunal Benches rely heavily on indexed documentary paper books. Every invoice, Mushak 6.3 challan, bank statement, treasury A-Challan, and audited financial note cited in arguments should be paginated and cross-referenced.</p>
<blockquote>A well-structured paper book reduces hearing adjournments and directs the Bench immediately to undisputed statutory proof.</blockquote>
<h2>Stay Petitions &amp; Recovery Protection</h2>
<p>If revenue authorities initiate bank attachment or coercive recovery during the pendency of an appeal, an urgent stay petition supported by prima facie merit and balance of convenience should be filed promptly alongside our <a href="/services/tax-vat-appeal-tribunal">Tax &amp; VAT Appeal Tribunal</a> representation team.</p>
<p>For urgent notice evaluation or hearing representation in Dhaka, <a href="/booking">schedule a consultation</a> with our Senior Counsel at TaxVat LawAid.</p>`,
    statutoryReference: 'Income Tax Act, 2023; VAT & SD Act, 2012; Customs Act, 2023',
    authorName: 'Hossain Ahmed (Khan)',
    featuredImage: '/images/counsel-desk.jpg',
    featuredImageAlt:
      'TaxVat LawAid Legal Briefs and Appellate Tribunal Preparation Desk in Dhaka',
    status: 'published' as const,
    isPublished: true,
    publishedAt: new Date('2026-11-12T09:00:00Z'),
    seoTitle: 'Tax, VAT & Customs Appellate Tribunal Hearings Guide | TaxVat LawAid',
    seoDescription:
      'Procedural guide to preparing Tax, VAT & Customs Appellate Tribunal appeals, evidence books, stay petitions, and statutory filings in Bangladesh.',
    primaryKeyword: 'Tax Appellate Tribunal Bangladesh',
    secondaryKeywords: [
      'CEVAT Appeal Bangladesh',
      'VAT Tribunal Lawyer Dhaka',
      'Income Tax Appeal Representation',
    ],
    canonicalUrl:
      'https://taxvatlawaid.com/blog/preparing-tax-vat-customs-appellate-tribunal-hearings',
    robotsIndex: true,
    robotsFollow: true,
    seoScore: 94,
    readingTimeMinutes: 4,
  },
  {
    title: 'BIDA Investment Registration, Branch Permissions & Work Permits in Bangladesh',
    slug: 'bida-investment-registration-branch-permissions-work-permits',
    category: 'Business Compliance',
    summary:
      'Regulatory checklist for foreign investors and local enterprises seeking BIDA registration, liaison/branch office permission, E-visa recommendations, and expatriate work permits.',
    content: `<h2>Role of BIDA for Foreign &amp; Joint Venture Enterprises</h2>
<p>The <strong>Bangladesh Investment Development Authority (BIDA)</strong> serves as the primary regulatory gateway for foreign direct investment, industrial project registration, branch or liaison office approvals, and expatriate employment authorization in Bangladesh.</p>
<h2>Branch Office vs. Subsidiary Incorporation</h2>
<p>Foreign companies entering Bangladesh typically evaluate whether to establish a Branch/Liaison Office under BIDA Section 18A approval or incorporate a Private Limited Subsidiary with the <a href="/services/rjsc-company-registration">Registrar of Joint Stock Companies and Firms (RJSC)</a>.</p>
<ul>
  <li><strong>Branch Office:</strong> Permitted to execute commercial contracts and generate local revenue within approved scope, subject to annual BIDA remittance compliance and corporate tax filings.</li>
  <li><strong>Liaison Office:</strong> Restricted to coordination, marketing research, and parent-company communication without local revenue generation.</li>
  <li><strong>Private Limited Subsidiary:</strong> Separate Bangladeshi legal entity offering perpetual succession, broader commercial flexibility, and local banking autonomy.</li>
</ul>
<h3>Expatriate Work Permits &amp; Security Clearance</h3>
<p>Before employing foreign nationals, entities must secure a PI-type Visa recommendation followed by a formal Work Permit through the BIDA OSS portal, adhering strictly to local-to-expatriate manpower ratio guidelines and NBR <a href="/services/etin-ebin-registration">e-TIN and salary withholding compliance</a>.</p>
<p>Need end-to-end assistance with BIDA OSS filings, Bangladesh Bank reporting, or IRC/ERC licensing? Explore our <a href="/services/irc-erc-bida-registration">IRC, ERC &amp; BIDA Registration</a> services or <a href="/booking">book an appointment</a> with our Ramna chamber.</p>`,
    statutoryReference: 'BIDA Act, 2016; Foreign Exchange Regulation Act, 1947',
    authorName: 'Hossain Ahmed (Khan)',
    featuredImage: '/images/about-chamber.jpg',
    featuredImageAlt:
      'BIDA Investment Registration and Corporate Advisory Chamber in Bangladesh',
    status: 'published' as const,
    isPublished: true,
    publishedAt: new Date('2026-11-10T09:00:00Z'),
    seoTitle: 'BIDA Registration, Branch Office & Work Permits Bangladesh | TaxVat LawAid',
    seoDescription:
      'Complete legal guide for BIDA registration, branch or liaison office approvals, E-visas, and expatriate work permits in Bangladesh.',
    primaryKeyword: 'BIDA Registration Bangladesh',
    secondaryKeywords: [
      'Branch Office Permission Dhaka',
      'Expatriate Work Permit BIDA',
      'Foreign Investment Lawyer Bangladesh',
    ],
    canonicalUrl:
      'https://taxvatlawaid.com/blog/bida-investment-registration-branch-permissions-work-permits',
    robotsIndex: true,
    robotsFollow: true,
    seoScore: 92,
    readingTimeMinutes: 4,
  },
  {
    title: 'Customs HS Code Classification, Valuation Disputes & Appellate Remedies',
    slug: 'customs-hs-code-classification-valuation-disputes-appellate-remedies',
    category: 'Customs Regulations',
    summary:
      'Practical legal strategies for resolving HS Code re-classification assessments, customs load/uplift disputes, provisional release under bank guarantee, and High Court writ challenges.',
    content: `<h2>Common Customs Clearance &amp; Valuation Bottlenecks</h2>
<p>Importers clearing consignments through Chittagong Custom House, Benapole, or Dhaka ICD frequently encounter assessment disputes involving <strong>HS Code re-classification</strong> or <strong>transaction value upliftment</strong> based on minimum tariff values or database price comparisons.</p>
<p>Uncontested upward re-classification can trigger cascading Customs Duty (CD), Regulatory Duty (RD), Supplementary Duty (SD), VAT, and Advance Income Tax (AIT) liabilities—alongside costly port demurrage.</p>
<h2>Provisional Release Under Bank Guarantee</h2>
<p>Where urgent factory production or perishable cargo requires immediate release while a dispute is adjudicated, importers can petition the Commissioner of Customs for provisional assessment against an acceptable bank guarantee covering the differential duty.</p>
<h3>Challenging Arbitrary Valuation Upliftments</h3>
<ul>
  <li><strong>GATT / WCO Valuation Hierarchy:</strong> Under Bangladesh Customs Valuation Rules, Customs must sequentially evaluate transaction value supported by valid commercial invoices, LCs, and packing lists before applying deductive or fallback values.</li>
  <li><strong>Laboratory &amp; Technical Reports:</strong> For HS Code classification disputes, accredited chemical or engineering composition tests provide critical evidentiary weight.</li>
  <li><strong>CEVAT &amp; High Court Writs:</strong> Where assessment orders violate natural justice or statutory valuation rules, timely <a href="/services/tax-vat-appeal-tribunal">CEVAT appeals</a> or constitutional <a href="/services/high-court-writ-petition">High Court Writ Petitions</a> offer effective relief.</li>
</ul>
<p>Facing urgent port clearance or show-cause notices? <a href="/contact">Contact our Dhaka chamber</a> or <a href="/booking">reserve an emergency consultation</a>.</p>`,
    statutoryReference: 'Customs Act, 2023; Customs Valuation Rules, 2000',
    authorName: 'Hossain Ahmed (Khan)',
    featuredImage: '/images/hero-chamber.jpg',
    featuredImageAlt:
      'Customs HS Code Classification and International Trade Law Counsel Bangladesh',
    status: 'published' as const,
    isPublished: true,
    publishedAt: new Date('2026-11-08T09:00:00Z'),
    seoTitle: 'Customs HS Code & Valuation Disputes Bangladesh | TaxVat LawAid',
    seoDescription:
      'Strategic legal remedies for Customs HS Code disputes, transaction valuation upliftments, provisional release, and CEVAT appeals in Bangladesh.',
    primaryKeyword: 'Customs HS Code Classification Bangladesh',
    secondaryKeywords: [
      'Customs Valuation Dispute Dhaka',
      'Customs Lawyer Bangladesh',
      'CEVAT Appeal Representation',
    ],
    canonicalUrl:
      'https://taxvatlawaid.com/blog/customs-hs-code-classification-valuation-disputes-appellate-remedies',
    robotsIndex: true,
    robotsFollow: true,
    seoScore: 93,
    readingTimeMinutes: 4,
  },
];

function parseAndValidateBlogImage(imageStr: string): {
  isDataUrl: boolean;
  mimeType: string;
  buffer?: Buffer;
  staticUrl?: string;
} {
  const matches = imageStr.match(/^data:([A-Za-z0-9/+.-]+);base64,(.+)$/);
  if (!matches) {
    return {
      isDataUrl: false,
      mimeType: 'image/jpeg',
      staticUrl: imageStr,
    };
  }

  const rawMime = matches[1].toLowerCase();
  if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(rawMime)) {
    throw new AppError(
      'Unsupported featured image format. Please use JPG, JPEG, PNG, or WebP.',
      400
    );
  }

  const buffer = Buffer.from(matches[2], 'base64');
  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw new AppError('Featured image exceeds the 5 MB upload limit.', 400);
  }

  return {
    isDataUrl: true,
    mimeType: rawMime === 'image/jpg' ? 'image/jpeg' : rawMime,
    buffer,
  };
}

function sanitizeArticleDoc(doc: any) {
  const { featuredImageData, __v, ...rest } = doc;
  let featuredImage = rest.featuredImage || '/images/about-chamber.jpg';
  if (featuredImageData && rest._id) {
    if (!featuredImage.startsWith('/api/blogs/media/')) {
      featuredImage = `/api/blogs/media/${rest._id}`;
    }
  }
  const seoTitle = rest.seoTitle || generateSeoTitleSuggestion(rest.title);
  const seoDescription =
    rest.seoDescription ||
    generateMetaDescriptionSuggestion(rest.summary, rest.content, rest.title);
  const readingTimeMinutes =
    rest.readingTimeMinutes || estimateReadingTimeMinutes(rest.content);
  const status =
    rest.status ||
    (rest.isPublished
      ? rest.scheduledFor && new Date(rest.scheduledFor) > new Date()
        ? 'scheduled'
        : 'published'
      : 'draft');

  return {
    ...rest,
    id: String(rest._id),
    featuredImage,
    featuredImageAlt: rest.featuredImageAlt || rest.title,
    seoTitle,
    seoDescription,
    canonicalUrl: rest.canonicalUrl || `https://taxvatlawaid.com/blog/${rest.slug}`,
    ogTitle: rest.ogTitle || seoTitle,
    ogDescription: rest.ogDescription || seoDescription,
    ogImage: rest.ogImage || featuredImage,
    robotsIndex: rest.robotsIndex !== false,
    robotsFollow: rest.robotsFollow !== false,
    readingTimeMinutes,
    status,
  };
}

let blogInitPromise: Promise<void> | null = null;

export async function ensureBlogCategoriesAndDemoPosts(): Promise<void> {
  if (blogInitPromise) {
    return blogInitPromise;
  }

  blogInitPromise = (async () => {
    const catCount = await BlogCategory.countDocuments();
    if (catCount === 0) {
      await BlogCategory.insertMany(
        ARTICLE_CATEGORIES.map((name, idx) => ({
          name,
          slug: toCleanSeoSlug(name) || `category-${idx}`,
          description: `Verified statutory updates and compliance briefings on ${name} in Bangladesh.`,
          sortOrder: idx,
          isActive: true,
        })),
        { ordered: false }
      ).catch((err: any) => {
        if (err?.code !== 11000 && !Array.isArray(err?.writeErrors)) {
          throw err;
        }
      });
    }

    const meta = await BlogMeta.findOne({ key: 'default' }).lean();
    if (!meta) {
      let claimed = false;
      try {
        await BlogMeta.create({ key: 'default', initialized: true });
        claimed = true;
      } catch (err: any) {
        if (err?.code !== 11000) {
          throw err;
        }
      }

      if (claimed) {
        const artCount = await Article.countDocuments();
        if (artCount === 0) {
          await Article.insertMany(INITIAL_DEMO_BLOG_POSTS, { ordered: false }).catch(
            (err: any) => {
              if (err?.code !== 11000 && !Array.isArray(err?.writeErrors)) {
                throw err;
              }
            }
          );
        }
      }
    }
  })().finally(() => {
    blogInitPromise = null;
  });

  return blogInitPromise;
}

async function generateUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const clean = baseSlug || `article-${Date.now().toString(36)}`;
  let candidate = clean;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
      query._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }
    const existing = await Article.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    candidate = `${clean}-${counter}`;
    counter++;
  }
}

export async function getPublicArticles(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const now = new Date();
    const filter: Record<string, unknown> = {
      isPublished: true,
      $or: [{ scheduledFor: null }, { scheduledFor: { $exists: false } }, { scheduledFor: { $lte: now } }],
    };

    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      const catQuery = req.query.category.trim();
      const matchedCat: any = await BlogCategory.findOne({
        $or: [{ name: catQuery }, { slug: catQuery.toLowerCase() }],
      }).lean();
      filter.category = matchedCat ? matchedCat.name : catQuery;
    }

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$and = [
        {
          $or: [
            { title: regex },
            { summary: regex },
            { primaryKeyword: regex },
            { statutoryReference: regex },
          ],
        },
      ];
    }

    const rawArticles: any[] = await Article.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: rawArticles.map(sanitizeArticleDoc),
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicArticleBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const now = new Date();
    const publishedClause = {
      isPublished: true,
      $or: [{ scheduledFor: null }, { scheduledFor: { $exists: false } }, { scheduledFor: { $lte: now } }],
    };

    const directMatch: any = await Article.findOne({
      slug,
      ...publishedClause,
    }).lean();

    if (directMatch) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.status(200).json({
        success: true,
        data: sanitizeArticleDoc(directMatch),
      });
      return;
    }

    // Check previousSlugs for 308 permanent redirect support
    const redirectMatch: any = await Article.findOne({
      previousSlugs: slug,
      ...publishedClause,
    }).lean();

    if (redirectMatch) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.status(200).json({
        success: true,
        redirectToSlug: redirectMatch.slug,
        data: sanitizeArticleDoc(redirectMatch),
      });
      return;
    }

    return next(new AppError('Blog article not found.', 404));
  } catch (err) {
    next(err);
  }
}

export async function getPublicBlogMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = String(rawId || '').trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.redirect(302, '/images/about-chamber.jpg');
      return;
    }

    const article: any = await Article.findById(id)
      .select('featuredImageData featuredImage updatedAt')
      .lean();

    if (
      article?.featuredImageData &&
      typeof article.featuredImageData === 'string' &&
      article.featuredImageData.startsWith('data:image/')
    ) {
      const matches = article.featuredImageData.match(
        /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/
      );
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const etag = `"blog-${id}-${
          article.updatedAt ? new Date(article.updatedAt).getTime() : '1'
        }"`;
        if (req.headers['if-none-match'] === etag) {
          res.status(304).end();
          return;
        }
        res.setHeader('Content-Type', mime);
        res.setHeader(
          'Cache-Control',
          'public, max-age=86400, stale-while-revalidate=604800'
        );
        res.setHeader('ETag', etag);
        res.status(200).send(buffer);
        return;
      }
    }

    const fallback =
      article?.featuredImage && !article.featuredImage.startsWith('/api/blogs/media/')
        ? article.featuredImage
        : '/images/about-chamber.jpg';
    res.redirect(302, fallback);
  } catch (err) {
    next(err);
  }
}

export async function getAdminArticles(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const rawArticles: any[] = await Article.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: rawArticles.map(sanitizeArticleDoc),
    });
  } catch (err) {
    next(err);
  }
}

export async function createArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const payload: any = { ...req.body };

    const rawSlug = payload.slug
      ? toCleanSeoSlug(payload.slug)
      : toCleanSeoSlug(payload.title);
    payload.slug = await generateUniqueSlug(rawSlug);

    // Handle featured image
    if (typeof payload.featuredImage === 'string' && payload.featuredImage.startsWith('data:image/')) {
      const parsed = parseAndValidateBlogImage(payload.featuredImage);
      payload.featuredImageData = payload.featuredImage;
      payload.featuredImageMimeType = parsed.mimeType;
      payload.featuredImage = '/images/about-chamber.jpg';
    }

    // Status & scheduling sync
    if (payload.status === 'scheduled' && payload.scheduledFor) {
      payload.isPublished = true;
      payload.publishedAt = new Date(payload.scheduledFor);
    } else if (payload.status === 'published' || payload.isPublished === true) {
      payload.status = 'published';
      payload.isPublished = true;
      if (!payload.publishedAt) payload.publishedAt = new Date();
      payload.scheduledFor = undefined;
    } else {
      payload.status = 'draft';
      payload.isPublished = false;
    }

    // Auto SEO enrichment on create/publish
    const kwAuto = extractBangladeshLegalKeywords(
      payload.title,
      payload.content,
      payload.category
    );
    if (!payload.primaryKeyword) payload.primaryKeyword = kwAuto.primaryKeyword;
    if (!payload.secondaryKeywords || payload.secondaryKeywords.length === 0) {
      payload.secondaryKeywords = kwAuto.secondaryKeywords;
    }
    if (!payload.seoTitle) {
      payload.seoTitle = generateSeoTitleSuggestion(payload.title);
    }
    if (!payload.seoDescription) {
      payload.seoDescription = generateMetaDescriptionSuggestion(
        payload.summary,
        payload.content,
        payload.title
      );
    }
    if (!payload.canonicalUrl) {
      payload.canonicalUrl = `https://taxvatlawaid.com/blog/${payload.slug}`;
    }
    if (!payload.ogTitle) payload.ogTitle = payload.seoTitle;
    if (!payload.ogDescription) payload.ogDescription = payload.seoDescription;
    if (!payload.featuredImageAlt) payload.featuredImageAlt = payload.title;
    payload.readingTimeMinutes = estimateReadingTimeMinutes(payload.content);
    payload.seoScore = computeSeoScore(payload);

    const article = await Article.create(payload);

    if (payload.featuredImageData) {
      article.featuredImage = `/api/blogs/media/${article._id}?v=${Date.now()}`;
      if (!article.ogImage || article.ogImage.startsWith('data:image/')) {
        article.ogImage = `https://taxvatlawaid.com${article.featuredImage}`;
      }
      await article.save();
    }

    res.status(201).json({
      success: true,
      message: 'Blog article saved successfully.',
      data: sanitizeArticleDoc(article.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const existing: any = await Article.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Blog article not found.', 404));
    }

    const payload: any = { ...req.body };

    // Handle slug change & permanent redirect history if previously published
    if (typeof payload.slug === 'string' && payload.slug.trim()) {
      const normalized = toCleanSeoSlug(payload.slug);
      if (normalized && normalized !== existing.slug) {
        const uniqueSlug = await generateUniqueSlug(normalized, String(existing._id));
        if (existing.isPublished) {
          const prevSet = new Set(existing.previousSlugs || []);
          prevSet.add(existing.slug);
          payload.previousSlugs = Array.from(prevSet);
        }
        payload.slug = uniqueSlug;
        // Update canonical if it matched old default URL
        if (
          !payload.canonicalUrl &&
          (!existing.canonicalUrl ||
            existing.canonicalUrl === `https://taxvatlawaid.com/blog/${existing.slug}`)
        ) {
          payload.canonicalUrl = `https://taxvatlawaid.com/blog/${uniqueSlug}`;
        }
      }
    }

    // Handle featured image replacement
    if (
      typeof payload.featuredImage === 'string' &&
      payload.featuredImage.startsWith('data:image/')
    ) {
      const parsed = parseAndValidateBlogImage(payload.featuredImage);
      payload.featuredImageData = payload.featuredImage;
      payload.featuredImageMimeType = parsed.mimeType;
      payload.featuredImage = `/api/blogs/media/${existing._id}?v=${Date.now()}`;
      if (!payload.ogImage || payload.ogImage.startsWith('data:image/')) {
        payload.ogImage = `https://taxvatlawaid.com${payload.featuredImage}`;
      }
    }

    // Handle status & publishing
    if (payload.status === 'scheduled' && payload.scheduledFor) {
      payload.isPublished = true;
      payload.publishedAt = new Date(payload.scheduledFor);
    } else if (payload.status === 'published' || payload.isPublished === true) {
      payload.status = 'published';
      payload.isPublished = true;
      if (!payload.publishedAt && !existing.publishedAt) {
        payload.publishedAt = new Date();
      }
      payload.scheduledFor = null;
    } else if (payload.status === 'draft' || payload.isPublished === false) {
      payload.status = 'draft';
      payload.isPublished = false;
    }

    const mergedForSeo = {
      title: payload.title ?? existing.title,
      summary: payload.summary ?? existing.summary,
      content: payload.content ?? existing.content,
      category: payload.category ?? existing.category,
      slug: payload.slug ?? existing.slug,
      seoTitle: payload.seoTitle ?? existing.seoTitle,
      seoDescription: payload.seoDescription ?? existing.seoDescription,
      primaryKeyword: payload.primaryKeyword ?? existing.primaryKeyword,
      featuredImage: payload.featuredImage ?? existing.featuredImage,
      featuredImageAlt: payload.featuredImageAlt ?? existing.featuredImageAlt,
    };

    if (payload.isPublished) {
      if (!mergedForSeo.seoTitle) {
        payload.seoTitle = generateSeoTitleSuggestion(mergedForSeo.title);
        mergedForSeo.seoTitle = payload.seoTitle;
      }
      if (!mergedForSeo.seoDescription) {
        payload.seoDescription = generateMetaDescriptionSuggestion(
          mergedForSeo.summary,
          mergedForSeo.content,
          mergedForSeo.title
        );
        mergedForSeo.seoDescription = payload.seoDescription;
      }
      if (!mergedForSeo.primaryKeyword) {
        const kwAuto = extractBangladeshLegalKeywords(
          mergedForSeo.title,
          mergedForSeo.content,
          mergedForSeo.category
        );
        payload.primaryKeyword = kwAuto.primaryKeyword;
        mergedForSeo.primaryKeyword = kwAuto.primaryKeyword;
      }
    }

    payload.readingTimeMinutes = estimateReadingTimeMinutes(mergedForSeo.content);
    payload.seoScore = computeSeoScore(mergedForSeo);

    const updated = await Article.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Blog article updated successfully.',
      data: sanitizeArticleDoc(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
      return next(new AppError('Blog article not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Blog article deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

// Blog Categories CRUD
export async function getPublicBlogCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const cats = await BlogCategory.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({ success: true, data: cats });
  } catch (err) {
    next(err);
  }
}

export async function getAdminBlogCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBlogCategoriesAndDemoPosts();
    const cats = await BlogCategory.find({}).sort({ sortOrder: 1, name: 1 }).lean();
    res.status(200).json({ success: true, data: cats });
  } catch (err) {
    next(err);
  }
}

export async function createBlogCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, slug, description = '', sortOrder = 0, isActive = true } = req.body;
    const cleanSlug = slug ? toCleanSeoSlug(slug) : toCleanSeoSlug(name);
    const created = await BlogCategory.create({
      name: name.trim(),
      slug: cleanSlug,
      description: description.trim(),
      sortOrder,
      isActive,
    });
    res.status(201).json({
      success: true,
      message: 'Blog category created.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBlogCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = { ...req.body };
    if (data.name && !data.slug) {
      data.slug = toCleanSeoSlug(data.name);
    }
    const updated = await BlogCategory.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return next(new AppError('Blog category not found.', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Blog category updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteBlogCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await BlogCategory.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Blog category not found.', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Blog category deleted.',
    });
  } catch (err) {
    next(err);
  }
}

// Rule-Based + Optional AI-Assisted SEO Suggestion Endpoint
export async function generateAiSeoSuggestions(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { title = '', summary = '', content = '', category = 'Tax Updates' } = req.body as {
      title?: string;
      summary?: string;
      content?: string;
      category?: string;
    };

    const seoTitle = generateSeoTitleSuggestion(title);
    const seoDescription = generateMetaDescriptionSuggestion(summary, content, title);
    const slug = toCleanSeoSlug(title);
    const kw = extractBangladeshLegalKeywords(title, content, category);

    const outlineSuggestions = [
      `Overview of ${kw.primaryKeyword}`,
      'Statutory Framework & Bangladesh Legal Requirements',
      'Required Documents & Compliance Checklist',
      'Common Pitfalls & Appellate / Procedural Remedies',
    ];

    const faqSuggestions = [
      {
        question: `What are the statutory compliance timelines for ${kw.primaryKeyword}?`,
        answer:
          'Timelines vary depending on the applicable NBR SRO or statutory return schedule. Early document review minimizes late penalty exposure.',
      },
      {
        question: `When should I consult a Tax or Corporate Lawyer regarding ${category}?`,
        answer:
          'Consult chamber counsel prior to responding to show-cause notices, filing appeals, or submitting statutory registrations.',
      },
    ];

    res.status(200).json({
      success: true,
      mode: 'rule-based',
      data: {
        seoTitle,
        seoDescription,
        slug,
        primaryKeyword: kw.primaryKeyword,
        secondaryKeywords: kw.secondaryKeywords,
        longTailKeywords: [
          `how to handle ${kw.primaryKeyword.toLowerCase()}`,
          `${category.toLowerCase()} lawyer in dhaka bangladesh`,
          `statutory guide for ${kw.primaryKeyword.toLowerCase()}`,
        ],
        outlineSuggestions,
        faqSuggestions,
      },
    });
  } catch (err) {
    next(err);
  }
}
