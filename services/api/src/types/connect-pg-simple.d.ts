declare module 'connect-pg-simple' {
  import type session from 'express-session';
  import type { Pool } from 'pg';

  type Options = {
    pool: Pool;
    tableName?: string;
    createTableIfMissing?: boolean;
    pruneSessionInterval?: number | false;
  };

  function connectPgSimple(
    sessionModule: typeof session,
  ): new (options: Options) => session.Store;
  export default connectPgSimple;
}
