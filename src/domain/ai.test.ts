import { chat } from '@/services/ai';

import { AiError, eachBatch, failureForStatus, hostOf, parseCards, parseIdeas, parseRewrite, PROVIDERS } from './ai';
import { blankQuestion, blanksIn, fillBlanks } from './blanks';

const config = { provider: 'deepseek' as const, url: PROVIDERS.deepseek.url, model: 'm', batch: 5 };
const reply = (status: number, content?: unknown) =>
  ({ ok: status < 400, status, json: async () => ({ choices: [{ message: { content } }] }) }) as Response;

const reasonOf = async (run: Promise<unknown>) => run.then(() => 'none', (e: AiError) => e.reason);

describe('chat', () => {
  it('returns the reply text', async () => {
    const fetchFn = jest.fn().mockResolvedValue(reply(200, 'hello'));
    await expect(chat(config, 'k', [], fetchFn)).resolves.toBe('hello');
    expect(fetchFn.mock.calls[0][0]).toBe('https://api.deepseek.com/chat/completions');
  });

  it('refuses http without sending anything', async () => {
    const fetchFn = jest.fn();
    expect(await reasonOf(chat({ ...config, url: 'http://api.deepseek.com' }, 'k', [], fetchFn))).toBe('insecure');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('retries a server error once and a client error never', async () => {
    const server = jest.fn().mockResolvedValue(reply(500));
    expect(await reasonOf(chat(config, 'k', [], server))).toBe('server');
    expect(server).toHaveBeenCalledTimes(2);
    const wrongKey = jest.fn().mockResolvedValue(reply(401));
    expect(await reasonOf(chat(config, 'k', [], wrongKey))).toBe('key');
    expect(wrongKey).toHaveBeenCalledTimes(1);
  });

  it('tells no network from a wrong address', async () => {
    const down = jest.fn().mockRejectedValue(new TypeError('failed'));
    expect(await reasonOf(chat(config, 'k', [], down))).toBe('offline');
    const custom = { ...config, url: 'https://nowhere.example' };
    const typo = jest.fn(async (url: string) => {
      if (url.startsWith('https://nowhere')) throw new TypeError('failed');
      return reply(200);
    });
    expect(await reasonOf(chat(custom, 'k', [], typo as unknown as typeof fetch))).toBe('unreachable');
  });

  it('rejects a reply with no text', async () => {
    expect(await reasonOf(chat(config, 'k', [], jest.fn().mockResolvedValue(reply(200, 4))))).toBe('bad-reply');
  });
});

describe('eachBatch', () => {
  const reason = (error: unknown) => (error as AiError).reason;

  it('goes on after a bad reply and stops at anything else', async () => {
    const asked: string[] = [];
    const failures: Record<string, AiError> = { b: new AiError('bad-reply'), c: new AiError('credit') };
    const failure = await eachBatch(['a', 'b', 'c', 'd'], async (item) => {
      asked.push(item);
      if (failures[item]) throw failures[item];
    }, reason);
    expect(asked).toEqual(['a', 'b', 'c']);
    expect(failure).toBe('credit');
  });
});

describe('thinking', () => {
  const sent = async (change: object) => {
    const fetchFn = jest.fn().mockResolvedValue(reply(200, 'ok'));
    await chat({ ...config, ...change }, 'k', [], fetchFn);
    return JSON.parse(fetchFn.mock.calls[0][1].body);
  };

  it('is turned off for the presets only', async () => {
    expect((await sent({})).thinking).toEqual({ type: 'disabled' });
    const router = { provider: 'openrouter', url: PROVIDERS.openrouter.url, model: PROVIDERS.openrouter.model };
    expect((await sent(router)).reasoning).toEqual({ effort: 'none' });
    expect(Object.keys(await sent({ url: 'https://my.example/v1' }))).toEqual(['model', 'messages']);
  });
});

describe('replies', () => {
  it('reads ideas inside a code fence and drops the unusable ones', () => {
    const items = [
      { hook: 'Ship small 🚀', caption: 'One change — then check', hashtags: ['#a', '#b'], effort: 'huge' },
      { hook: 'Leverage your time' },
      { caption: 'no hook' },
    ];
    const ideas = parseIdeas('```json\n' + JSON.stringify(items) + '\n```', 'linkedin');
    expect(ideas).toEqual([
      { hook: 'Ship small', format: 'text post', caption: 'One change, then check', hashtags: '#a #b', effort: 'quick' },
    ]);
  });

  it('rejects a reply that is not a list', () => {
    expect(() => parseIdeas('sorry', 'x')).toThrow(AiError);
    expect(() => parseIdeas('[]', 'x')).toThrow(AiError);
  });

  it('keeps cards only for the asked platforms, within their limits', () => {
    const items = [
      { platform: 'X', format: 'Thread', text: 'a'.repeat(400) },
      { platform: 'facebook', text: 'not asked' },
    ];
    const cards = parseCards(JSON.stringify(items), ['linkedin', 'x']);
    expect(cards.map((c) => c.platformId)).toEqual(['x']);
    expect(cards[0].text).toHaveLength(280);
  });

  it('strips quotes from a rewrite', () => {
    expect(parseRewrite('"Better words"', null)).toBe('Better words');
    expect(() => parseRewrite('  ', null)).toThrow(AiError);
  });

  it('knows hosts and status codes', () => {
    expect(hostOf('https://API.deepseek.com/v1')).toBe('api.deepseek.com');
    expect(hostOf('https://evil.com@api.deepseek.com')).toBeNull();
    expect(failureForStatus(402)).toBe('credit');
    expect(failureForStatus(418)).toBe('refused');
  });
});

describe('blanks', () => {
  it('lists each blank once and fills what was typed', () => {
    expect(blanksIn('I learned {what} from {project}', '{what} again')).toEqual(['what', 'project']);
    expect(fillBlanks('I learned {what} from {project}', { what: 'tests' })).toBe('I learned tests from {project}');
    expect(blankQuestion('tool')).toBe('Tool?');
  });
});
