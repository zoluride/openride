import type { Session } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import {
  createPhoneAuthService,
  normalizeSupportedPhoneNumber,
  phoneAuthErrorMessage,
  resendSecondsRemaining,
  type PhoneAuthClient,
} from './phone-auth';

function createFakeClient(overrides: Partial<Pick<PhoneAuthClient, 'signInWithOtp' | 'verifyOtp'>> = {}) {
  return {
    signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
    verifyOtp: vi.fn().mockResolvedValue({ data: { session: {} as Session }, error: null }),
    ...overrides,
  } as unknown as PhoneAuthClient;
}

describe('phone sign-in helpers', () => {
  it.each([
    ['+234 801 234 5678', '+2348012345678'],
    ['+234 (901) 234-5678', '+2349012345678'],
    ['+2347012345678', '+2347012345678'],
    ['+234801234567', null],
    ['+23480123456789', null],
    ['+2346012345678', null],
    ['  ', null],
  ])('accepts only Nigerian E.164 mobile numbers: %s', (input, expected) => {
    expect(normalizeSupportedPhoneNumber(input)).toBe(expected);
  });

  it.each([
    ['+61 (4) 1234-5678'],
    ['+1 202 555 0100'],
    ['+44 20 1234 5678'],
    ['+27 821 234 567'],
    ['+255 712 345 678'],
    ['+256 701 234 567'],
    ['+254 712 345 678'],
    ['+233 501 234 567'],
  ])('rejects non-Nigerian numbers at launch: %s', (input) => {
    expect(normalizeSupportedPhoneNumber(input)).toBeNull();
  });

  it('never sends an invalid or non-Nigerian number to Auth', async () => {
    const client = createFakeClient();
    const auth = createPhoneAuthService(client);

    await expect(auth.sendOtp('')).rejects.toThrow('supported country code');
    await expect(auth.sendOtp('+61 400 000 0000')).rejects.toThrow('supported country code');
    await expect(auth.sendOtp('+1 202 555 0100')).rejects.toThrow('supported country code');
    expect(client.signInWithOtp).not.toHaveBeenCalled();
  });

  it('sends the normalized Nigerian phone to Supabase Auth', async () => {
    const client = createFakeClient();
    await createPhoneAuthService(client).sendOtp('+234 801 234 5678');
    expect(client.signInWithOtp).toHaveBeenCalledWith({
      phone: '+2348012345678',
      options: { data: { role: 'driver' } },
    });
  });

  it('requires verifyOtp to return a real session before sign-in can continue', async () => {
    const session = {} as Session;
    const client = createFakeClient({
      verifyOtp: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    });
    await expect(createPhoneAuthService(client).verifyOtp('+2348012345678', '123456')).resolves.toBe(session);

    const noSessionClient = createFakeClient({
      verifyOtp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    });
    await expect(
      createPhoneAuthService(noSessionClient).verifyOtp('+2348012345678', '123456'),
    ).rejects.toThrow('did not return a session');
  });

  it('maps network, rate limit, and wrong/expired code errors to useful messages', () => {
    expect(phoneAuthErrorMessage(new TypeError('Failed to fetch'), 'send')).toMatch(/local Supabase Auth/i);
    expect(phoneAuthErrorMessage({ status: 429 }, 'send')).toMatch(/Too many code requests/i);
    expect(phoneAuthErrorMessage({ code: 'otp_expired' }, 'verify')).toMatch(/incorrect or expired/i);
  });

  it('counts down resend cooldown without allowing negative time', () => {
    expect(resendSecondsRemaining(31_000, 1_000)).toBe(30);
    expect(resendSecondsRemaining(999, 1_000)).toBe(0);
  });
});
