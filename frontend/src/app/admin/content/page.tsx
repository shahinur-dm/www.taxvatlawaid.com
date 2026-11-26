'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowRight, ImageIcon, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api, extractErrorMessage } from '@/lib/api';
import { FALLBACK_CONTENT } from '@/lib/defaults';
import { WebsiteContentData } from '@/types';

export default function AdminContentPage() {
  const [content, setContent] = useState<WebsiteContentData>(FALLBACK_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get<{ success: boolean; data: WebsiteContentData }>(
          '/content'
        );
        setContent({ ...FALLBACK_CONTENT, ...res.data.data });
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load website content.'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        brandName: content.brandName,
        brandTagline: content.brandTagline,
        associatedPractice: content.associatedPractice,
        heroBadge: content.heroBadge,
        heroHeading: content.heroHeading,
        heroDescription: content.heroDescription,
        heroPrimaryCta: content.heroPrimaryCta,
        heroSecondaryCta: content.heroSecondaryCta,
        leadCounselName: content.leadCounselName,
        leadCounselCredentials: content.leadCounselCredentials,
        leadCounselTitle: content.leadCounselTitle,
        leadCounselPracticeLine: content.leadCounselPracticeLine,
        aboutBadge: content.aboutBadge,
        aboutHeading: content.aboutHeading,
        aboutDescription: content.aboutDescription,
        aboutVision: content.aboutVision,
        aboutYoutubeVideo: content.aboutYoutubeVideo,
        contactPhone: content.contactPhone,
        contactWhatsapp: content.contactWhatsapp,
        contactEmail: content.contactEmail,
        officeAddress: content.officeAddress,
        websiteUrl: content.websiteUrl,
        footerDescription: content.footerDescription,
        footerDisclaimer: content.footerDisclaimer,
        copyrightText: content.copyrightText,
        socialLinks: content.socialLinks,
        faqs: content.faqs.filter((f) => f.question.trim() && f.answer.trim()),
      };

      const res = await api.patch<{
        success: boolean;
        message: string;
        data: WebsiteContentData;
      }>('/admin/content', payload);
      setContent({ ...FALLBACK_CONTENT, ...res.data.data });
      toast.success('Website content saved and published!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save website content.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Website Content Management"
      subtitle="Update Hero, About, Lead Counsel, Contact Details, FAQs, Footer, and Social Links"
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-navy-800" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-navy-50 border border-navy-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-navy-950">
            <div className="flex items-center gap-2.5">
              <ImageIcon className="h-4 w-4 text-navy-800 shrink-0" />
              <span>
                <strong>Need to update website images or photography?</strong> Manage all 14 Main Website &amp; Landing Page images directly in Image Management.
              </span>
            </div>
            <Link
              href="/admin/landing-page"
              className="inline-flex items-center gap-1.5 font-bold text-navy-900 hover:text-navy-700 bg-white px-3 py-1.5 rounded-lg border border-navy-200 shrink-0 shadow-2xs"
            >
              <span>Manage Images</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
          {/* Hero Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-navy-800 border-b border-slate-100 pb-2">
              Hero Section
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Hero Badge
                </label>
                <input
                  value={content.heroBadge}
                  onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Primary CTA Text
                </label>
                <input
                  value={content.heroPrimaryCta}
                  onChange={(e) =>
                    setContent({ ...content, heroPrimaryCta: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Hero Heading
              </label>
              <input
                value={content.heroHeading}
                onChange={(e) => setContent({ ...content, heroHeading: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Hero Description
              </label>
              <textarea
                rows={3}
                value={content.heroDescription}
                onChange={(e) =>
                  setContent({ ...content, heroDescription: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* About & Lead Counsel */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-navy-800 border-b border-slate-100 pb-2">
              About &amp; Lead Counsel
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Lead Counsel Name
                </label>
                <input
                  value={content.leadCounselName}
                  onChange={(e) =>
                    setContent({ ...content, leadCounselName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Credentials
                </label>
                <input
                  value={content.leadCounselCredentials}
                  onChange={(e) =>
                    setContent({ ...content, leadCounselCredentials: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                About Heading
              </label>
              <input
                value={content.aboutHeading}
                onChange={(e) => setContent({ ...content, aboutHeading: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                About Description
              </label>
              <textarea
                rows={3}
                value={content.aboutDescription}
                onChange={(e) =>
                  setContent({ ...content, aboutDescription: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {/* Embedded About YouTube Video (Screenshot 3 Placement) */}
            <div className="mt-4 p-4 rounded-xl border border-red-200 bg-red-50/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block animate-pulse" />
                    About Section Embedded YouTube Video (Screenshot 3)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Embeds a responsive legal practice video directly above the atrium chamber photograph
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.aboutYoutubeVideo?.enabled !== false}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        aboutYoutubeVideo: {
                          enabled: e.target.checked,
                          url: content.aboutYoutubeVideo?.url || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                          title: content.aboutYoutubeVideo?.title || 'TaxVat LawAid — Chamber Overview',
                          description:
                            content.aboutYoutubeVideo?.description ||
                            'Dedicated statutory counsel and corporate dispute representation at Eastern Mansion, Dhaka.',
                        },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  <span className="ml-2 text-xs font-semibold text-slate-700">
                    {content.aboutYoutubeVideo?.enabled !== false ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>

              {content.aboutYoutubeVideo?.enabled !== false && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      YouTube Video URL
                    </label>
                    <input
                      type="url"
                      value={content.aboutYoutubeVideo?.url || ''}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          aboutYoutubeVideo: {
                            enabled: true,
                            url: e.target.value,
                            title: content.aboutYoutubeVideo?.title || 'TaxVat LawAid — Chamber Overview',
                            description: content.aboutYoutubeVideo?.description || '',
                          },
                        })
                      }
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                        Video Badge / Title
                      </label>
                      <input
                        type="text"
                        value={content.aboutYoutubeVideo?.title || ''}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            aboutYoutubeVideo: {
                              enabled: content.aboutYoutubeVideo?.enabled !== false,
                              url: content.aboutYoutubeVideo?.url || '',
                              title: e.target.value,
                              description: content.aboutYoutubeVideo?.description || '',
                            },
                          })
                        }
                        placeholder="TaxVat LawAid — Practice Video"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                        Video Description / Caption
                      </label>
                      <input
                        type="text"
                        value={content.aboutYoutubeVideo?.description || ''}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            aboutYoutubeVideo: {
                              enabled: content.aboutYoutubeVideo?.enabled !== false,
                              url: content.aboutYoutubeVideo?.url || '',
                              title: content.aboutYoutubeVideo?.title || '',
                              description: e.target.value,
                            },
                          })
                        }
                        placeholder="Chamber consultation desk and litigation overview"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </div>
                  </div>

                  {/* YouTube Live Embed Preview */}
                  {content.aboutYoutubeVideo?.url && (
                    <div className="mt-2">
                      <span className="text-[11px] font-bold uppercase text-slate-500 block mb-1">
                        Live Embed Preview
                      </span>
                      <div className="aspect-video max-w-md rounded-xl overflow-hidden shadow border border-slate-200 bg-black">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${
                            content.aboutYoutubeVideo.url.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*)/)?.[1] || ''
                          }`}
                          title="About YouTube Video Preview"
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Contact & Chamber Information */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-navy-800 border-b border-slate-100 pb-2">
              Contact &amp; Chamber Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  value={content.contactPhone}
                  onChange={(e) => setContent({ ...content, contactPhone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  WhatsApp Number
                </label>
                <input
                  value={content.contactWhatsapp}
                  onChange={(e) =>
                    setContent({ ...content, contactWhatsapp: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  value={content.contactEmail}
                  onChange={(e) => setContent({ ...content, contactEmail: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Chamber / Office Address
              </label>
              <input
                value={content.officeAddress}
                onChange={(e) =>
                  setContent({ ...content, officeAddress: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Footer & Social Links */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-navy-800 border-b border-slate-100 pb-2">
              Footer &amp; Social Media Links
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Footer Description
                </label>
                <textarea
                  rows={2}
                  value={content.footerDescription}
                  onChange={(e) =>
                    setContent({ ...content, footerDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Footer Disclaimer
                </label>
                <textarea
                  rows={2}
                  value={content.footerDisclaimer}
                  onChange={(e) =>
                    setContent({ ...content, footerDisclaimer: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Facebook URL
                </label>
                <input
                  value={content.socialLinks.facebook}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      socialLinks: { ...content.socialLinks, facebook: e.target.value },
                    })
                  }
                  placeholder="https://facebook.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  LinkedIn URL
                </label>
                <input
                  value={content.socialLinks.linkedin}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      socialLinks: { ...content.socialLinks, linkedin: e.target.value },
                    })
                  }
                  placeholder="https://linkedin.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* FAQs */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-base font-extrabold text-navy-800">
                Frequently Asked Questions
              </h2>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    faqs: [...content.faqs, { question: '', answer: '' }],
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-brandRed-600"
              >
                <Plus className="h-4 w-4" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {content.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      value={faq.question}
                      onChange={(e) => {
                        const updated = [...content.faqs];
                        updated[idx] = { ...faq, question: e.target.value };
                        setContent({ ...content, faqs: updated });
                      }}
                      placeholder="Question"
                      className="flex-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          faqs: content.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-brandRed-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const updated = [...content.faqs];
                      updated[idx] = { ...faq, answer: e.target.value };
                      setContent({ ...content, faqs: updated });
                    }}
                    placeholder="Answer"
                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-brandRed-600 hover:bg-brandRed-700 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-lg shadow-sm text-sm"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing Changes...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save &amp; Publish Website Content</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      )}
    </AdminShell>
  );
}

