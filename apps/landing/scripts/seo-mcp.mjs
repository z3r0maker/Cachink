/**
 * The read-only Search Console MCP server (L-14), on stdio: `.mcp.json`
 * registers it as `search-console`, so Claude Code can read the report,
 * query Search Analytics, inspect URLs and list sitemaps.
 *
 * It signs in from the credential `pnpm seo:login` saved and never prints it.
 * stdout carries only JSON-RPC; anything else goes to stderr.
 */
import { createInterface } from 'node:readline';

import { herramientas } from '../seo/herramientas-mcp.js';
import { crearServidor, procesarLinea } from '../seo/mcp-protocolo.js';

const responder = crearServidor({
  nombre: 'xangarro-search-console',
  version: '1.0.0',
  herramientas: herramientas(process.env),
});

createInterface({ input: process.stdin }).on('line', (linea) => {
  procesarLinea(responder, linea)
    .then((salida) => salida && process.stdout.write(`${salida}\n`))
    .catch((e) => console.error(e));
});
