import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const router = Router();

// Resolve the repo-level docs/openapi.json relative to the server cwd.
const SPEC_PATH = path.resolve(process.cwd(), '..', 'docs', 'openapi.json');

router.get('/openapi.json', async (_req, res) => {
  try {
    const spec = await readFile(SPEC_PATH, 'utf8');
    res.type('application/json').send(spec);
  } catch {
    res.status(404).json({ error: 'Spec not found' });
  }
});

// Redoc renders the spec — zero server deps, loaded from CDN.
router.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html>
<html><head><meta charset="utf-8"/><title>MatemEasy API</title>
<meta name="viewport" content="width=device-width, initial-scale=1"/></head>
<body><redoc spec-url="/api/docs/openapi.json"></redoc>
<script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
</body></html>`);
});

export default router;
