'use strict';

const env = require('../../src/config/env');
const aiProviderService = require('../../src/services/aiProvider.service');
const aiService = require('../../src/services/ai.service');
const chatService = require('../../src/services/chat.service');
const aiExplanationRepository = require('../../src/repositories/aiExplanation.repository');
const chatSessionRepository = require('../../src/repositories/chatSession.repository');
const chatMessageRepository = require('../../src/repositories/chatMessage.repository');
const { validateAsk, validateUpdateNote } = require('../../src/validators/ai.validator');
const { validateCreateSession, validateSendMessage } = require('../../src/validators/chat.validator');

describe('Milestone 4 Unit — Gemini AI Provider, AiService & ChatService', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.restoreAllMocks();
    env.ai.gemini.apiKey = 'test-gemini-key';
    env.ai.gemini.model = 'gemini-3.5-flash-lite';
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('validators enforce topic, question, mode, and chat text limits', () => {
    expect(validateAsk({ body: { topic: 'INVALID', question: '' } })).toMatchObject({
      topic: expect.any(String),
      question: expect.any(String),
    });
    expect(validateUpdateNote({ body: { personal_note: 'x'.repeat(501) } }).personal_note).toBeDefined();
    expect(validateCreateSession({ body: { title: '', mode: 'WRONG' } })).toMatchObject({
      title: expect.any(String),
      mode: expect.any(String),
    });
    expect(validateSendMessage({ body: { text: '' } }).text).toBeDefined();
  });

  test('AiProviderService calls Gemini API without PII and returns answer', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Aku laper banget!' }] } }],
      }),
    });

    const result = await aiProviderService.askExplanation({ topic: 'TRANSLATION', question: 'I am starving' });
    expect(result).toEqual({ answer: 'Aku laper banget!', provider: 'GEMINI' });
    expect(global.fetch.mock.calls[0][0]).toContain('/models/gemini-3.5-flash-lite:generateContent');
    const bodySent = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(JSON.stringify(bodySent)).not.toMatch(/email|password/i);
  });

  test('AiProviderService parses JSON translation chat from Gemini', async () => {
    env.ai.gemini.model = 'models/gemini-3.5-flash-lite';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: '{"translated_text":"Es teh tawar ya","cultural_note":"Polite at warung"}' }],
            },
          },
        ],
      }),
    });

    const res = await aiProviderService.translateChat({
      mode: 'CASUAL_TRANSLATE',
      sourceLang: 'en',
      targetLang: 'id',
      history: [{ sender: 'USER', original_text: 'Hi' }],
      text: 'Unsweetened iced tea please',
    });
    expect(global.fetch.mock.calls[0][0]).toContain('/models/gemini-3.5-flash-lite:generateContent');
    expect(res).toEqual({
      translated_text: 'Es teh tawar ya',
      cultural_note: 'Polite at warung',
      provider: 'GEMINI',
    });
  });

  test('AiProviderService maps timeout to 504 and upstream/empty errors to 502', async () => {
    global.fetch = jest.fn().mockRejectedValue(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    await expect(aiProviderService.askExplanation({ topic: 'CULTURE', question: 'Salim?' })).rejects.toMatchObject({
      status: 504,
    });

    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(aiProviderService.askExplanation({ topic: 'CULTURE', question: 'Salim?' })).rejects.toMatchObject({
      status: 502,
    });

    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ candidates: [] }) });
    await expect(aiProviderService.askExplanation({ topic: 'CULTURE', question: 'Salim?' })).rejects.toMatchObject({
      status: 502,
    });
  });

  test('AiService does not save row when AI provider fails', async () => {
    jest.spyOn(aiProviderService, 'askExplanation').mockRejectedValue(Object.assign(new Error('fail'), { status: 502 }));
    const saveSpy = jest.spyOn(aiExplanationRepository, 'create');
    await expect(aiService.ask(1, { topic: 'CULTURE', question: 'What is salim?' })).rejects.toMatchObject({ status: 502 });
    expect(saveSpy).not.toHaveBeenCalled();
  });

  test('ChatService enforces ownership and skips assistant message on AI error', async () => {
    jest.spyOn(chatSessionRepository, 'findByIdAndUser').mockResolvedValueOnce(null);
    await expect(chatService.sendMessage(1, '99', { text: 'Hello' })).rejects.toMatchObject({ status: 404 });

    jest.spyOn(chatSessionRepository, 'findByIdAndUser').mockResolvedValueOnce({
      id: 1,
      mode: 'CASUAL_TRANSLATE',
      source_lang: 'en',
      target_lang: 'id',
    });
    jest.spyOn(chatMessageRepository, 'findRecentBySession').mockResolvedValueOnce([]);
    const createMsgSpy = jest.spyOn(chatMessageRepository, 'create').mockResolvedValueOnce({ id: 1, sender: 'USER' });
    jest.spyOn(aiProviderService, 'translateChat').mockRejectedValueOnce(Object.assign(new Error('timeout'), { status: 504 }));

    await expect(chatService.sendMessage(1, '1', { text: 'Hello' })).rejects.toMatchObject({ status: 504 });
    expect(createMsgSpy).toHaveBeenCalledTimes(1); // Only USER message, no ASSISTANT row
  });
});
