/** The read-only Search Console MCP server (L-14): protocol, arguments and answers. */
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { cuerpoDeConsulta, limiteDe, tablaDeFilas } from '../apps/landing/seo/consulta.js';
import { ErrorSeo } from '../apps/landing/seo/gsc.js';
import { herramientas } from '../apps/landing/seo/herramientas-mcp.js';
import { resumenDeInspeccion, tablaDeSitemaps } from '../apps/landing/seo/inspeccion.js';
import { crearServidor, procesarLinea } from '../apps/landing/seo/mcp-protocolo.js';

const HOY = Date.parse('2026-12-10T12:00:00Z');
const ECO = {
  name: 'eco',
  description: 'Devuelve el texto',
  inputSchema: { type: 'object' },
  ejecutar: async (args: { texto?: string }) => {
    if (args.texto === 'mal') throw new ErrorSeo('SEO_ARGUMENTO', 'texto inválido');
    if (args.texto === 'roto') throw new Error('explotó');
    return `eco: ${args.texto}`;
  },
};
const servidor = crearServidor({ nombre: 'prueba', version: '1.0.0', herramientas: [ECO] });
const pedir = (method: string, params?: unknown) =>
  servidor({ jsonrpc: '2.0', id: 7, method, params });

describe('crearServidor', () => {
  it('answers initialize with the client protocol version and tools capability', async () => {
    const r = await pedir('initialize', { protocolVersion: '2025-03-26' });
    assert.equal(r.result.protocolVersion, '2025-03-26');
    assert.deepEqual(r.result.capabilities, { tools: { listChanged: false } });
    assert.equal(r.result.serverInfo.name, 'prueba');
  });

  it('lists the tools without their code', async () => {
    const { result } = await pedir('tools/list');
    assert.deepEqual(result.tools, [
      { name: 'eco', description: 'Devuelve el texto', inputSchema: { type: 'object' } },
    ]);
  });

  it('runs a tool and returns its text', async () => {
    const { result } = await pedir('tools/call', { name: 'eco', arguments: { texto: 'hola' } });
    assert.deepEqual(result, { content: [{ type: 'text', text: 'eco: hola' }], isError: false });
  });

  it('returns an explained failure as a tool error the model can read', async () => {
    const { result } = await pedir('tools/call', { name: 'eco', arguments: { texto: 'mal' } });
    assert.equal(result.isError, true);
    assert.equal(result.content[0].text, 'texto inválido');
  });

  it('returns an unexpected failure as a JSON-RPC error', async () => {
    const r = await pedir('tools/call', { name: 'eco', arguments: { texto: 'roto' } });
    assert.equal(r.error.code, -32603);
  });

  it('refuses an unknown tool and an unknown method', async () => {
    assert.equal((await pedir('tools/call', { name: 'otra' })).error.code, -32602);
    assert.equal((await pedir('resources/list')).error.code, -32601);
  });

  it('owes nothing to a notification', async () => {
    assert.equal(await servidor({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  });
});

describe('procesarLinea', () => {
  it('answers a line that is not JSON with a parse error', async () => {
    const salida = await procesarLinea(servidor, '{no es json');
    assert.equal(JSON.parse(salida as string).error.code, -32700);
  });

  it('skips blank lines', async () => {
    assert.equal(await procesarLinea(servidor, '   '), null);
  });
});

describe('cuerpoDeConsulta', () => {
  it('defaults to the last 28 days in Mexico by search and page', () => {
    assert.deepEqual(cuerpoDeConsulta({}, HOY), {
      startDate: '2026-11-10',
      endDate: '2026-12-07',
      dimensions: ['query', 'page'],
      type: 'web',
      dimensionFilterGroups: [
        { filters: [{ dimension: 'country', operator: 'equals', expression: 'mex' }] },
      ],
    });
  });

  it('filters by search and page, and drops the country for «todos»', () => {
    const c = cuerpoDeConsulta({ busqueda: 'fiado', pagina: '/recursos/', pais: 'todos' }, HOY);
    assert.deepEqual(
      c.dimensionFilterGroups[0].filters.map((f: { dimension: string }) => f.dimension),
      ['query', 'page'],
    );
  });

  it('refuses a bad date, a reversed range and an unknown dimension', () => {
    assert.throws(() => cuerpoDeConsulta({ desde: '10/11/2026' }, HOY), { code: 'SEO_ARGUMENTO' });
    assert.throws(() => cuerpoDeConsulta({ desde: '2026-12-01', hasta: '2026-11-01' }, HOY), {
      code: 'SEO_ARGUMENTO',
    });
    assert.throws(() => cuerpoDeConsulta({ dimensiones: ['ciudad'] }, HOY), {
      code: 'SEO_ARGUMENTO',
    });
  });

  it('caps the rows at 1,000 and refuses a non-positive limit', () => {
    assert.equal(limiteDe({}), 100);
    assert.equal(limiteDe({ limite: 5000 }), 1000);
    assert.throws(() => limiteDe({ limite: 0 }), { code: 'SEO_ARGUMENTO' });
  });
});

describe('answers', () => {
  it('shows a page by its path and the CTR as a percentage', () => {
    const fila = {
      keys: ['fiado', 'https://xangarro.mx/recursos/fiado/'],
      clicks: 1,
      impressions: 40,
      ctr: 0.025,
      position: 8.25,
    };
    const tabla = tablaDeFilas([fila], ['query', 'page']);
    assert.match(tabla, /\| fiado \| \/recursos\/fiado\/ \| 1 \| 40 \| 2\.5 % \| 8\.3 \|/);
    assert.equal(tablaDeFilas([], ['query']), 'Sin filas para esos filtros y fechas.');
  });

  it('summarises an inspection with its verdict and last crawl', () => {
    const texto = resumenDeInspeccion('https://xangarro.mx/', {
      indexStatusResult: {
        verdict: 'PASS',
        coverageState: 'Enviada e indexada',
        lastCrawlTime: '2026-12-09T10:00:00Z',
      },
    });
    assert.match(texto, /Veredicto: PASS/);
    assert.match(texto, /Último rastreo: 2026-12-09T10:00:00Z/);
    assert.doesNotMatch(texto, /Canónica/);
  });

  it('lists sitemaps with their submitted URLs', () => {
    const tabla = tablaDeSitemaps([
      {
        path: 'https://xangarro.mx/sitemap.xml',
        isPending: false,
        errors: '0',
        warnings: '0',
        contents: [{ submitted: '22' }],
      },
    ]);
    assert.match(tabla, /sitemap\.xml \|.*\| procesado \| 22 \| 0 \| 0 \|/);
  });
});

describe('herramientas', () => {
  it('offers the four read-only tools, each with an object schema', () => {
    const lista = herramientas({});
    assert.deepEqual(
      lista.map((h) => h.name),
      ['informe', 'consultar', 'inspeccionar_url', 'sitemaps'],
    );
    for (const h of lista) assert.equal(h.inputSchema.type, 'object');
  });

  it('refuses an inspection of something that is not a URL before signing in', async () => {
    const inspeccionar = herramientas({}).find((h) => h.name === 'inspeccionar_url');
    await assert.rejects(() => inspeccionar!.ejecutar({ url: 'no es url' }), {
      code: 'SEO_ARGUMENTO',
    });
  });
});
