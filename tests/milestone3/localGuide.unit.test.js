'use strict';

const { validateCreateCategory, validateUpdateCategory } = require('../../src/validators/category.validator');
const { validateCreateTag } = require('../../src/validators/tag.validator');
const { validateCreatePlace, validateUpdatePlace } = require('../../src/validators/place.validator');
const { validateCreateBookmark } = require('../../src/validators/bookmark.validator');

const categoryRepository = require('../../src/repositories/category.repository');
const tagRepository = require('../../src/repositories/tag.repository');
const placeRepository = require('../../src/repositories/place.repository');
const bookmarkRepository = require('../../src/repositories/bookmark.repository');

const categoryService = require('../../src/services/category.service');
const tagService = require('../../src/services/tag.service');
const placeService = require('../../src/services/place.service');
const bookmarkService = require('../../src/services/bookmark.service');

describe('Milestone 3 Unit — Validators & Services', () => {
  beforeEach(() => jest.restoreAllMocks());

  test('category validators catch invalid group_type and empty update', () => {
    expect(validateCreateCategory({ body: { name: 'A', group_type: 'BAD', description: 'no' } })).toMatchObject({
      name: expect.any(String),
      group_type: expect.any(String),
      description: expect.any(String),
    });
    expect(validateUpdateCategory({ body: {} }).body).toBeDefined();
  });

  test('tag validator validates slug format', () => {
    expect(validateCreateTag({ body: { name: 'Halal', slug: 'Invalid Slug!' } }).slug).toBeDefined();
    expect(validateCreateTag({ body: { name: 'Halal Food' } })).toEqual({});
  });

  test('place validator enforces required fields and tagIds integer array', () => {
    const errors = validateCreatePlace({
      body: { name: 'AB', category_id: -1, address: '', area: '', description: '', price_level: 'FREE', tagIds: ['x'] },
    });
    expect(Object.keys(errors)).toEqual(
      expect.arrayContaining(['name', 'category_id', 'address', 'area', 'description', 'price_level', 'tagIds'])
    );
    expect(validateUpdatePlace({ body: {} }).body).toBeDefined();
  });

  test('bookmark validator checks place_id and note length', () => {
    expect(validateCreateBookmark({ body: { place_id: 0, note: 'x'.repeat(501) } })).toMatchObject({
      place_id: expect.any(String),
      note: expect.any(String),
    });
  });

  test('CategoryService rejects duplicate name (409) and FK restrict delete (409)', async () => {
    jest.spyOn(categoryRepository, 'findByName').mockResolvedValueOnce({ id: 1, name: 'Groceries' });
    await expect(
      categoryService.create({ name: 'Groceries', group_type: 'GROCERY', description: 'Desc here' })
    ).rejects.toMatchObject({ status: 409 });

    jest.spyOn(categoryRepository, 'findById').mockResolvedValueOnce({ id: 1 });
    jest
      .spyOn(categoryRepository, 'deleteById')
      .mockRejectedValueOnce(Object.assign(new Error('fk'), { name: 'SequelizeForeignKeyConstraintError' }));
    await expect(categoryService.remove('1')).rejects.toMatchObject({ status: 409 });
  });

  test('TagService auto-slugifies name on create', async () => {
    jest.spyOn(tagRepository, 'findBySlugOrName').mockResolvedValue(null);
    const spy = jest.spyOn(tagRepository, 'create').mockImplementation(async (p) => ({ id: 1, ...p }));
    const tag = await tagService.create({ name: 'Near UMY Campus' });
    expect(spy).toHaveBeenCalledWith({ name: 'Near UMY Campus', slug: 'near-umy-campus' });
    expect(tag.slug).toBe('near-umy-campus');
  });

  test('PlaceService verifies category and M:N tagIds existence', async () => {
    jest.spyOn(categoryRepository, 'findById').mockResolvedValueOnce(null);
    await expect(
      placeService.create(1, {
        name: 'Valid Place',
        category_id: 99,
        address: 'Jl. Test',
        area: 'Kasihan',
        description: 'Nice place',
        price_level: 'BUDGET',
      })
    ).rejects.toMatchObject({ status: 422 });

    jest.spyOn(categoryRepository, 'findById').mockResolvedValueOnce({ id: 1 });
    jest.spyOn(tagRepository, 'findByIds').mockResolvedValueOnce([{ id: 1 }]);
    await expect(
      placeService.create(1, {
        name: 'Valid Place',
        category_id: 1,
        address: 'Jl. Test',
        area: 'Kasihan',
        description: 'Nice place',
        price_level: 'BUDGET',
        tagIds: [1, 2],
      })
    ).rejects.toMatchObject({ status: 422 });
  });

  test('BookmarkService returns 404 when place missing and 409 on duplicate', async () => {
    jest.spyOn(placeRepository, 'findById').mockResolvedValueOnce(null);
    await expect(bookmarkService.create(1, { place_id: 99 })).rejects.toMatchObject({ status: 404 });

    jest.spyOn(placeRepository, 'findById').mockResolvedValueOnce({ id: 5 });
    jest.spyOn(bookmarkRepository, 'findByUserAndPlace').mockResolvedValueOnce({ id: 10 });
    await expect(bookmarkService.create(1, { place_id: 5 })).rejects.toMatchObject({ status: 409 });
  });
});
