const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'has',
  'he',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'was',
  'were',
  'will',
  'with',
]);

export interface SeoCheckItem {
  id: string;
  label: string;
  status: 'good' | 'warning' | 'missing';
  message: string;
}

export interface SeoAnalysisResult {
  score: number;
  wordCount: number;
  readingTimeMinutes: number;
  checks: SeoCheckItem[];
  goodChecks: SeoCheckItem[];
  warnings: SeoCheckItem[];
  missing: SeoCheckItem[];
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedSlug: string;
  keywordSuggestions: {
    primary: string;
    secondary: string[];
    longTail: string[];
  };
}

export function stripHtmlClient(html: string): string {
  return (html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateCleanSlug(title: string): string {
  const words = (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = words.filter((w) => !STOP_WORDS.has(w));
  const chosen = filtered.length >= 3 ? filtered : words;
  return chosen
    .join('-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

export function suggestSeoTitle(title: string, brand = 'TaxVat LawAid'): string {
  const clean = (title || '').trim();
  if (!clean) return '';
  if (clean.length <= 44 && !clean.toLowerCase().includes('taxvat')) {
    return `${clean} | ${brand}`;
  }
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 58);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 32 ? cut.slice(0, lastSpace) : cut).trim();
}

export function suggestMetaDescription(
  summary: string,
  contentHtml: string,
  title: string
): string {
  const cleanSummary = stripHtmlClient(summary);
  const cleanBody = stripHtmlClient(contentHtml);
  const src = cleanSummary.length >= 60 ? cleanSummary : cleanBody || title || '';
  if (!src) return '';

  if (src.length <= 158) {
    if (src.length < 110 && !src.toLowerCase().includes('taxvat')) {
      const tail = ' Advisory by TaxVat LawAid, Dhaka.';
      return src.length + tail.length <= 160 ? `${src}${tail}` : src;
    }
    return src;
  }

  const cut = src.slice(0, 155);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 90 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

export function suggestBangladeshKeywords(
  title: string,
  contentHtml: string,
  category: string
): { primary: string; secondary: string[]; longTail: string[] } {
  const combined = `${title} ${category} ${stripHtmlClient(contentHtml)}`.toLowerCase();

  const patterns: Array<{ re: RegExp; primary: string; related: string[] }> = [
    {
      re: /appellate tribunal|cevat|tribunal hearing/,
      primary: 'Tax Appellate Tribunal Bangladesh',
      related: ['CEVAT Appeal Dhaka', 'Income Tax Appeal Lawyer Bangladesh', 'Tax Tribunal Hearing'],
    },
    {
      re: /bida|work permit|branch office|liaison/,
      primary: 'BIDA Registration Bangladesh',
      related: ['Branch Office Permission Dhaka', 'Expatriate Work Permit Bangladesh', 'Foreign Investment Legal Advisory'],
    },
    {
      re: /hs code|customs|valuation|port/,
      primary: 'Customs HS Code Classification Bangladesh',
      related: ['Customs Valuation Dispute Dhaka', 'Customs Lawyer Bangladesh', 'Port Clearance Legal Support'],
    },
    {
      re: /mushak|vat|vds|input tax/,
      primary: 'VAT & Mushak 9.1 Compliance Bangladesh',
      related: ['VAT Consultant Dhaka', 'Input Tax Credit Bangladesh', 'VDS Certificate Mushak 6.6'],
    },
    {
      re: /income tax|tax return|ita 2023|psr|etin/,
      primary: 'Income Tax Return Bangladesh',
      related: ['Income Tax Lawyer Dhaka', 'Corporate Tax Assessment Bangladesh', 'ITA 2023 Compliance'],
    },
    {
      re: /rjsc|company registration|schedule x|form xii/,
      primary: 'RJSC Company Registration Bangladesh',
      related: ['RJSC Annual Return Compliance', 'Corporate Lawyer Dhaka', 'Private Limited Incorporation'],
    },
    {
      re: /high court|writ petition/,
      primary: 'High Court Writ Petition Bangladesh',
      related: ['Constitutional Writ Lawyer Dhaka', 'Supreme Court Tax Advocacy'],
    },
  ];

  const matched = patterns.filter((p) => p.re.test(combined));
  const primary =
    matched[0]?.primary ||
    (category ? `${category} Bangladesh` : title.split(/\s+/).slice(0, 4).join(' '));

  const secondary = Array.from(
    new Set([
      ...(matched.flatMap((m) => m.related) || []),
      `${category || 'Tax & Corporate Law'} Dhaka`,
      'Bangladesh Legal Advisory',
      'TaxVat LawAid',
    ])
  ).slice(0, 6);

  const longTail = [
    `how to handle ${primary.toLowerCase()}`,
    `requirements for ${primary.toLowerCase()}`,
    `${category ? category.toLowerCase() : 'tax and corporate law'} consultant in dhaka`,
  ];

  return { primary, secondary, longTail };
}

export function analyzeBlogSeo(params: {
  id?: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  slug: string;
  primaryKeyword: string;
  category: string;
  summary: string;
  content: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  existingPosts?: Array<{
    _id: string;
    title: string;
    seoTitle?: string;
    seoDescription?: string;
  }>;
}): SeoAnalysisResult {
  const plainBody = stripHtmlClient(params.content);
  const words = plainBody.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const suggestedTitle = suggestSeoTitle(params.title);
  const suggestedDescription = suggestMetaDescription(
    params.summary,
    params.content,
    params.title
  );
  const suggestedSlug = generateCleanSlug(params.title);
  const keywordSuggestions = suggestBangladeshKeywords(
    params.title,
    params.content,
    params.category
  );

  const effectiveSeoTitle = (params.seoTitle || suggestedTitle || '').trim();
  const effectiveMetaDesc = (params.seoDescription || '').trim();
  const effectiveSlug = (params.slug || '').trim();
  const effectiveKw = (params.primaryKeyword || '').trim().toLowerCase();

  const checks: SeoCheckItem[] = [];
  let score = 0;

  // 1. SEO Title
  if (!effectiveSeoTitle) {
    checks.push({
      id: 'seo-title',
      label: 'SEO Title',
      status: 'missing',
      message: 'Add an article or SEO title (recommended 35–60 characters).',
    });
  } else if (effectiveSeoTitle.length >= 30 && effectiveSeoTitle.length <= 65) {
    score += 12;
    checks.push({
      id: 'seo-title',
      label: 'SEO Title Length',
      status: 'good',
      message: `Optimal length (${effectiveSeoTitle.length} chars) for Google search results.`,
    });
  } else {
    score += 6;
    checks.push({
      id: 'seo-title',
      label: 'SEO Title Length',
      status: 'warning',
      message:
        effectiveSeoTitle.length < 30
          ? `Title is short (${effectiveSeoTitle.length} chars). Aim for 35–60 chars.`
          : `Title may truncate in SERPs (${effectiveSeoTitle.length} chars). Aim under 60 chars.`,
    });
  }

  // 2. Meta Description
  if (!effectiveMetaDesc) {
    checks.push({
      id: 'meta-desc',
      label: 'Meta Description',
      status: 'missing',
      message: 'Click Auto-Generate or write a 120–160 character meta description.',
    });
  } else if (effectiveMetaDesc.length >= 115 && effectiveMetaDesc.length <= 165) {
    score += 12;
    checks.push({
      id: 'meta-desc',
      label: 'Meta Description',
      status: 'good',
      message: `Strong meta description length (${effectiveMetaDesc.length} chars).`,
    });
  } else {
    score += 6;
    checks.push({
      id: 'meta-desc',
      label: 'Meta Description',
      status: 'warning',
      message: `Length is ${effectiveMetaDesc.length} chars. Ideal SERP snippet length is 120–160 chars.`,
    });
  }

  // 3. URL Slug
  if (!effectiveSlug) {
    checks.push({
      id: 'slug',
      label: 'SEO URL Slug',
      status: 'missing',
      message: 'Enter or auto-generate a clean lowercase URL slug.',
    });
  } else if (/^[a-z0-9-]+$/.test(effectiveSlug) && effectiveSlug.length <= 85) {
    score += 8;
    checks.push({
      id: 'slug',
      label: 'SEO URL Slug',
      status: 'good',
      message: `Clean URL slug: /blog/${effectiveSlug}`,
    });
  } else {
    score += 4;
    checks.push({
      id: 'slug',
      label: 'SEO URL Slug',
      status: 'warning',
      message: 'Keep slugs concise (under 85 chars) with lowercase letters and hyphens only.',
    });
  }

  // 4. Primary Keyword & Placement
  if (!effectiveKw) {
    checks.push({
      id: 'keyword',
      label: 'Primary Keyword',
      status: 'missing',
      message: 'Set or select a suggested primary keyword for focused SEO.',
    });
  } else {
    score += 8;
    const kwCore = effectiveKw.split(/\s+/)[0] || effectiveKw;
    const inTitle =
      params.title.toLowerCase().includes(kwCore) ||
      effectiveSeoTitle.toLowerCase().includes(kwCore);
    const inBody = plainBody.toLowerCase().includes(kwCore);
    const headingsText = Array.from(
      params.content.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)
    )
      .map((m) => stripHtmlClient(m[1]).toLowerCase())
      .join(' ');
    const inHeading = headingsText.includes(kwCore);

    if (inTitle) {
      score += 8;
      checks.push({
        id: 'kw-title',
        label: 'Keyword in Title',
        status: 'good',
        message: 'Primary keyword concept appears naturally in the title.',
      });
    } else {
      checks.push({
        id: 'kw-title',
        label: 'Keyword in Title',
        status: 'warning',
        message: 'Consider including the primary keyword naturally in your title.',
      });
    }

    if (inBody) {
      score += 8;
      checks.push({
        id: 'kw-body',
        label: 'Keyword in Content',
        status: 'good',
        message: 'Primary keyword concept is present in article content.',
      });
    } else {
      checks.push({
        id: 'kw-body',
        label: 'Keyword in Content',
        status: 'warning',
        message: 'Mention the primary keyword naturally in the opening paragraphs.',
      });
    }

    if (inHeading) {
      score += 6;
      checks.push({
        id: 'kw-heading',
        label: 'Keyword in Subheading',
        status: 'good',
        message: 'Found primary keyword in H2/H3 heading structure.',
      });
    } else {
      checks.push({
        id: 'kw-heading',
        label: 'Keyword in Subheading',
        status: 'warning',
        message: 'Include the topic keyword in at least one H2 or H3 subheading.',
      });
    }
  }

  // 5. Heading Structure (H2/H3 present, avoid duplicate H1 in body)
  const hasH2 = /<h2\b/i.test(params.content);
  const hasH1InBody = /<h1\b/i.test(params.content);
  if (hasH1InBody) {
    checks.push({
      id: 'headings',
      label: 'Heading Hierarchy',
      status: 'warning',
      message: 'Remove <h1> tags inside article body; the blog title serves as the sole H1.',
    });
  } else if (hasH2) {
    score += 10;
    checks.push({
      id: 'headings',
      label: 'Heading Hierarchy',
      status: 'good',
      message: 'Proper H2/H3 section structure detected for readability and SEO.',
    });
  } else {
    checks.push({
      id: 'headings',
      label: 'Heading Hierarchy',
      status: 'warning',
      message: 'Break your article into clear sections using H2 and H3 subheadings.',
    });
  }

  // 6. Content Length & Readability
  if (wordCount >= 350) {
    score += 10;
    checks.push({
      id: 'length',
      label: 'Content Depth',
      status: 'good',
      message: `Comprehensive article length (${wordCount} words · ~${readingTimeMinutes} min read).`,
    });
  } else if (wordCount >= 150) {
    score += 5;
    checks.push({
      id: 'length',
      label: 'Content Depth',
      status: 'warning',
      message: `Current word count is ${wordCount} words. Aim for 350+ words for stronger authority.`,
    });
  } else {
    checks.push({
      id: 'length',
      label: 'Content Depth',
      status: 'missing',
      message: `Article is currently short (${wordCount} words). Add detailed legal guidance.`,
    });
  }

  // Readability check (sentence length)
  const sentences = plainBody.split(/[.!?]+/).filter((s) => s.trim().length > 5);
  const avgWordsPerSentence = sentences.length > 0 ? wordCount / sentences.length : 0;
  if (sentences.length > 0 && avgWordsPerSentence <= 26) {
    score += 5;
    checks.push({
      id: 'readability',
      label: 'Readability',
      status: 'good',
      message: `Clear sentence pacing (~${Math.round(avgWordsPerSentence)} words/sentence).`,
    });
  } else if (sentences.length > 0) {
    score += 2;
    checks.push({
      id: 'readability',
      label: 'Readability',
      status: 'warning',
      message: `Average sentence is ${Math.round(avgWordsPerSentence)} words. Shorter sentences improve client readability.`,
    });
  }

  // 7. Featured Image & Alt Text
  if (params.featuredImage) {
    score += 4;
    if (params.featuredImageAlt?.trim()) {
      score += 4;
      checks.push({
        id: 'image-alt',
        label: 'Featured Image & Alt Text',
        status: 'good',
        message: 'Featured image and descriptive alt text are configured.',
      });
    } else {
      checks.push({
        id: 'image-alt',
        label: 'Image Alt Text',
        status: 'warning',
        message: 'Add descriptive alt text for the featured image.',
      });
    }
  } else {
    checks.push({
      id: 'featured-img',
      label: 'Featured Image',
      status: 'missing',
      message: 'Upload a featured image for stronger social previews and visual appeal.',
    });
  }

  // 8. Internal & External Links
  const hasInternalLink = /href=["'](\/|https?:\/\/taxvatlawaid\.com)/i.test(params.content);
  const hasExternalLink = /href=["']https?:\/\/(?!taxvatlawaid\.com)/i.test(params.content);
  if (hasInternalLink) {
    score += 5;
    checks.push({
      id: 'internal-links',
      label: 'Internal Links',
      status: 'good',
      message: 'Includes internal links to TaxVat LawAid services or booking.',
    });
  } else {
    checks.push({
      id: 'internal-links',
      label: 'Internal Links',
      status: 'warning',
      message: 'Add at least 1 internal link to a relevant Practice Area or /booking page.',
    });
  }

  if (hasExternalLink) {
    score += 2;
    checks.push({
      id: 'external-links',
      label: 'Reference Links',
      status: 'good',
      message: 'External statutory or authority reference link detected.',
    });
  }

  // 9. Duplicate Metadata Check
  const others = (params.existingPosts || []).filter((p) => p._id !== params.id);
  const dupTitle = others.some(
    (p) =>
      p.title.trim().toLowerCase() === params.title.trim().toLowerCase() ||
      (p.seoTitle &&
        effectiveSeoTitle &&
        p.seoTitle.trim().toLowerCase() === effectiveSeoTitle.toLowerCase())
  );
  const dupDesc =
    Boolean(effectiveMetaDesc) &&
    others.some(
      (p) =>
        p.seoDescription &&
        p.seoDescription.trim().toLowerCase() === effectiveMetaDesc.toLowerCase()
    );

  if (dupTitle || dupDesc) {
    checks.push({
      id: 'duplicates',
      label: 'Unique Metadata',
      status: 'warning',
      message: dupTitle
        ? 'Another article has an identical title or SEO title. Differentiate for search clarity.'
        : 'Another article shares this exact meta description.',
    });
  } else if (others.length > 0) {
    score += 3;
    checks.push({
      id: 'duplicates',
      label: 'Unique Metadata',
      status: 'good',
      message: 'Title and meta description are unique across existing posts.',
    });
  }

  const finalScore = Math.min(100, Math.round(score));

  return {
    score: finalScore,
    wordCount,
    readingTimeMinutes,
    checks,
    goodChecks: checks.filter((c) => c.status === 'good'),
    warnings: checks.filter((c) => c.status === 'warning'),
    missing: checks.filter((c) => c.status === 'missing'),
    suggestedTitle,
    suggestedDescription,
    suggestedSlug,
    keywordSuggestions,
  };
}
