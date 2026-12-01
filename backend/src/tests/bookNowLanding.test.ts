import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { Admin } from '../models/Admin';

const SAMPLE_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Book Now Landing Page, Gallery & Draft/Publish Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminCookie: string;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    app = createApp();

    await Admin.create({
      name: 'Landing Super Admin',
      email: 'landingadmin@taxvatlawaid.com',
      passwordHash: 'SecurePass123!',
      role: 'super_admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'landingadmin@taxvatlawaid.com', password: 'SecurePass123!' });

    assert.equal(loginRes.status, 200);
    const cookies = loginRes.headers['set-cookie'];
    adminCookie = (Array.isArray(cookies) ? cookies[0] : cookies).split(';')[0];
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('blocks unauthorized users from all admin book-now landing and media endpoints', async () => {
    assert.equal((await request(app).get('/api/admin/book-now')).status, 401);
    assert.equal((await request(app).put('/api/admin/book-now/draft').send({ heading: 'Hacked' })).status, 401);
    assert.equal((await request(app).post('/api/admin/book-now/publish').send({})).status, 401);
    assert.equal((await request(app).post('/api/admin/book-now/discard-draft')).status, 401);
    assert.equal(
      (await request(app).post('/api/admin/book-now/media').send({ imageData: SAMPLE_PNG_BASE64 })).status,
      401
    );
  });

  it('serves initial seeded public snapshot on GET /api/book-now', async () => {
    const res = await request(app).get('/api/book-now');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.heading.includes('Book Your Priority'));
    assert.ok(Array.isArray(res.body.data.galleryImages) && res.body.data.galleryImages.length >= 3);
    assert.ok(Array.isArray(res.body.data.sections) && res.body.data.sections.length >= 2);
  });

  it('validates media upload format, stores & streams media binary with ETag, and allows deletion', async () => {
    const badRes = await request(app)
      .post('/api/admin/book-now/media')
      .set('Cookie', adminCookie)
      .send({ imageData: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' });
    assert.equal(badRes.status, 400);

    const uploadRes = await request(app)
      .post('/api/admin/book-now/media')
      .set('Cookie', adminCookie)
      .send({ imageData: SAMPLE_PNG_BASE64, fileName: 'chamber-photo.png' });
    assert.equal(uploadRes.status, 201);
    const mediaUrl = uploadRes.body.data.url;
    const mediaId = uploadRes.body.data.id;
    assert.ok(mediaUrl.startsWith('/api/book-now/media/'));

    const streamRes = await request(app).get(mediaUrl);
    assert.equal(streamRes.status, 200);
    assert.equal(streamRes.headers['content-type'], 'image/png');
    assert.ok(streamRes.headers.etag);

    const delRes = await request(app)
      .delete(`/api/admin/book-now/media/${mediaId}`)
      .set('Cookie', adminCookie);
    assert.equal(delRes.status, 200);
  });

  it('isolates draft edits from live public endpoint until published, and supports discard-draft', async () => {
    const initAdmin = await request(app)
      .get('/api/admin/book-now')
      .set('Cookie', adminCookie);
    assert.equal(initAdmin.status, 200);
    const baseDraft = initAdmin.body.data.draft;
    const originalHeading = initAdmin.body.data.published.heading;

    const uploadRes = await request(app)
      .post('/api/admin/book-now/media')
      .set('Cookie', adminCookie)
      .send({ imageData: SAMPLE_PNG_BASE64, fileName: 'gallery-new.png' });
    assert.equal(uploadRes.status, 201);

    const draftPayload = {
      ...baseDraft,
      heading: 'Custom Priority Tax & Corporate Briefing (Draft)',
      galleryImages: [
        {
          id: 'custom-gal-1',
          title: 'Uploaded Custom Chamber Photo',
          caption: 'Brand new uploaded image',
          altText: 'Custom Chamber Photo',
          imageUrl: uploadRes.body.data.url,
          sortOrder: 0,
          isVisible: true,
        },
      ],
      sections: [
        ...baseDraft.sections,
        {
          id: 'custom-sec-3',
          title: 'Urgent NBR Notice Defense',
          subtitle: 'RAPID RESPONSE',
          description: 'Structured review of NBR tax and VAT notices.',
          content: 'Verify limitation date\nCompile supporting challans',
          layout: 'full-width',
          isVisible: true,
          sortOrder: baseDraft.sections.length,
        },
      ],
    };

    const saveDraftRes = await request(app)
      .put('/api/admin/book-now/draft')
      .set('Cookie', adminCookie)
      .send(draftPayload);
    assert.equal(saveDraftRes.status, 200);
    assert.equal(saveDraftRes.body.data.hasUnpublishedChanges, true);

    // Public route MUST still serve old published heading until Publish is clicked
    const pubBeforePublish = await request(app).get('/api/book-now');
    assert.equal(pubBeforePublish.status, 200);
    assert.equal(pubBeforePublish.body.data.heading, originalHeading);

    // Now Publish
    const publishRes = await request(app)
      .post('/api/admin/book-now/publish')
      .set('Cookie', adminCookie)
      .send({});
    assert.equal(publishRes.status, 200);
    assert.equal(publishRes.body.data.hasUnpublishedChanges, false);

    // Public route now serves newly published content & gallery
    const pubAfterPublish = await request(app).get('/api/book-now');
    assert.equal(pubAfterPublish.status, 200);
    assert.equal(pubAfterPublish.body.data.heading, 'Custom Priority Tax & Corporate Briefing (Draft)');
    assert.equal(pubAfterPublish.body.data.galleryImages.length, 1);
    assert.equal(pubAfterPublish.body.data.galleryImages[0].imageUrl, uploadRes.body.data.url);
    assert.ok(pubAfterPublish.body.data.sections.some((s: any) => s.id === 'custom-sec-3'));

    // Edit draft and discard
    await request(app)
      .put('/api/admin/book-now/draft')
      .set('Cookie', adminCookie)
      .send({ ...draftPayload, heading: 'Temporary Edit To Discard' });

    const discardRes = await request(app)
      .post('/api/admin/book-now/discard-draft')
      .set('Cookie', adminCookie);
    assert.equal(discardRes.status, 200);
    assert.equal(discardRes.body.data.hasUnpublishedChanges, false);
    assert.equal(discardRes.body.data.draft.heading, 'Custom Priority Tax & Corporate Briefing (Draft)');
  });
});
