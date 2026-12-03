import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../src/serverApp.ts';

const app = createApiApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url) {
    const url = new URL(req.url, 'http://localhost');
    const vercelPath = url.searchParams.get('__vercel_path');
    if (vercelPath !== null) {
      url.searchParams.delete('__vercel_path');
      const qs = url.searchParams.toString();
      req.url = `/api/${vercelPath}${qs ? `?${qs}` : ''}`;
    }
  }
  return app(req as any, res as any);
}
