'use strict';

const bookmarkService = require('../services/bookmark.service');
const { sendSuccess } = require('../utils/response');

class BookmarkController {
  async list(req, res, next) {
    try {
      const data = await bookmarkService.list(req.user.id, req.query);
      return sendSuccess(res, 200, 'Bookmarks retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await bookmarkService.getById(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'Bookmark retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await bookmarkService.create(req.user.id, req.body);
      return sendSuccess(res, 201, 'Bookmark saved', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await bookmarkService.updateNote(req.user.id, req.params.id, req.body);
      return sendSuccess(res, 200, 'Bookmark updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await bookmarkService.remove(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'Bookmark deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new BookmarkController();
