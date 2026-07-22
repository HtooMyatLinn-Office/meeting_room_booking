import 'dotenv/config';

import { createApp } from './app';
import { connectDatabase, env } from './config';
import { seedUsersIfEmpty } from './modules/users/users.seed';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  await seedUsersIfEmpty();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[server] Listening on http://localhost:${env.PORT}`);
    console.log(`[server] Auth header: ${env.AUTH_HEADER_NAME}`);
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[server] Failed to start', error);
  process.exit(1);
});
