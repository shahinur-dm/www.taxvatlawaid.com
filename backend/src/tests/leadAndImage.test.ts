import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { Admin } from '../models/Admin';
import { Lead } from '../models/Lead';
import { SiteImage } from '../models/SiteImage';

describe('Landing Page Lead & Image Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminCookie: string;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);

    app = createApp();

    // Create an admin user
    await Admin.create({
      name: 'Test Super Admin',
      email: 'lead_admin@taxvatlawaid.com',
      passwordHash: 'SuperSecret123!',
      role: 'super_admin',
      isActive: true,
    });

    // Log in to get JWT cookie
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'lead_admin@taxvatlawaid.com', password: 'SuperSecret123!' });

    assert.equal(loginRes.status, 200);
    const cookies = loginRes.headers['set-cookie'];
    assert.ok(cookies && cookies.length > 0);
    adminCookie = (Array.isArray(cookies) ? cookies[0] : cookies).split(';')[0];
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('submits a new Lead from Landing Page format and verifies reference ID', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Kamal Hossain',
        phone: '01711223344',
        whatsappNumber: '01711223344',
        email: 'kamal@example.com',
        clientType: 'Company Director / Corporate',
        serviceCategory: 'Income Tax & Corporate Tax (e-TIN, Returns, TDS, Audit)',
        consultationType: 'Chamber Visit',
        preferredDate: '2026-11-25',
        preferredTime: '4:00 PM',
        description: 'Need assistance with corporate tax return and withholding audit.',
        privacyConsent: true,
        leadSource: 'Landing Page',
        utmSource: 'facebook',
        utmCampaign: 'promo_nov2026',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.lead.leadReference.startsWith('TVLA-'));
    assert.equal(res.body.lead.fullName, 'Kamal Hossain');
    assert.equal(res.body.lead.status, 'New');

    // Also check status tracker
    const statusRes = await request(app)
      .get(`/api/appointments/status?inquiryId=${res.body.lead.leadReference}&phoneLast4=3344`);

    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.inquiry.inquiry_id, res.body.lead.leadReference);
  });

  it('provides /api/availability endpoint for landing page date/time picker', async () => {
    const res = await request(app).get('/api/availability?date=2026-11-25');
    assert.equal(res.status, 200);
    assert.equal(res.body.date, '2026-11-25');
    assert.ok(Array.isArray(res.body.slots));
    assert.ok(res.body.slots.length > 0);
    assert.ok(res.body.slots[0].slot_time);
    assert.ok(res.body.slots[0].slot_label);
  });

  it('lists leads with admin auth, supports search, filtering, status change, and notes', async () => {
    // 1. Unauthorized access blocked
    const unauth = await request(app).get('/api/admin/leads');
    assert.equal(unauth.status, 401);

    // 2. Admin retrieves lead
    const listRes = await request(app)
      .get('/api/admin/leads?search=Kamal')
      .set('Cookie', adminCookie);

    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.success, true);
    assert.ok(listRes.body.data.length >= 1);
    const leadId = listRes.body.data[0]._id;

    // 3. Update lead status
    const updateRes = await request(app)
      .patch(`/api/admin/leads/${leadId}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'Contacted' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, 'Contacted');

    // 4. Update admin internal notes
    const notesRes = await request(app)
      .patch(`/api/admin/leads/${leadId}/notes`)
      .set('Cookie', adminCookie)
      .send({ adminNotes: 'Called client, confirmed chamber appointment.' });

    assert.equal(notesRes.status, 200);
    assert.equal(notesRes.body.data.adminNotes, 'Called client, confirmed chamber appointment.');
  });

  it('exports leads CSV with correct headers and content', async () => {
    const csvRes = await request(app)
      .get('/api/admin/leads/export')
      .set('Cookie', adminCookie);

    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.text.includes('Reference ID'));
    assert.ok(csvRes.text.includes('Kamal Hossain'));
    assert.ok(csvRes.text.includes('Income Tax & Corporate Tax'));
  });

  it('manages dynamic website and landing page images', async () => {
    // 1. Get admin site images (now with all 14 comprehensive inventory entries)
    const imagesRes = await request(app)
      .get('/api/admin/site-images')
      .set('Cookie', adminCookie);

    assert.equal(imagesRes.status, 200);
    assert.ok(imagesRes.body.data.length >= 14);

    // 2. Upload a replacement image for hero section
    const dummyBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    const uploadRes = await request(app)
      .post('/api/admin/site-images/upload')
      .set('Cookie', adminCookie)
      .send({
        sectionKey: 'heroSection',
        imageBase64: dummyBase64,
      });

    assert.equal(uploadRes.status, 200);
    assert.ok(uploadRes.body.url.startsWith('/uploads/heroSection-'));

    // 3. Upload a replacement image for landing page
    const landingUploadRes = await request(app)
      .post('/api/admin/site-images/upload')
      .set('Cookie', adminCookie)
      .send({
        sectionKey: 'landingHeroChamber',
        imageBase64: dummyBase64,
      });

    assert.equal(landingUploadRes.status, 200);
    assert.ok(landingUploadRes.body.url.startsWith('/uploads/landingHeroChamber-'));

    // 3. Verify public image endpoint reflects update
    const publicRes = await request(app).get('/api/site-images');
    assert.equal(publicRes.status, 200);
    assert.ok(publicRes.body.map.heroSection.startsWith('/uploads/heroSection-'));

    // 4. Reset back to default
    const resetRes = await request(app)
      .post('/api/admin/site-images/reset')
      .set('Cookie', adminCookie)
      .send({ sectionKey: 'heroSection' });

    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.body.data.currentUrl, '/images/hero-chamber.jpg');
  });
});
