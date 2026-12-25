import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(port, '0.0.0.0', () =>
    console.log(`Nexora API listening on ${port}`),
  );
}
