const h = require('./helpers');
const env = require('../src/config/env');

beforeAll(h.connect);
afterAll(h.disconnect);
beforeEach(h.reset);
const URL = '/api/v1/assistant/chat';
const body = { messages: [{ role: 'user', content: 'How much water should I drink?' }] };
const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; env.anthropicApiKey = undefined; delete process.env.GEMINI_API_KEY; });

describe('AI assistant', () => {
  it('needs a login and the right role', async () => {
    const admin = await h.makeUser('admin', 'a@test.com');
    expect((await h.api().post(URL).send(body)).status).toBe(401);
    expect((await h.api().post(URL).set(h.auth(admin.token)).send(body)).status).toBe(403);
  });
  it('validates the messages (400)', async () => {
    const p = await h.makePatient('p@test.com', []);
    expect((await h.api().post(URL).set(h.auth(p.token)).send({ messages: [] })).status).toBe(400);
    expect((await h.api().post(URL).set(h.auth(p.token)).send({ messages: [{ role: 'assistant', content: 'x' }] })).status).toBe(400);
  });
  it('503 when no API key is configured', async () => {
    const p = await h.makePatient('p@test.com', []);
    expect((await h.api().post(URL).set(h.auth(p.token)).send(body)).status).toBe(503);
  });
  it('calls the model server-side and returns the reply (no key leaks to the client)', async () => {
    const p = await h.makePatient('p@test.com', []);
    env.anthropicApiKey = 'sk-test';
    global.fetch = jest.fn(async (url, opts) => {
      if (String(url).startsWith('https://api.anthropic.com')) {
        const sent = JSON.parse(opts.body);
        expect(opts.headers['x-api-key']).toBe('sk-test');
        expect(sent.system).toMatch(/do NOT diagnose/);
        return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'About 2 liters a day.' }] }) };
      }
      return realFetch(url, opts);
    });
    const res = await h.api().post(URL).set(h.auth(p.token)).send(body);
    expect(res.status).toBe(200);
    expect(res.body.data.reply).toBe('About 2 liters a day.');
    expect(JSON.stringify(res.body)).not.toMatch(/sk-test/);
  });
  it('uses the free Gemini key when GEMINI_API_KEY is set (key stays on the server)', async () => {
    const p = await h.makePatient('p@test.com', []);
    process.env.GEMINI_API_KEY = 'gem-test';
    global.fetch = jest.fn(async (url, opts) => {
      if (String(url).startsWith('https://generativelanguage.googleapis.com')) {
        const sent = JSON.parse(opts.body);
        expect(opts.headers.authorization).toBe('Bearer gem-test');
        expect(sent.messages[0].role).toBe('system');
        expect(sent.messages[0].content).toMatch(/do NOT diagnose/);
        return { ok: true, json: async () => ({ choices: [{ message: { content: 'Drink 2 liters.' } }] }) };
      }
      return realFetch(url, opts);
    });
    const res = await h.api().post(URL).set(h.auth(p.token)).send(body);
    expect(res.status).toBe(200);
    expect(res.body.data.reply).toBe('Drink 2 liters.');
    expect(JSON.stringify(res.body)).not.toMatch(/gem-test/);
  });
});
