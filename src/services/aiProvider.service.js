'use strict';

const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const EXPLANATION_SYSTEM_INSTRUCTION =
  'You are a friendly Indonesian language and culture buddy for international students. ' +
  'When translating, give the casual everyday Indonesian that young people really say, not textbook-formal wording. ' +
  'Add a formal alternative only when the situation involves a lecturer, an older person or an official setting, with one line on when to use each. ' +
  "For cultural questions, such as salim, explain simply with do's and don'ts.";

function buildChatSystemInstruction(mode, sourceLang, targetLang) {
  const modeGuide = {
    CASUAL_TRANSLATE: 'Translate naturally into casual everyday wording that young locals actually speak.',
    FORMAL_TRANSLATE: 'Translate into polite, formal language suitable for lecturers, elders, or official settings.',
    CULTURE_BUDDY: 'Translate and explain the cultural etiquette, tone, and practical do’s and don’ts.',
  }[mode] || 'Translate naturally.';

  return (
    `You are IndoFriendly AI Translator Chat. Translate from "${sourceLang}" to "${targetLang}". ` +
    `${modeGuide} ` +
    'Respond as valid JSON with keys "translated_text" (string) and "cultural_note" (short string or null).'
  );
}

function getActiveProvider() {
  return env.ai.provider === 'gemini' ? 'GEMINI' : 'OPENROUTER';
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new ApiError(504, 'AI service timed out');
    }
    throw new ApiError(502, 'AI service unavailable');
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenRouter(messages) {
  const { apiKey, model } = env.ai.openrouter;
  if (!apiKey) {
    throw new ApiError(502, 'AI service is not configured (OPENROUTER_API_KEY missing)');
  }

  const response = await fetchWithTimeout(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages }),
    },
    env.ai.timeoutMs
  );

  if (!response.ok) {
    throw new ApiError(502, `AI service returned status ${response.status}`);
  }

  const payload = await response.json();
  const text = payload?.choices?.[0]?.message?.content;
  if (!text || !String(text).trim()) {
    throw new ApiError(502, 'AI service returned an empty answer');
  }
  return String(text).trim();
}

async function callGemini(systemInstruction, contents) {
  const { apiKey, model } = env.ai.gemini;
  if (!apiKey) {
    throw new ApiError(502, 'AI service is not configured (GEMINI_API_KEY missing)');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
    },
    env.ai.timeoutMs
  );

  if (!response.ok) {
    throw new ApiError(502, `AI service returned status ${response.status}`);
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || !String(text).trim()) {
    throw new ApiError(502, 'AI service returned an empty answer');
  }
  return String(text).trim();
}

function parseTranslationPayload(rawText) {
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.translated_text === 'string' && parsed.translated_text.trim()) {
      return {
        translated_text: parsed.translated_text.trim(),
        cultural_note: parsed.cultural_note ? String(parsed.cultural_note).trim() : null,
      };
    }
  } catch {
    // Fallback to raw text when provider does not return JSON
  }
  return {
    translated_text: rawText.trim(),
    cultural_note: null,
  };
}

class AiProviderService {
  getProviderName() {
    return getActiveProvider();
  }

  async askExplanation({ topic, question }) {
    const provider = getActiveProvider();
    const userPrompt = `Topic: ${topic}\nQuestion: ${question}`;

    if (provider === 'GEMINI') {
      const answer = await callGemini(EXPLANATION_SYSTEM_INSTRUCTION, [
        { role: 'user', parts: [{ text: userPrompt }] },
      ]);
      return { answer, provider };
    }

    const answer = await callOpenRouter([
      { role: 'system', content: EXPLANATION_SYSTEM_INSTRUCTION },
      { role: 'user', content: userPrompt },
    ]);
    return { answer, provider };
  }

  async translateChat({ mode, sourceLang, targetLang, history = [], text }) {
    const provider = getActiveProvider();
    const systemPrompt = buildChatSystemInstruction(mode, sourceLang, targetLang);

    let rawText;
    if (provider === 'GEMINI') {
      const contents = history.map((msg) => ({
        role: msg.sender === 'ASSISTANT' ? 'model' : 'user',
        parts: [{ text: msg.sender === 'ASSISTANT' ? msg.translated_text || msg.original_text : msg.original_text }],
      }));
      contents.push({ role: 'user', parts: [{ text }] });
      rawText = await callGemini(systemPrompt, contents);
    } else {
      const messages = [{ role: 'system', content: systemPrompt }];
      for (const msg of history) {
        messages.push({
          role: msg.sender === 'ASSISTANT' ? 'assistant' : 'user',
          content: msg.sender === 'ASSISTANT' ? msg.translated_text || msg.original_text : msg.original_text,
        });
      }
      messages.push({ role: 'user', content: text });
      rawText = await callOpenRouter(messages);
    }

    const parsed = parseTranslationPayload(rawText);
    return { ...parsed, provider };
  }
}

module.exports = new AiProviderService();
