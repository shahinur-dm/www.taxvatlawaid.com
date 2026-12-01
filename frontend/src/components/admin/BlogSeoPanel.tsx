'use client';

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Search,
  Sparkles,
  Wand2,
  XCircle,
} from 'lucide-react';
import { SeoAnalysisResult } from '@/lib/seoEngine';

interface BlogSeoPanelProps {
  analysis: SeoAnalysisResult;
  seoTitle: string;
  seoDescription: string;
  slug: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  robotsIndex: boolean;
  onChangeField: (
    field:
      | 'seoTitle'
      | 'seoDescription'
      | 'slug'
      | 'primaryKeyword'
      | 'canonicalUrl'
      | 'robotsIndex',
    value: any
  ) => void;
  onChangeSecondaryKeywords: (kws: string[]) => void;
  onAutoOptimizeAll: () => void;
  aiSuggestions?: {
    outlineSuggestions?: string[];
    faqSuggestions?: Array<{ question: string; answer: string }>;
  } | null;
  loadingAi?: boolean;
  isPublishedSlugEditWarning?: boolean;
}

export function BlogSeoPanel({
  analysis,
  seoTitle,
  seoDescription,
  slug,
  primaryKeyword,
  secondaryKeywords,
  canonicalUrl,
  robotsIndex,
  onChangeField,
  onChangeSecondaryKeywords,
  onAutoOptimizeAll,
  aiSuggestions,
  loadingAi,
  isPublishedSlugEditWarning,
}: BlogSeoPanelProps) {
  const scoreColor =
    analysis.score >= 80
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : analysis.score >= 55
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-rose-700 bg-rose-50 border-rose-200';

  const effectivePreviewTitle = seoTitle || analysis.suggestedTitle || 'Article SEO Title Preview';
  const effectivePreviewDesc =
    seoDescription ||
    analysis.suggestedDescription ||
    'Your meta description preview will appear automatically as you write summary or article content.';
  const effectiveSlug = slug || analysis.suggestedSlug || 'article-url-slug';

  const toggleSecondaryKeyword = (kw: string) => {
    if (secondaryKeywords.includes(kw)) {
      onChangeSecondaryKeywords(secondaryKeywords.filter((k) => k !== kw));
    } else {
      onChangeSecondaryKeywords([...secondaryKeywords, kw]);
    }
  };

  return (
    <div className="space-y-5">
      {/* Score & Auto-Optimize Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Live SEO Score
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className={`text-2xl font-extrabold px-2.5 py-0.5 rounded-lg border ${scoreColor}`}>
                {analysis.score}/100
              </span>
              <span className="text-xs text-slate-500">
                {analysis.wordCount} words • ~{analysis.readingTimeMinutes} min read
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onAutoOptimizeAll}
            disabled={loadingAi}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
          >
            <Wand2 className="w-3.5 h-3.5 text-champagne-400" />
            <span>{loadingAi ? 'Optimizing...' : 'Auto-Optimize SEO'}</span>
          </button>
        </div>

        {/* Google Search Snippet Preview */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-1">
            <Search className="w-3 h-3" /> Google Search Result Preview
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 truncate">
            <Globe className="w-3 h-3 shrink-0" />
            <span>https://taxvatlawaid.com/blog/{effectiveSlug}</span>
          </div>
          <div className="text-[17px] font-medium text-[#1a0dab] leading-snug line-clamp-1">
            {effectivePreviewTitle}
          </div>
          <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
            {effectivePreviewDesc}
          </p>
        </div>
      </div>

      {/* Automatic & Editable SEO Metadata Fields */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-champagne-600" />
            <span>SEO Metadata &amp; Keywords</span>
          </h3>
        </div>

        {/* SEO Title */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-700">SEO Title</label>
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                (seoTitle || analysis.suggestedTitle).length <= 62 &&
                (seoTitle || analysis.suggestedTitle).length >= 30
                  ? 'text-emerald-600'
                  : 'text-amber-600'
              }`}
            >
              {(seoTitle || '').length || analysis.suggestedTitle.length}/60 chars
            </span>
          </div>
          <input
            value={seoTitle}
            onChange={(e) => onChangeField('seoTitle', e.target.value)}
            placeholder={analysis.suggestedTitle || 'Auto-generated from title...'}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-navy-700/20"
          />
          {analysis.suggestedTitle && seoTitle !== analysis.suggestedTitle && (
            <button
              type="button"
              onClick={() => onChangeField('seoTitle', analysis.suggestedTitle)}
              className="mt-1 text-[11px] text-navy-700 hover:underline font-semibold"
            >
              Use suggestion: "{analysis.suggestedTitle}"
            </button>
          )}
        </div>

        {/* SEO Meta Description */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-700">SEO Meta Description</label>
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                seoDescription.length >= 115 && seoDescription.length <= 165
                  ? 'text-emerald-600'
                  : 'text-amber-600'
              }`}
            >
              {seoDescription.length}/160 chars
            </span>
          </div>
          <textarea
            rows={3}
            value={seoDescription}
            onChange={(e) => onChangeField('seoDescription', e.target.value)}
            placeholder={analysis.suggestedDescription || 'Auto-generated from article content...'}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-navy-700/20"
          />
          {analysis.suggestedDescription &&
            seoDescription !== analysis.suggestedDescription && (
              <button
                type="button"
                onClick={() =>
                  onChangeField('seoDescription', analysis.suggestedDescription)
                }
                className="mt-1 text-[11px] text-navy-700 hover:underline font-semibold text-left"
              >
                Auto-fill meta description from article text
              </button>
            )}
        </div>

        {/* Clean Slug */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-700">SEO URL Slug</label>
            <button
              type="button"
              onClick={() => onChangeField('slug', analysis.suggestedSlug)}
              className="text-[11px] text-navy-700 hover:underline font-semibold"
            >
              Reset from Title
            </button>
          </div>
          <input
            value={slug}
            onChange={(e) => onChangeField('slug', e.target.value.toLowerCase())}
            placeholder={analysis.suggestedSlug || 'clean-url-slug'}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
          />
          {isPublishedSlugEditWarning && (
            <p className="mt-1 text-[11px] text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
              Published URL changed: saving will automatically keep a permanent 308 redirect from the previous URL so no search links break.
            </p>
          )}
        </div>

        {/* Primary Keyword + Suggestions */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Primary Keyword (Bangladesh Focus)
          </label>
          <input
            value={primaryKeyword}
            onChange={(e) => onChangeField('primaryKeyword', e.target.value)}
            placeholder={analysis.keywordSuggestions.primary}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
          />
          <div className="mt-2 space-y-1.5">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              Suggested Keywords (Click to Apply / Add)
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onChangeField('primaryKeyword', analysis.keywordSuggestions.primary)
                }
                className="px-2 py-0.5 rounded bg-navy-50 hover:bg-navy-100 border border-navy-200 text-navy-800 text-[11px] font-semibold"
              >
                ★ {analysis.keywordSuggestions.primary}
              </button>
              {[
                ...analysis.keywordSuggestions.secondary,
                ...analysis.keywordSuggestions.longTail,
              ]
                .slice(0, 6)
                .map((kw) => {
                  const selected = secondaryKeywords.includes(kw);
                  return (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => toggleSecondaryKeyword(kw)}
                      className={`px-2 py-0.5 rounded border text-[11px] transition ${
                        selected
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {kw}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Canonical & Robots */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Canonical URL (Auto-applied on publish)
            </label>
            <input
              value={canonicalUrl}
              onChange={(e) => onChangeField('canonicalUrl', e.target.value)}
              placeholder={`https://taxvatlawaid.com/blog/${effectiveSlug}`}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] text-slate-600 font-mono"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={robotsIndex}
              onChange={(e) => onChangeField('robotsIndex', e.target.checked)}
            />
            <span>Allow Search Engines to Index (robots: index, follow)</span>
          </label>
        </div>
      </div>

      {/* Live SEO Analysis Checklist */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Live SEO Content Analysis
        </h3>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {analysis.missing.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 text-xs p-2 rounded bg-rose-50/70 border border-rose-200 text-rose-900"
            >
              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">{item.label}:</span> {item.message}
              </div>
            </div>
          ))}
          {analysis.warnings.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 text-xs p-2 rounded bg-amber-50/70 border border-amber-200 text-amber-900"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">{item.label}:</span> {item.message}
              </div>
            </div>
          ))}
          {analysis.goodChecks.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 text-xs p-2 rounded bg-emerald-50/70 border border-emerald-200 text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">{item.label}:</span> {item.message}
              </div>
            </div>
          ))}
        </div>

        {/* Optional Outline / FAQ Assistant Output */}
        {aiSuggestions && (
          <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
            <div className="font-bold text-navy-900">
              Suggested Headings &amp; FAQ Topics
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              {(aiSuggestions.outlineSuggestions || []).map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
