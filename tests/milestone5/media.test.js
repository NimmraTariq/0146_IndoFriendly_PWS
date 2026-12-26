'use strict';

process.env.RATE_LIMIT_MAX = '500';

const request = require('supertest');
const app = require('../../src/app');
const { signAccessToken } = require('../../src/utils/jwt');
const storageService = require('../../src/services/storage.service');
const mediaFileRepository = require('../../src/repositories/mediaFile.repository');
const placeRepository = require('../../src/repositories/place.repository');

describe('Milestone 5 — Multer File Upload & Media CRUDS', () => {
  const adminToken = signAccessToken({ id: 1, role: 'ADMIN' });
  const studentToken = signAccessToken({ id: 2, role: 'STUDENT' });

  const tinyPng = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex'
  );

  beforeEach(() => jest.restoreAllMocks());

  test('STUDENT gets 403 when attempting to upload media', async () => {
    const res = await request(app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('file', tinyPng, { filename: 'test.png', contentType: 'image/png' });
    expect(res.status).toBe(403);
  });

  test('Missing file and unsupported MIME type return 422', async () => {
    const missing = await request(app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(missing.status).toBe(422);

    const badMime = await request(app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from('hello'), { filename: 'doc.txt', contentType: 'text/plain' });
    expect(badMime.status).toBe(422);
  });

  test('ADMIN can upload PNG, list, update caption, and delete media', async () => {
    jest.spyOn(placeRepository, 'findById').mockResolvedValue({ id: 1 });
    jest.spyOn(storageService, 'save').mockResolvedValue({
      stored_name: 'abc.png',
      storage_path: '/tmp/abc.png',
      public_url: '/uploads/abc.png',
    });
    jest.spyOn(storageService, 'remove').mockResolvedValue();
    jest.spyOn(mediaFileRepository, 'create').mockResolvedValue({
      id: 7,
      place_id: 1,
      original_name: 'shop.png',
      stored_name: 'abc.png',
      mime_type: 'image/png',
      public_url: '/uploads/abc.png',
      caption: 'Front view',
    });
    jest.spyOn(mediaFileRepository, 'findAll').mockResolvedValue([{ id: 7, caption: 'Front view' }]);
    jest.spyOn(mediaFileRepository, 'findById').mockResolvedValue({
      id: 7,
      stored_name: 'abc.png',
      storage_path: '/tmp/abc.png',
    });
    jest.spyOn(mediaFileRepository, 'update').mockResolvedValue({ id: 7, caption: 'Updated view' });
    jest.spyOn(mediaFileRepository, 'deleteById').mockResolvedValue(1);

    const uploaded = await request(app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('place_id', '1')
      .field('caption', 'Front view')
      .attach('file', tinyPng, { filename: 'shop.png', contentType: 'image/png' });
    expect(uploaded.status).toBe(201);
    expect(uploaded.body.data.public_url).toBe('/uploads/abc.png');

    expect((await request(app).get('/api/v1/media').set('Authorization', `Bearer ${studentToken}`)).status).toBe(200);
    expect(
      (
        await request(app)
          .patch('/api/v1/media/7')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ caption: 'Updated view' })
      ).status
    ).toBe(200);
    expect((await request(app).delete('/api/v1/media/7').set('Authorization', `Bearer ${adminToken}`)).status).toBe(
      200
    );
  });

  test('Swagger documents /api/v1/media endpoints', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/api/v1/media']).toBeDefined();
    expect(res.body.paths['/api/v1/media/{id}']).toBeDefined();
  });
});
