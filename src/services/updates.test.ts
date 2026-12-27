import { isNewer } from '@/domain/version';

import { checkForUpdate } from './updates';

const reply = (status: number, body?: unknown) =>
  jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body } as Response);

const page = 'https://github.com/khanblair/nudge/releases/tag/v1.1.0';

describe('update check', () => {
  it('compares version numbers, not text', () => {
    expect(isNewer('1.10.0', '1.9.0')).toBe(true);
    expect(isNewer('v1.0', '1.0.0')).toBe(false);
  });

  it('offers a newer release', async () => {
    const result = await checkForUpdate('1.0.0', reply(200, { tag_name: 'v1.1.0', html_url: page }));
    expect(result).toEqual({ status: 'newer', version: '1.1.0', url: page });
  });

  it('treats no releases as up to date and stays quiet offline', async () => {
    expect(await checkForUpdate('1.0.0', reply(404))).toEqual({ status: 'current' });
    expect(await checkForUpdate('1.0.0', jest.fn().mockRejectedValue(new Error()))).toEqual({ status: 'failed' });
  });

  it('refuses a link to anywhere else', async () => {
    const body = { tag_name: 'v2.0.0', html_url: 'https://example.com/nudge.apk' };
    expect(await checkForUpdate('1.0.0', reply(200, body))).toEqual({ status: 'failed' });
  });
});
