import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTPayload,
} from 'jose';
import { AuthenticatedUser } from './auth.types';

@Injectable()
export class AuthService {
  private readonly jwks?: ReturnType<typeof createRemoteJWKSet>;
  private readonly secret?: Uint8Array;
  private readonly issuer: string;

  constructor(private readonly config: ConfigService) {
    const jwksUrl = config.get<string>('SUPABASE_JWT_JWKS_URL');
    this.jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : undefined;
    const jwtSecret = config.get<string>('SUPABASE_JWT_SECRET');
    this.secret = jwtSecret ? new TextEncoder().encode(jwtSecret) : undefined;
    this.issuer =
      config.get<string>('SUPABASE_JWT_ISSUER') ??
      `${config.getOrThrow<string>('SUPABASE_URL')}/auth/v1`;
  }

  async verifyAccessToken(token: string): Promise<AuthenticatedUser> {
    try {
      const options = { issuer: this.issuer, audience: 'authenticated' };
      const { payload } = this.jwks
        ? await jwtVerify(token, this.jwks, options)
        : await jwtVerify(token, this.secret!, options);

      return this.toAuthenticatedUser(payload);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  private toAuthenticatedUser(payload: JWTPayload): AuthenticatedUser {
    if (!payload.sub) {
      throw new UnauthorizedException('Access token has no subject');
    }

    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      role: typeof payload.role === 'string' ? payload.role : undefined,
      claims: payload as Record<string, unknown>,
    };
  }
}

