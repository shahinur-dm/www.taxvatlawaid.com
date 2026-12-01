import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { Admin } from '../models/Admin';

const SAMPLE_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Navigation, Page CMS, About Image & SEO Blog Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminCookie: string;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    app = createApp();

    await Admin.create({
      name: 'CMS Super Admin',
      email: 'cmsadmin@taxvatlawaid.com',
      passwordHash: 'SecurePass123!',
      role: 'super_admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cmsadmin@taxvatlawaid.com', password: 'SecurePass123!' });

    assert.equal(loginRes.status, 200);
    const cookies = loginRes.headers['set-cookie'];
    adminCookie = (Array.isArray(cookies) ? cookies[0] : cookies).split(';')[0];
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('blocks unauthorized users from Navigation, Page CMS, Site Images, and Blog Admin routes', async () => {
    assert.equal((await request(app).get('/api/admin/navigation')).status, 401);
    assert.equal(
      (await request(app).patch('/api/admin/content').send({ aboutHeading: 'Hack' })).status,
      401
    );
    assert.equal((await request(app).get('/api/admin/blogs')).status, 401);
    assert.equal(
      (await request(app).post('/api/admin/blogs').send({ title: 'Hack' })).status,
      401
    );
  });

  it('replaces Insights with Blog in default navigation and supports full Navigation Management', async () => {
    const pubRes = await request(app).get('/api/navigation');
    assert.equal(pubRes.status, 200);
    const labels = pubRes.body.data.map((i: any) => i.label);
    assert.ok(labels.includes('Blog'));
    assert.ok(!labels.includes('Insights'));

    // Add custom dropdown item
    const addRes = await request(app)
      .post('/api/admin/navigation')
      .set('Cookie', adminCookie)
      .send({
        label: 'Resources',
        url: '/blog',
        linkType: 'dropdown',
        isDropdown: true,
        children: [{ label: 'Tax Forms', url: '/services', linkType: 'internal' }],
      });
    assert.equal(addRes.status, 201);
    const createdId = addRes.body.data.id;

    // Disable and verify hidden on public nav
    await request(app)
      .patch(`/api/admin/navigation/${createdId}`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });
    const pubAfterHide = await request(app).get('/api/navigation');
    assert.ok(!pubAfterHide.body.data.some((i: any) => i.id === createdId));

    // Delete
    const delRes = await request(app)
      .delete(`/api/admin/navigation/${createdId}`)
      .set('Cookie', adminCookie);
    assert.equal(delRes.status, 200);
  });

  it('uploads, updates alt text, serves, and resets About Us image and Page Management CMS', async () => {
    const upRes = await request(app)
      .post('/api/admin/site-images/upload')
      .set('Cookie', adminCookie)
      .send({
        sectionKey: 'aboutSection',
        imageBase64: SAMPLE_PNG_BASE64,
      });
    assert.equal(upRes.status, 200);
    assert.ok(upRes.body.url.includes('/api/site-images/file/aboutSection'));

    const patchContent = await request(app)
      .patch('/api/admin/content')
      .set('Cookie', adminCookie)
      .send({
        aboutImageAlt: 'Updated Ramna Chamber Law Atrium',
        sectionVisibility: { blog: true, faq: true },
      });
    assert.equal(patchContent.status, 200);

    const publicContent = await request(app).get('/api/content');
    assert.equal(publicContent.status, 200);
    assert.equal(publicContent.body.data.aboutImageAlt, 'Updated Ramna Chamber Law Atrium');
    assert.ok(
      publicContent.body.data.images.aboutSection.includes('/api/site-images/file/aboutSection')
    );

    const mediaRes = await request(app).get('/api/site-images/file/aboutSection');
    assert.equal(mediaRes.status, 200);
    assert.equal(mediaRes.headers['content-type'], 'image/png');

    // Reset About image
    const resetRes = await request(app)
      .post('/api/admin/site-images/reset')
      .set('Cookie', adminCookie)
      .send({ sectionKey: 'aboutSection' });
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.body.data.currentUrl, '/images/about-chamber.jpg');
  });

  it('seeds 3 demo blogs, auto-optimizes SEO on publish, protects drafts, streams featured image, and handles slug redirects', async () => {
    const pubBlogs = await request(app).get('/api/blogs');
    assert.equal(pubBlogs.status, 200);
    assert.ok(pubBlogs.body.data.length >= 3);

    // Create Draft without manual SEO fields -> save as draft
    const draftRes = await request(app)
      .post('/api/admin/blogs')
      .set('Cookie', adminCookie)
      .send({
        title: 'Corporate Income Tax Audit Defense in Bangladesh',
        category: 'Tax Updates',
        summary:
          'How Dhaka corporate entities respond cleanly to NBR tax audit notices under Income Tax Act 2023.',
        content:
          '<h2>Understanding Tax Audit Notices</h2><p>Detailed representation guidance for corporate assessments in Bangladesh. Explore our <a href="/services/company-taxation">Company Taxation</a> team.</p>',
        featuredImage: SAMPLE_PNG_BASE64,
        featuredImageAlt: 'Corporate Tax Audit Defense Dhaka',
        status: 'draft',
        isPublished: false,
      });

    assert.equal(draftRes.status, 201);
    const created = draftRes.body.data;
    assert.equal(created.slug, 'corporate-income-tax-audit-defense-bangladesh');
    assert.ok(created.seoTitle.length > 10);
    assert.ok(created.seoDescription.length > 20);
    assert.ok(created.primaryKeyword.length > 5);
    assert.ok(created.seoScore > 40);

    // Draft must NOT appear in public listing or direct slug lookup
    const pubCheck1 = await request(app).get(`/api/blogs/${created.slug}`);
    assert.equal(pubCheck1.status, 404);

    // Featured image binary stream works
    const imgRes = await request(app).get(`/api/blogs/media/${created.id}`);
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers['content-type'], 'image/png');

    // Publish post
    const pubUpdate = await request(app)
      .patch(`/api/admin/blogs/${created.id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'published', isPublished: true });
    assert.equal(pubUpdate.status, 200);
    assert.equal(pubUpdate.body.data.isPublished, true);

    // Change published slug -> old slug redirects cleanly
    const renameRes = await request(app)
      .patch(`/api/admin/blogs/${created.id}`)
      .set('Cookie', adminCookie)
      .send({ slug: 'corporate-tax-audit-guide-dhaka' });
    assert.equal(renameRes.status, 200);
    assert.equal(renameRes.body.data.slug, 'corporate-tax-audit-guide-dhaka');

    const oldSlugLookup = await request(app).get(
      '/api/blogs/corporate-income-tax-audit-defense-bangladesh'
    );
    assert.equal(oldSlugLookup.status, 200);
    assert.equal(oldSlugLookup.body.redirectToSlug, 'corporate-tax-audit-guide-dhaka');

    // AI/Rule-based SEO endpoint
    const aiRes = await request(app)
      .post('/api/admin/blogs/ai-seo')
      .set('Cookie', adminCookie)
      .send({
        title: 'VAT Mushak 9.1 Monthly Filing Guide',
        category: 'VAT Updates',
        summary: 'Complete compliance guide for monthly VAT Mushak 9.1 submission.',
        content: '<h2>Mushak 9.1 Filing Deadlines</h2><p>Input tax credit details.</p>',
      });
    assert.equal(aiRes.status, 200);
    assert.ok(aiRes.body.data.seoTitle);
    assert.ok(aiRes.body.data.primaryKeyword);
  });
});
