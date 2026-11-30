import { afterAll, beforeAll, describe, it, vi } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  clienteModelo,
  modeloId,
  modelConfigurado,
  ModelAnswerError,
  ModelDestinationError,
  pedirProsa,
  problemaDestino,
  type DestinationRule,
  type LlmEnv,
  type ModelAnswerCode,
  type TrabajoModelo,
  type Transporte,
} from '../src/server/asesor/model';

/**
 * P-30's boundary: the single module that knows a model exists. Unset env →
 * null (fixtures + the closed gate, everywhere from CI to production); set env
 * → a client pointed at the gateway. In production the gateway may only be
 * Microsoft Foundry, a job picks the deployment, and a response that is not an
 * answer is an error rather than an empty string.
 *
 * Nothing here reaches a network, and that is enforced rather than hoped for:
 * the global `fetch` throws for the whole file, so a client that lost the
 * `cable()` seam fails here instead of calling the owner's local proxy or the
 * real Foundry resource with a placeholder key.
 */
const FOUNDRY_HOST = 'xangarro-ai.services.ai.azure.com';
const FOUNDRY = `https://${FOUNDRY_HOST}/anthropic`;
const LOCAL = 'http://localhost:3456';
const PRODUCTION = { VERCEL_ENV: 'production' } as const;
const TRABAJOS = ['diagnostico', 'conclusion', 'catalogo'] as const satisfies TrabajoModelo[];

beforeAll(() => {
  vi.stubGlobal('fetch', (input: string | URL | Request) => {
    const destino = input instanceof Request ? input.url : String(input);
    throw new Error(`model-boundary.test must not reach the network (${destino})`);
  });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const env = (url: string, extra: LlmEnv = {}): LlmEnv => ({
  ASESOR_LLM_BASE_URL: url,
  ASESOR_LLM_API_KEY: 'k',
  ...extra,
});

type Json = Record<string, unknown>;
type Peticion = { readonly url: string; readonly headers: Headers; readonly body: Json };

/** A wire that never leaves the process: it records each request and answers `respuesta`. */
function cable(respuesta: Json) {
  const peticiones: Peticion[] = [];
  const transporte: Transporte = (input, init) => {
    peticiones.push({
      url: input instanceof Request ? input.url : String(input),
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body)) as Json,
    });
    return Promise.resolve(Response.json(respuesta));
  };
  return { peticiones, transporte };
}

const texto = (text: string): Json => ({ type: 'text', text });
const PENSAMIENTO: Json = { type: 'thinking', thinking: '', signature: 'sig' };

const mensaje = (content: readonly Json[], stop = 'end_turn', detalles: Json | null = null) => ({
  id: 'msg_test',
  type: 'message',
  role: 'assistant',
  model: 'claude-haiku-5-5',
  content,
  stop_reason: stop,
  stop_sequence: null,
  stop_details: detalles,
  usage: { input_tokens: 1, output_tokens: 1 },
});

/** One round-trip over the fake wire, as a caller would make it. */
async function pedir(
  respuesta: Json,
  entorno: LlmEnv = env(LOCAL),
  trabajo: TrabajoModelo = 'conclusion',
) {
  const { peticiones, transporte } = cable(respuesta);
  const cliente = clienteModelo(entorno, transporte);
  assert.ok(cliente !== null);
  const peticion = { trabajo, system: 'Eres Don Cuentas.', user: 'Ventas del mes: $1,200.00' };
  const prosa = await pedirProsa(cliente, peticion, entorno);
  return { prosa, peticiones };
}

const esDestino = (rule: DestinationRule) => (e: unknown) =>
  e instanceof ModelDestinationError && e.code === 'MODEL_DESTINATION' && e.rule === rule;

const esRespuesta = (code: ModelAnswerCode) => (e: unknown) =>
  e instanceof ModelAnswerError && e.code === code;

describe('model boundary (P-30) — the credential gate', () => {
  it('unset env answers null and the gate stays closed', () => {
    const vacio: LlmEnv = {};
    assert.equal(clienteModelo(vacio), null);
    assert.equal(modelConfigurado(vacio), false);
  });

  it('an empty string is as good as unset (a fresh clone)', () => {
    assert.equal(modelConfigurado({ ASESOR_LLM_BASE_URL: '', ASESOR_LLM_API_KEY: '' }), false);
  });

  it('half a credential is no credential', () => {
    assert.equal(modelConfigurado({ ASESOR_LLM_BASE_URL: 'http://x' }), false);
    assert.equal(modelConfigurado({ ASESOR_LLM_API_KEY: 'k' }), false);
  });

  it('both vars construct a live client', () => {
    assert.ok(clienteModelo(env(LOCAL)) !== null);
    assert.equal(modelConfigurado(env(LOCAL)), true);
  });

  it('production with nothing set is still just unconfigured', () => {
    assert.equal(clienteModelo(PRODUCTION), null);
    assert.equal(modelConfigurado(PRODUCTION), false);
  });
});

