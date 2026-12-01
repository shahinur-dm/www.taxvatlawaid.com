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

export function stripHtml(html: string): string {
  return (html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toCleanSeoSlug(title: string): string {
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

export function generateSeoTitleSuggestion(title: string, brandName = 'TaxVat LawAid'): string {
  const clean = (title || '').trim();
  if (!clean) return brandName;
  if (clean.length <= 44 && !clean.toLowerCase().includes('taxvat')) {
    return `${clean} | ${brandName}`;
  }
  if (clean.length <= 62) {
    return clean;
  }
  const truncated = clean.slice(0, 58);
  const lastSpace = truncated.lastIndexOf(' ');
  return (lastSpace > 35 ? truncated.slice(0, lastSpace) : truncated).trim();
}

export function generateMetaDescriptionSuggestion(
  summary: string,
  htmlContent: string,
  title: string
): string {
  const cleanSummary = stripHtml(summary || '');
  const cleanBody = stripHtml(htmlContent || '');
  const source = cleanSummary.length >= 60 ? cleanSummary : cleanBody || title || '';

  if (source.length <= 158) {
    if (source.length < 110 && !source.toLowerCase().includes('taxvat')) {
      const suffix = ' Legal advisory by TaxVat LawAid, Ramna, Dhaka.';
      return source.length + suffix.length <= 160 ? `${source}${suffix}` : source;
    }
    return source;
  }

  const cut = source.slice(0, 155);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 90 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

export function extractBangladeshLegalKeywords(
  title: string,
  htmlContent: string,
  category: string
): { primaryKeyword: string; secondaryKeywords: string[] } {
  const text = `${title} ${category} ${stripHtml(htmlContent)}`.toLowerCase();

  const domainCandidates: Array<{ match: RegExp; phrase: string }> = [
    { match: /appellate tribunal|cevat/, phrase: 'Tax Appellate Tribunal Bangladesh' },
    { match: /bida|work permit|branch office/, phrase: 'BIDA Registration Bangladesh' },
    { match: /hs code|customs valuation|port/, phrase: 'Customs HS Code Classification Bangladesh' },
    { match: /mushak|input tax credit|vds/, phrase: 'VAT & Mushak 9.1 Compliance Bangladesh' },
    { match: /income tax|ita 2023|psr|tax return/, phrase: 'Income Tax Compliance Bangladesh' },
    { match: /rjsc|schedule x|form xii|company registration/, phrase: 'RJSC Company Compliance Bangladesh' },
    { match: /high court|writ petition/, phrase: 'High Court Writ Lawyer Bangladesh' },
    { match: /trademark|patent|copyright/, phrase: 'Trademark & IP Registration Bangladesh' },
  ];

  const matched = domainCandidates
    .filter((item) => item.match.test(text))
    .map((item) => item.phrase);

  const fallbackPrimary =
    matched[0] ||
    (category ? `${category} Bangladesh` : `${title.split(/\s+/).slice(0, 4).join(' ')} Bangladesh`);

  const secondaryPool = new Set<string>([
    ...matched.slice(1),
    category ? `${category} Dhaka` : 'Legal Consultant Dhaka',
    'Bangladesh Tax & VAT Law',
    'TaxVat LawAid Advisory',
  ]);

  return {
    primaryKeyword: fallbackPrimary,
    secondaryKeywords: Array.from(secondaryPool).slice(0, 5),
  };
}

export function estimateReadingTimeMinutes(htmlContent: string): number {
  const words = stripHtml(htmlContent).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function computeSeoScore(input: {
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  slug?: string;
  primaryKeyword?: string;
  content: string;
  featuredImage?: string;
  featuredImageAlt?: string;
}): number {
  let score = 0;
  const plainText = stripHtml(input.content);
  const words = plainText.split(/\s+/).filter(Boolean).length;
  const seoTitle = (input.seoTitle || input.title || '').trim();
  const metaDesc = (input.seoDescription || '').trim();
  const slug = (input.slug || '').trim();
  const kw = (input.primaryKeyword || '').trim().toLowerCase();

  if (seoTitle.length >= 30 && seoTitle.length <= 65) score += 15;
  else if (seoTitle.length > 0) score += 8;

  if (metaDesc.length >= 115 && metaDesc.length <= 165) score += 15;
  else if (metaDesc.length >= 60) score += 8;

  if (slug.length >= 5 && /^[a-z0-9-]+$/.test(slug)) score += 10;

  if (kw) {
    score += 10;
    if (seoTitle.toLowerCase().includes(kw.split(' ')[0])) score += 10;
    if (plainText.toLowerCase().includes(kw.split(' ')[0])) score += 10;
  }

  if (/<h[23]\b/i.test(input.content)) score += 10;
  if (words >= 300) score += 10;
  else if (words >= 120) score += 5;

  if (input.featuredImage && input.featuredImageAlt?.trim()) score += 5;
  if (/href=["'](\/|https?:\/\/taxvatlawaid\.com)/i.test(input.content)) score += 5;

  return Math.min(100, score);
}
