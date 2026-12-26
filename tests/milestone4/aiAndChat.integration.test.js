'use strict';

process.env.RATE_LIMIT_MAX = '500';

const request = require('supertest');
const app = require('../../src/app');
const { signAccessToken } = require('../../src/utils/jwt');
const aiProviderService = require('../../src/services/aiProvider.service');
const aiExplanationRepository = require('../../src/repositories/aiExplanation.repository');
const chatSessionRepository = require('../../src/repositories/chatSession.repository');
const chatMessageRepository = require('../../src/repositories/chatMessage.repository');

describe('Milestone 4 Integration — /api/v1/ai and /api/v1/chat Translator Chat', () => {
  const adminToken = signAccessToken({ id: 1, role: 'ADMIN' });
  const studentToken = signAccessToken({ id: 2, role: 'STUDENT' });

  beforeEach(() => jest.restoreAllMocks());

  test('ADMIN receives 403 on AI and Chat endpoints', async () => {
    const r1 = await request(app)
      .post('/api/v1/ai/ask')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ topic: 'TRANSLATION', question: 'Hi' });
    expect(r1.status).toBe(403);

    const r2 = await request(app)
      .get('/api/v1/chat/sessions')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r2.status).toBe(403);
  });

  test('AI ask + history CRUDS works end-to-end', async () => {
    jest.spyOn(aiProviderService, 'askExplanation').mockResolvedValue({
      answer: 'Makan yuk!',
      provider: 'OPENROUTER',
    });
    jest.spyOn(aiExplanationRepository, 'create').mockResolvedValue({
      id: 1,
      user_id: 2,
      topic: 'TRANSLATION',
      question: 'Let us eat',
      answer: 'Makan yuk!',
      personal_note: null,
    });
    jest.spyOn(aiExplanationRepository, 'findAllByUser').mockResolvedValue([{ id: 1, topic: 'TRANSLATION' }]);
    jest.spyOn(aiExplanationRepository, 'updateNote').mockResolvedValue({ id: 1, personal_note: 'Useful' });
    jest.spyOn(aiExplanationRepository, 'deleteByIdAndUser').mockResolvedValue(1);

    const askRes = await request(app)
      .post('/api/v1/ai/ask')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ topic: 'TRANSLATION', question: 'Let us eat' });
    expect(askRes.status).toBe(201);
    expect(askRes.body.data.answer).toBe('Makan yuk!');

    expect((await request(app).get('/api/v1/ai/history').set('Authorization', `Bearer ${studentToken}`)).status).toBe(200);
    expect(
      (
        await request(app)
          .patch('/api/v1/ai/history/1')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ personal_note: 'Useful' })
      ).status
    ).toBe(200);
    expect(
      (await request(app).delete('/api/v1/ai/history/1').set('Authorization', `Bearer ${studentToken}`)).status
    ).toBe(200);
  });

  test('AI Translator Chat sessions CRUDS & multi-turn translate work', async () => {
    jest.spyOn(chatSessionRepository, 'create').mockResolvedValue({
      id: 10,
      user_id: 2,
      title: 'Ordering food',
      source_lang: 'en',
      target_lang: 'id',
      mode: 'CASUAL_TRANSLATE',
    });
    jest.spyOn(chatSessionRepository, 'findAllByUser').mockResolvedValue([{ id: 10, title: 'Ordering food' }]);
    jest.spyOn(chatSessionRepository, 'findByIdAndUser').mockResolvedValue({
      id: 10,
      user_id: 2,
      mode: 'CASUAL_TRANSLATE',
      source_lang: 'en',
      target_lang: 'id',
      messages: [],
    });
    jest.spyOn(chatSessionRepository, 'updateByIdAndUser').mockResolvedValue({ id: 10, title: 'Warung Chat' });
    jest.spyOn(chatSessionRepository, 'touchUpdatedAt').mockResolvedValue([1]);
    jest.spyOn(chatSessionRepository, 'deleteByIdAndUser').mockResolvedValue(1);
    jest.spyOn(chatMessageRepository, 'findRecentBySession').mockResolvedValue([]);
    jest
      .spyOn(chatMessageRepository, 'create')
      .mockResolvedValueOnce({ id: 101, sender: 'USER', original_text: 'No chili please' })
      .mockResolvedValueOnce({
        id: 102,
        sender: 'ASSISTANT',
        translated_text: 'Jangan pedas ya',
        cultural_note: 'Casual and friendly',
        provider: 'OPENROUTER',
      });
    jest.spyOn(aiProviderService, 'translateChat').mockResolvedValue({
      translated_text: 'Jangan pedas ya',
      cultural_note: 'Casual and friendly',
      provider: 'OPENROUTER',
    });

    const created = await request(app)
      .post('/api/v1/chat/sessions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Ordering food' });
    expect(created.status).toBe(201);

    const sent = await request(app)
      .post('/api/v1/chat/sessions/10/messages')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ text: 'No chili please' });
    expect(sent.status).toBe(201);
    expect(sent.body.data.assistantMessage.translated_text).toBe('Jangan pedas ya');

    expect(
      (await request(app).get('/api/v1/chat/sessions').set('Authorization', `Bearer ${studentToken}`)).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch('/api/v1/chat/sessions/10')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Warung Chat' })
      ).status
    ).toBe(200);
    expect(
      (await request(app).delete('/api/v1/chat/sessions/10').set('Authorization', `Bearer ${studentToken}`)).status
    ).toBe(200);
  });

  test('Swagger documents all Milestone 4 AI and Chat endpoints', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/api/v1/ai/ask']).toBeDefined();
    expect(res.body.paths['/api/v1/ai/history']).toBeDefined();
    expect(res.body.paths['/api/v1/chat/sessions']).toBeDefined();
    expect(res.body.paths['/api/v1/chat/sessions/{id}/messages']).toBeDefined();
  });
});
