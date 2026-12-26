'use strict';

const ApiError = require('../utils/ApiError');
const aiProviderService = require('./aiProvider.service');
const aiExplanationRepository = require('../repositories/aiExplanation.repository');

function parsePositiveId(rawId) {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid AI history id');
  }
  return id;
}

class AiService {
  async ask(userId, { topic, question }) {
    const cleanTopic = topic && String(topic).trim() ? String(topic).trim().toUpperCase() : 'TRANSLATION';
    const cleanQuestion = question.trim();

    // Only topic & question are sent to AI provider (never user PII — NFR-010)
    const { answer } = await aiProviderService.askExplanation({
      topic: cleanTopic,
      question: cleanQuestion,
    });

    return aiExplanationRepository.create({
      userId,
      topic: cleanTopic,
      question: cleanQuestion,
      answer,
    });
  }

  async listHistory(userId, query = {}) {
    const filters = {};
    if (typeof query.q === 'string' && query.q.trim()) filters.q = query.q.trim();
    if (typeof query.topic === 'string' && query.topic.trim()) {
      filters.topic = query.topic.trim().toUpperCase();
    }
    return aiExplanationRepository.findAllByUser(userId, filters);
  }

  async getHistoryItem(userId, rawId) {
    const id = parsePositiveId(rawId);
    const entry = await aiExplanationRepository.findByIdAndUser(id, userId);
    if (!entry) throw new ApiError(404, 'AI history entry not found');
    return entry;
  }

  async updateNote(userId, rawId, { personal_note }) {
    const id = parsePositiveId(rawId);
    const cleanNote = personal_note === null ? null : personal_note.trim() || null;
    const updated = await aiExplanationRepository.updateNote(id, userId, cleanNote);
    if (!updated) throw new ApiError(404, 'AI history entry not found');
    return updated;
  }

  async deleteHistoryItem(userId, rawId) {
    const id = parsePositiveId(rawId);
    const deleted = await aiExplanationRepository.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'AI history entry not found');
    return null;
  }
}

module.exports = new AiService();
