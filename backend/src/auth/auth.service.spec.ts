import { ConfigService } from '@nestjs/config';
import { SignJWT } from 'jose';
import { AuthService } from './auth.service';

const secret = new TextEncoder().encode('test-secret-that-is-long-enough');

function service(): AuthService {
  const values: Record<string, string> = {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_JWT_SECRET: 'test-secret-that-is-long-enough',
  };
  return new AuthService({
    get: (key: string) => values[key],
    getOrThrow: (key: string) => values[key],
  } as unknown as ConfigService);
}

async function token(expiration: string | number = '1h'): Promise<string> {
  return new SignJWT({ email: 'learner@example.com' })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer('https://example.supabase.co/auth/v1')
    .setAudience('authenticated')
    .setSubject('supabase-user-id')
    .setExpirationTime(expiration)
    .sign(secret);
}

describe('AuthService', () => {
  it('accepts a correctly signed access token and uses its subject', async () => {
    await expect(service().verifyAccessToken(await token())).resolves.toEqual(
      expect.objectContaining({ id: 'supabase-user-id', email: 'learner@example.com' }),
    );
  });

  it('rejects a token with an invalid signature', async () => {
    const invalid = await new SignJWT({ email: 'learner@example.com' })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setIssuer('https://example.supabase.co/auth/v1')
      .setAudience('authenticated')
      .setSubject('supabase-user-id')
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('wrong-secret-that-is-long-enough'));

    await expect(service().verifyAccessToken(invalid)).rejects.toThrow(
      'Invalid or expired access token',
    );
  });

  it('rejects an expired token', async () => {
    await expect(service().verifyAccessToken(await token('0s'))).rejects.toThrow(
      'Invalid or expired access token',
    );
  });
});

