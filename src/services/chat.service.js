'use strict';

const ApiError = require('../utils/ApiError');
const aiProviderService = require('./aiProvider.service');
const chatSessionRepository = require('../repositories/chatSession.repository');
const chatMessageRepository = require('../repositories/chatMessage.repository');

function parsePositiveId(rawId) {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid chat session id');
  }
  return id;
}

class ChatService {
  async listSessions(userId, query = {}) {
    const filters = {};
    if (typeof query.q === 'string' && query.q.trim()) filters.q = query.q.trim();
    if (typeof query.mode === 'string' && query.mode.trim()) {
      filters.mode = query.mode.trim().toUpperCase();
    }
    return chatSessionRepository.findAllByUser(userId, filters);
  }

  async createSession(userId, { title, source_lang = 'en', target_lang = 'id', mode = 'CASUAL_TRANSLATE' }) {
    return chatSessionRepository.create({
      user_id: userId,
      title: title.trim(),
      source_lang: source_lang.trim().toLowerCase(),
      target_lang: target_lang.trim().toLowerCase(),
      mode: mode.trim().toUpperCase(),
    });
  }

  async getSession(userId, rawId) {
    const id = parsePositiveId(rawId);
    const session = await chatSessionRepository.findByIdAndUser(id, userId, { includeMessages: true });
    if (!session) throw new ApiError(404, 'Chat session not found');
    return session;
  }

  async updateSession(userId, rawId, body) {
    const id = parsePositiveId(rawId);
    const updates = {};
    if (body.title !== undefined) updates.title = body.title.trim();
    if (body.source_lang !== undefined) updates.source_lang = body.source_lang.trim().toLowerCase();
    if (body.target_lang !== undefined) updates.target_lang = body.target_lang.trim().toLowerCase();
    if (body.mode !== undefined) updates.mode = body.mode.trim().toUpperCase();

    const updated = await chatSessionRepository.updateByIdAndUser(id, userId, updates);
    if (!updated) throw new ApiError(404, 'Chat session not found');
    return updated;
  }

  async deleteSession(userId, rawId) {
    const id = parsePositiveId(rawId);
    const deleted = await chatSessionRepository.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Chat session not found');
    return null;
  }

  async sendMessage(userId, rawId, { text }) {
    const sessionId = parsePositiveId(rawId);
    const session = await chatSessionRepository.findByIdAndUser(sessionId, userId, {
      includeMessages: false,
    });
    if (!session) throw new ApiError(404, 'Chat session not found');

    const cleanText = text.trim();
    const recentHistory = await chatMessageRepository.findRecentBySession(sessionId, 10);

    const userMessage = await chatMessageRepository.create({
      session_id: sessionId,
      sender: 'USER',
      original_text: cleanText,
      translated_text: null,
      cultural_note: null,
      provider: null,
    });

    // Call AI provider with conversation context; do not save assistant row on 502/504 failure
    const translation = await aiProviderService.translateChat({
      mode: session.mode,
      sourceLang: session.source_lang,
      targetLang: session.target_lang,
      history: recentHistory,
      text: cleanText,
    });

    const assistantMessage = await chatMessageRepository.create({
      session_id: sessionId,
      sender: 'ASSISTANT',
      original_text: cleanText,
      translated_text: translation.translated_text,
      cultural_note: translation.cultural_note,
      provider: translation.provider,
    });

    await chatSessionRepository.touchUpdatedAt(sessionId);

    return { userMessage, assistantMessage };
  }
}

module.exports = new ChatService();
