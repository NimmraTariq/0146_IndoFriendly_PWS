'use strict';

process.env.RATE_LIMIT_MAX = '500';

const request = require('supertest');
const app = require('../../src/app');
const { signAccessToken } = require('../../src/utils/jwt');
const categoryRepository = require('../../src/repositories/category.repository');
const tagRepository = require('../../src/repositories/tag.repository');
const placeRepository = require('../../src/repositories/place.repository');
const bookmarkRepository = require('../../src/repositories/bookmark.repository');

describe('Milestone 3 Integration — Categories, Tags (M:N), Places & Bookmarks', () => {
  const adminToken = signAccessToken({ id: 1, role: 'ADMIN' });
  const studentToken = signAccessToken({ id: 2, role: 'STUDENT' });

  beforeEach(() => jest.restoreAllMocks());

  test('RBAC: STUDENT gets 403 on admin mutations, ADMIN gets 403 on student bookmarks', async () => {
    const r1 = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'New Cat', group_type: 'GROCERY', description: 'Test description' });
    expect(r1.status).toBe(403);

    const r2 = await request(app)
      .post('/api/v1/places')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Test Place',
        category_id: 1,
        address: 'Jl. Test',
        area: 'Kasihan',
        description: 'Desc',
        price_level: 'BUDGET',
      });
    expect(r2.status).toBe(403);

    const r3 = await request(app).get('/api/v1/bookmarks').set('Authorization', `Bearer ${adminToken}`);
    expect(r3.status).toBe(403);
  });

  test('Categories, Tags, Places (M:N) & Bookmarks happy path CRUDS', async () => {
    jest.spyOn(categoryRepository, 'findAll').mockResolvedValue([{ id: 1, name: 'Budget Groceries', place_count: 4 }]);
    jest.spyOn(categoryRepository, 'findById').mockResolvedValue({ id: 1, name: 'Budget Groceries' });
    jest.spyOn(categoryRepository, 'findByName').mockResolvedValue(null);
    jest.spyOn(categoryRepository, 'create').mockResolvedValue({ id: 6, name: 'Bakery', group_type: 'RESTAURANT' });

    const catList = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${studentToken}`);
    expect(catList.status).toBe(200);
    expect(catList.body.data[0].place_count).toBe(4);

    const catCreate = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Bakery', group_type: 'RESTAURANT', description: 'Fresh bread shops' });
    expect(catCreate.status).toBe(201);

    jest.spyOn(tagRepository, 'findAll').mockResolvedValue([{ id: 1, name: 'Halal', slug: 'halal' }]);
    jest.spyOn(tagRepository, 'findByIds').mockResolvedValue([{ id: 1, slug: 'halal' }]);
    jest.spyOn(placeRepository, 'create').mockResolvedValue({
      id: 21,
      name: 'Warung Halal UMY',
      tags: [{ id: 1, slug: 'halal' }],
    });
    jest.spyOn(placeRepository, 'findById').mockResolvedValue({ id: 21, name: 'Warung Halal UMY' });
    jest.spyOn(placeRepository, 'deleteById').mockResolvedValue(1);

    const placeCreate = await request(app)
      .post('/api/v1/places')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Warung Halal UMY',
        category_id: 1,
        address: 'Jl. Brawijaya',
        area: 'Kasihan',
        description: 'Affordable halal meals',
        price_level: 'BUDGET',
        tagIds: [1],
      });
    expect(placeCreate.status).toBe(201);
    expect(placeCreate.body.data.tags[0].slug).toBe('halal');

    const placeDelete = await request(app)
      .delete('/api/v1/places/21')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(placeDelete.status).toBe(200);

    jest.spyOn(bookmarkRepository, 'findByUserAndPlace').mockResolvedValue(null);
    jest.spyOn(bookmarkRepository, 'create').mockResolvedValue({ id: 10, user_id: 2, place_id: 21, note: 'Try this' });
    jest.spyOn(bookmarkRepository, 'deleteByIdAndUser').mockResolvedValue(1);

    const bmCreate = await request(app)
      .post('/api/v1/bookmarks')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ place_id: 21, note: 'Try this' });
    expect(bmCreate.status).toBe(201);

    const bmDelete = await request(app)
      .delete('/api/v1/bookmarks/10')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(bmDelete.status).toBe(200);
  });

  test('Swagger documents all Milestone 3 routes', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/api/v1/categories']).toBeDefined();
    expect(res.body.paths['/api/v1/tags']).toBeDefined();
    expect(res.body.paths['/api/v1/places']).toBeDefined();
    expect(res.body.paths['/api/v1/bookmarks']).toBeDefined();
  });
});
