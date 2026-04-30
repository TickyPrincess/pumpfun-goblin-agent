import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from '../src/server/app.js';

const { app } = buildApp();
let isReady = false;

async function ensureReady() {
  if (isReady) {
    return;
  }

  await app.ready();
  isReady = true;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureReady();
  app.server.emit('request', req, res);
}
