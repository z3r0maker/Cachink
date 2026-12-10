/**
 * A tools-only MCP server over JSON-RPC 2.0 (L-14), without the SDK: one
 * message in, one answer out (null for a notification). The stdio loop
 * lives in scripts/seo-mcp.mjs.
 *
 * A tool is `{ name, description, inputSchema, ejecutar(args) → text }`. A
 * failure the tool explains (ErrorSeo) comes back as a tool result with
 * `isError`, so the model reads it; anything else is a JSON-RPC error.
 */
import { ErrorSeo } from './gsc.js';

const VERSION_POR_DEFECTO = '2025-06-18';

const exito = (id, result) => ({ jsonrpc: '2.0', id, result });
const fallo = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
const texto = (text, isError = false) => ({ content: [{ type: 'text', text }], isError });

async function llamar(herramientas, id, params = {}) {
  const h = herramientas.find((t) => t.name === params.name);
  if (!h) return fallo(id, -32602, `Herramienta desconocida: ${params.name}`);
  try {
    return exito(id, texto(await h.ejecutar(params.arguments ?? {})));
  } catch (e) {
    if (e instanceof ErrorSeo) return exito(id, texto(e.message, true));
    return fallo(id, -32603, e instanceof Error ? e.message : String(e));
  }
}

/** The handler for one parsed JSON-RPC message. */
export function crearServidor({ nombre, version, herramientas }) {
  const lista = herramientas.map(({ name, description, inputSchema }) => ({
    name,
    description,
    inputSchema,
  }));
  return async function responder(mensaje) {
    const { id, method, params } = mensaje ?? {};
    if (id === undefined || id === null) return null;
    if (method === 'initialize') {
      return exito(id, {
        protocolVersion: params?.protocolVersion ?? VERSION_POR_DEFECTO,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: nombre, version },
      });
    }
    if (method === 'ping') return exito(id, {});
    if (method === 'tools/list') return exito(id, { tools: lista });
    if (method === 'tools/call') return llamar(herramientas, id, params);
    return fallo(id, -32601, `Método no soportado: ${method}`);
  };
}

/** One line of stdin to one line of stdout, or null when nothing is owed. */
export async function procesarLinea(responder, linea) {
  if (!linea.trim()) return null;
  let mensaje;
  try {
    mensaje = JSON.parse(linea);
  } catch {
    return JSON.stringify(fallo(null, -32700, 'JSON inválido'));
  }
  const respuesta = await responder(mensaje);
  return respuesta ? JSON.stringify(respuesta) : null;
}
