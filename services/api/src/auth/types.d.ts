import 'express-session';
import 'passport';

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    oauthLinkUserId?: string;
  }
}
