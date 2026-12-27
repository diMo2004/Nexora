import type { NextFunction, Request, Response } from 'express';

export function requireUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (!request.isAuthenticated() || !request.user?.id) {
    response.status(401).json({ error: 'authentication_required' });
    return;
  }
  next();
}

export function requireSameOrigin(webOrigin: string) {
  return (request: Request, response: Response, next: NextFunction) => {
    const origin = request.get('origin');
    if (origin && origin !== webOrigin) {
      response.status(403).json({ error: 'origin_not_allowed' });
      return;
    }
    next();
  };
}