describe('model boundary — where production may send tenant figures', () => {
  it('accepts the Foundry resource over https', () => {
    assert.equal(problemaDestino(FOUNDRY, PRODUCTION), null);
    assert.ok(clienteModelo(env(FOUNDRY, PRODUCTION)) !== null);
    assert.equal(modelConfigurado(env(FOUNDRY, PRODUCTION)), true);
  });

  const RECHAZADOS: readonly (readonly [string, string, DestinationRule])[] = [
    ['localhost, the local proxy', LOCAL, 'PRIVATE_HOST'],
    ['localhost over https', 'https://localhost:3456', 'PRIVATE_HOST'],
    ['a name under .localhost', 'https://proxy.localhost', 'PRIVATE_HOST'],
    ['a loopback address', 'https://127.0.0.1:3456', 'PRIVATE_HOST'],
    ['a loopback address written as one number', 'https://2130706433', 'PRIVATE_HOST'],
    ['a private 10/8 address', 'https://10.0.0.5', 'PRIVATE_HOST'],
    ['a private 172.16/12 address', 'https://172.20.1.1', 'PRIVATE_HOST'],
    ['a private 192.168/16 address', 'https://192.168.1.20:3456', 'PRIVATE_HOST'],
    ['a link-local address', 'https://169.254.169.254', 'PRIVATE_HOST'],
    ['the IPv6 loopback', 'https://[::1]:3456', 'PRIVATE_HOST'],
    ['an IPv6 unique-local address', 'https://[fd12:3456::1]', 'PRIVATE_HOST'],
    ['plain http, even to Foundry', FOUNDRY.replace('https:', 'http:'), 'NOT_HTTPS'],
    ['an arbitrary public host', 'https://api.example.com/v1', 'NOT_FOUNDRY_HOST'],
    [
      'a host that only starts like Foundry',
      `https://${FOUNDRY_HOST}.example.com`,
      'NOT_FOUNDRY_HOST',
    ],
    [
      'Foundry in the path, not the host',
      `https://example.com/${FOUNDRY_HOST}`,
      'NOT_FOUNDRY_HOST',
    ],
    [
      'Foundry as the userinfo, not the host',
      `https://${FOUNDRY_HOST}@example.com`,
      'NOT_FOUNDRY_HOST',
    ],
    ['the Foundry suffix with no resource', 'https://services.ai.azure.com', 'NOT_FOUNDRY_HOST'],
    ['something that is not a URL', 'xangarro-ai', 'INVALID_URL'],
  ];

  it.each(RECHAZADOS)('refuses %s', (_caso, url, rule) => {
    assert.equal(problemaDestino(url, PRODUCTION), rule);
    assert.throws(() => clienteModelo(env(url, PRODUCTION)), esDestino(rule));
  });

  it('is loud at the gate: a refused destination is not «unconfigured»', () => {
    assert.throws(() => modelConfigurado(env(LOCAL, PRODUCTION)), esDestino('PRIVATE_HOST'));
  });

  it('names the variable and the rule, never the value', () => {
    const url = 'https://10.0.0.5/proxy-personal';
    assert.throws(
      () => clienteModelo(env(url, PRODUCTION)),
      (e: unknown) =>
        e instanceof ModelDestinationError &&
        e.message.includes('ASESOR_LLM_BASE_URL') &&
        !e.message.includes('proxy-personal') &&
        !e.message.includes('10.0.0.5'),
    );
  });

  it.each([undefined, 'development', 'preview'])(
    'leaves the local proxy alone outside production (VERCEL_ENV=%s)',
    (vercelEnv) => {
      const fuera = env(LOCAL, vercelEnv === undefined ? {} : { VERCEL_ENV: vercelEnv });
      assert.equal(problemaDestino(LOCAL, fuera), null);
      assert.ok(clienteModelo(fuera) !== null);
      assert.equal(modelConfigurado(fuera), true);
    },
  );
});

