import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { Admin } from '../models/Admin';

// Minimal valid 1x1 PNG Base64 data URL
const SAMPLE_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

// Minimal valid WebP Base64 data URL (1x1)
const SAMPLE_WEBP_BASE64 =
  'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';

describe('Hero Banner & Slider Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminCookie: string;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);

    app = createApp();

    await Admin.create({
      name: 'Hero Banner Admin',
      email: 'heroadmin@taxvatlawaid.com',
      passwordHash: 'SecurePass123!',
      role: 'super_admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'heroadmin@taxvatlawaid.com', password: 'SecurePass123!' });

    assert.equal(loginRes.status, 200);
    const cookies = loginRes.headers['set-cookie'];
    assert.ok(cookies && cookies.length > 0);
    adminCookie = (Array.isArray(cookies) ? cookies[0] : cookies).split(';')[0];
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('blocks unauthorized users from all admin hero banner endpoints', async () => {
    const r1 = await request(app).get('/api/admin/hero-banners');
    assert.equal(r1.status, 401);

    const r2 = await request(app)
      .post('/api/admin/hero-banners')
      .send({ title: 'Hack', imageBase64: SAMPLE_PNG_BASE64 });
    assert.equal(r2.status, 401);

    const r3 = await request(app)
      .patch('/api/admin/hero-banners/settings')
      .send({ sliderEnabled: false });
    assert.equal(r3.status, 401);
  });

  it('seeds initial hero banners and serves public active banners & default settings', async () => {
    const res = await request(app).get('/api/hero-banners');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.banners));
    assert.equal(res.body.data.banners.length, 3);
    assert.equal(res.body.data.settings.sliderEnabled, true);
    assert.equal(res.body.data.settings.transitionInterval, 5);
    assert.equal(res.body.data.settings.transitionEffect, 'fade');
    assert.equal(res.body.data.banners[0].imageData, undefined);
  });

  it('validates image format and rejects >5MB uploads', async () => {
    const invalidFormatRes = await request(app)
      .post('/api/admin/hero-banners')
      .set('Cookie', adminCookie)
      .send({
        title: 'Invalid SVG',
        imageBase64: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      });
    assert.equal(invalidFormatRes.status, 400);

    // >5MB decoded payload
    const largeBuffer = Buffer.alloc(5 * 1024 * 1024 + 100, 1);
    const largeRes = await request(app)
      .post('/api/admin/hero-banners')
      .set('Cookie', adminCookie)
      .send({
        title: 'Too Large PNG',
        imageBase64: `data:image/png;base64,${largeBuffer.toString('base64')}`,
      });
    assert.equal(largeRes.status, 400);
  });

  it('uploads multiple banners, serves media binary, edits, disables, reorders, and deletes', async () => {
    // 1. Upload banner A
    const createA = await request(app)
      .post('/api/admin/hero-banners')
      .set('Cookie', adminCookie)
      .send({
        title: 'Chamber Showcase A',
        altText: 'TaxVat Chamber A',
        fileName: 'showcase-a.png',
        imageBase64: SAMPLE_PNG_BASE64,
        objectPosition: 'top center',
        isActive: true,
      });

    assert.equal(createA.status, 201);
    const bannerA = createA.body.data;
    assert.ok(bannerA.id);
    assert.ok(bannerA.imageUrl.includes(`/api/hero-banners/media/${bannerA.id}`));

    // 2. Verify binary media endpoint streams PNG cleanly
    const mediaRes = await request(app).get(`/api/hero-banners/media/${bannerA.id}`);
    assert.equal(mediaRes.status, 200);
    assert.equal(mediaRes.headers['content-type'], 'image/png');

    // 3. Upload banner B
    const createB = await request(app)
      .post('/api/admin/hero-banners')
      .set('Cookie', adminCookie)
      .send({
        title: 'Chamber Showcase B',
        fileName: 'showcase-b.webp',
        imageBase64: SAMPLE_WEBP_BASE64,
        isActive: true,
      });
    assert.equal(createB.status, 201);
    const bannerB = createB.body.data;

    // 4. Disable banner A & replace its image with WebP
    const updateA = await request(app)
      .patch(`/api/admin/hero-banners/${bannerA.id}`)
      .set('Cookie', adminCookie)
      .send({
        title: 'Updated Chamber A',
        isActive: false,
        imageBase64: SAMPLE_WEBP_BASE64,
      });
    assert.equal(updateA.status, 200);
    assert.equal(updateA.body.data.isActive, false);
    assert.equal(updateA.body.data.title, 'Updated Chamber A');

    // Verify disabled banner A is excluded from public endpoint
    const publicRes = await request(app).get('/api/hero-banners');
    const publicIds = publicRes.body.data.banners.map((b: any) => b.id);
    assert.ok(!publicIds.includes(bannerA.id));
    assert.ok(publicIds.includes(bannerB.id));

    // Verify admin endpoint still sees banner A
    const adminListRes = await request(app)
      .get('/api/admin/hero-banners')
      .set('Cookie', adminCookie);
    const allIds = adminListRes.body.data.banners.map((b: any) => b.id);
    assert.ok(allIds.includes(bannerA.id));

    // 5. Reorder so banner B is first
    const reorderedIds = [bannerB.id, ...allIds.filter((id: string) => id !== bannerB.id)];
    const reorderRes = await request(app)
      .patch('/api/admin/hero-banners/reorder')
      .set('Cookie', adminCookie)
      .send({ orderedIds: reorderedIds });
    assert.equal(reorderRes.status, 200);
    assert.equal(reorderRes.body.data[0].id, bannerB.id);
    assert.equal(reorderRes.body.data[0].sortOrder, 0);

    // 6. Delete banner A
    const delRes = await request(app)
      .delete(`/api/admin/hero-banners/${bannerA.id}`)
      .set('Cookie', adminCookie);
    assert.equal(delRes.status, 200);

    const afterDelList = await request(app)
      .get('/api/admin/hero-banners')
      .set('Cookie', adminCookie);
    assert.ok(!afterDelList.body.data.banners.some((b: any) => b.id === bannerA.id));
  });

  it('persists slider settings updates and resets cleanly', async () => {
    const patchRes = await request(app)
      .patch('/api/admin/hero-banners/settings')
      .set('Cookie', adminCookie)
      .send({
        sliderEnabled: true,
        autoplayEnabled: false,
        transitionInterval: 10,
        transitionEffect: 'slide',
        zoomEnabled: false,
        overlayOpacity: 60,
        showArrows: false,
        showDots: true,
        pauseOnHover: false,
      });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.autoplayEnabled, false);
    assert.equal(patchRes.body.data.transitionInterval, 10);
    assert.equal(patchRes.body.data.transitionEffect, 'slide');
    assert.equal(patchRes.body.data.overlayOpacity, 60);

    // Verify public settings reflect saved values
    const pubRes = await request(app).get('/api/hero-banners');
    assert.equal(pubRes.body.data.settings.transitionInterval, 10);
    assert.equal(pubRes.body.data.settings.transitionEffect, 'slide');
    assert.equal(pubRes.body.data.settings.showArrows, false);

    // Reset settings
    const resetRes = await request(app)
      .post('/api/admin/hero-banners/settings/reset')
      .set('Cookie', adminCookie);
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.body.data.autoplayEnabled, true);
    assert.equal(resetRes.body.data.transitionInterval, 5);
    assert.equal(resetRes.body.data.transitionEffect, 'fade');
    assert.equal(resetRes.body.data.overlayOpacity, 35);
  });
});
