import { AiError, failureForStatus, hostOf, PROVIDERS, type AiConfig, type Message } from '@/domain/ai';

export const TEST_TIMEOUT_MS = 30_000;
/** A batch of ideas takes longer to write than a one-word test answer. */
const TIMEOUT_MS = 60_000;

type Fetch = typeof fetch;
type Answer = { status: number; body: unknown } | 'timeout' | 'network';

/** The timer covers the body too, so a reply that stalls half way also times out. */
async function once(url: string, init: RequestInit, fetchFn: Fetch, limit: number): Promise<Answer> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), limit);
  try {
    const response = await fetchFn(url, { ...init, signal: abort.signal });
    const body: unknown = response.ok ? await response.json().catch(() => null) : null;
    return abort.signal.aborted ? 'timeout' : { status: response.status, body };
  } catch {
    return abort.signal.aborted ? 'timeout' : 'network';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Both presets think before answering unless told not to, which a short post does not need.
 * A custom address may reject a field it does not know, so only the preset hosts get one.
 */
function withoutThinking(config: AiConfig): Record<string, unknown> {
  if (hostOf(config.url) !== hostOf(PROVIDERS[config.provider].url)) return {};
  if (config.provider === 'deepseek') return { thinking: { type: 'disabled' } };
  // Some other models on OpenRouter cannot turn it off and refuse the request.
  return config.model.trim().startsWith('deepseek/') ? { reasoning: { effort: 'none' } } : {};
}

/**
 * A failed request looks the same with no network and with a wrong address. For an address
 * the owner typed, the provider's own address says which it is.
 */
async function whyUnreachable(config: AiConfig, fetchFn: Fetch): Promise<AiError> {
  const known = PROVIDERS[config.provider].url;
  if (hostOf(config.url) === hostOf(known)) return new AiError('offline');
  const answer = await once(known, { method: 'HEAD' }, fetchFn, TEST_TIMEOUT_MS);
  return new AiError(typeof answer === 'string' ? 'offline' : 'unreachable');
}

/** One chat request, retried once on a network error or a server error. Returns the reply text. */
export async function chat(
  config: AiConfig,
  key: string,
  messages: Message[],
  fetchFn: Fetch = fetch,
  limit: number = TIMEOUT_MS,
): Promise<string> {
  if (!hostOf(config.url)) throw new AiError('insecure');
  const url = `${config.url.trim().replace(/\/+$/, '')}/chat/completions`;
  const init: RequestInit = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: config.model.trim(), messages, ...withoutThinking(config) }),
  };
  let answer = await once(url, init, fetchFn, limit);
  if (answer === 'network' || (typeof answer !== 'string' && answer.status >= 500)) {
    answer = await once(url, init, fetchFn, limit);
  }
  if (answer === 'timeout') throw new AiError('timeout');
  if (answer === 'network') throw await whyUnreachable(config, fetchFn);
  if (answer.status >= 400) throw new AiError(failureForStatus(answer.status));
  const body = answer.body as { choices?: { message?: { content?: unknown } }[] } | null;
  const content = body?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') throw new AiError('bad-reply');
  return content;
}