describe('model boundary — a job picks the deployment', () => {
  it('maps each job to a planned Foundry deployment', () => {
    assert.equal(modeloId('diagnostico', {}), 'claude-sonnet-5-5');
    assert.equal(modeloId('conclusion', {}), 'claude-haiku-5-5');
    assert.equal(modeloId('catalogo', {}), 'claude-haiku-5-5');
  });

  it('ASESOR_LLM_MODEL overrides every job (the local proxy)', () => {
    const local: LlmEnv = { ASESOR_LLM_MODEL: 'claude-opus-4-6' };
    for (const trabajo of TRABAJOS) assert.equal(modeloId(trabajo, local), 'claude-opus-4-6');
  });

  it('every job runs on a deployment the provisioning script makes by default', () => {
    const script = new URL('../scripts/asesor-foundry-provision.sh', import.meta.url);
    const linea = /^MODELOS="\$\{MODELOS:-([^}]+)\}"$/m.exec(readFileSync(script, 'utf8'));
    const desplegados = linea?.[1]?.split(' ') ?? [];
    assert.ok(desplegados.length > 0, 'the script no longer declares its default MODELOS');
    for (const trabajo of TRABAJOS) {
      const modelo = modeloId(trabajo, {});
      assert.ok(
        desplegados.includes(modelo),
        `${trabajo} asks for ${modelo}, which is not deployed`,
      );
    }
  });

  it('an empty override is no override (the .env.example line left blank)', () => {
    assert.equal(modeloId('diagnostico', { ASESOR_LLM_MODEL: '' }), 'claude-sonnet-5-5');
  });
});

describe('model boundary — pedirProsa', () => {
  it('skips a leading thinking block and returns the text', async () => {
    const { prosa } = await pedir(mensaje([PENSAMIENTO, texto('Tus ventas subieron.')]));
    assert.equal(prosa, 'Tus ventas subieron.');
  });

  it('joins every text block, in order', async () => {
    const bloques = [texto('Tus ventas subieron. '), PENSAMIENTO, texto('Tu margen bajó.')];
    const { prosa } = await pedir(mensaje(bloques));
    assert.equal(prosa, 'Tus ventas subieron. Tu margen bajó.');
  });

  it('a refusal throws, carrying its category', async () => {
    const detalles = { type: 'refusal', category: 'cyber', explanation: null };
    await assert.rejects(
      pedir(mensaje([], 'refusal', detalles)),
      (e: unknown) =>
        esRespuesta('MODEL_REFUSAL')(e) && (e as ModelAnswerError).category === 'cyber',
    );
  });

  it('a refusal throws even when some text came with it', async () => {
    const respuesta = mensaje([texto('No puedo ayudar con eso.')], 'refusal');
    await assert.rejects(pedir(respuesta), esRespuesta('MODEL_REFUSAL'));
  });

  it('max_tokens with no text throws (the budget went to thinking)', async () => {
    await assert.rejects(
      pedir(mensaje([PENSAMIENTO], 'max_tokens')),
      esRespuesta('MODEL_TRUNCATED'),
    );
  });

  it('max_tokens with half a sentence throws too', async () => {
    const respuesta = mensaje([texto('Tus ventas subieron y tu')], 'max_tokens');
    await assert.rejects(pedir(respuesta), esRespuesta('MODEL_TRUNCATED'));
  });

  it('a finished turn with no text throws', async () => {
    await assert.rejects(pedir(mensaje([PENSAMIENTO])), esRespuesta('MODEL_EMPTY'));
    await assert.rejects(pedir(mensaje([texto('  \n')])), esRespuesta('MODEL_EMPTY'));
  });

  it('asks for the job’s deployment, at the gateway, with the key in x-api-key', async () => {
    const { peticiones } = await pedir(mensaje([texto('Listo.')]), env(FOUNDRY), 'diagnostico');
    assert.equal(peticiones.length, 1);
    const [peticion] = peticiones;
    assert.ok(peticion !== undefined);
    assert.equal(peticion.url, `${FOUNDRY}/v1/messages`);
    assert.equal(peticion.headers.get('x-api-key'), 'k');
    assert.equal(peticion.body.model, 'claude-sonnet-5-5');
    assert.equal(peticion.body.system, 'Eres Don Cuentas.');
    assert.deepEqual(peticion.body.messages, [
      { role: 'user', content: 'Ventas del mes: $1,200.00' },
    ]);
  });

  it('sends none of the parameters the current models reject', async () => {
    const { peticiones } = await pedir(mensaje([texto('Listo.')]));
    const enviados = Object.keys(peticiones[0]?.body ?? {}).sort();
    assert.deepEqual(enviados, ['max_tokens', 'messages', 'model', 'system']);
  });

  it('the override reaches the wire', async () => {
    const local = env(LOCAL, { ASESOR_LLM_MODEL: 'claude-opus-4-6' });
    const { peticiones } = await pedir(mensaje([texto('Listo.')]), local, 'catalogo');
    assert.equal(peticiones[0]?.body.model, 'claude-opus-4-6');
  });
});
