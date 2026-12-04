import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

function contextWithAuthorization(authorization?: string): ExecutionContext {
  const request = { headers: authorization ? { authorization } : {} };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('AuthGuard', () => {
  it('rejects a missing bearer token', async () => {
    const authService = { verifyAccessToken: jest.fn() };
    const guard = new AuthGuard(authService as never);

    await expect(guard.canActivate(contextWithAuthorization())).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(authService.verifyAccessToken).not.toHaveBeenCalled();
  });

  it('rejects an invalid token returned by the verifier', async () => {
    const authService = {
      verifyAccessToken: jest.fn().mockRejectedValue(new UnauthorizedException()),
    };
    const guard = new AuthGuard(authService as never);

    await expect(
      guard.canActivate(contextWithAuthorization('Bearer invalid-token')),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('attaches the verified token subject to the request', async () => {
    const user = { id: 'supabase-user-id', claims: {} };
    const authService = { verifyAccessToken: jest.fn().mockResolvedValue(user) };
    const guard = new AuthGuard(authService as never);
    const request = { headers: { authorization: 'Bearer verified-token' } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request).toHaveProperty('user', user);
  });
});

