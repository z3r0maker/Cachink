import 'server-only';

import Anthropic from '@anthropic-ai/sdk';

/**
 * The Asesor's model boundary (P-30, ADR-056) — the **single module** that
 * knows a model exists. Everything else in the Asesor computes figures with
 * `@xangarro/domain` and hands them here as data; the model never derives a
 * number, and a figure is never computed twice by two paths.
 *
 * Gated by two env vars, so the three deployments stay honest:
 *
 * - **Unset** (CI, a fresh clone, production before the credential): the
 *   module answers `null` and the callers stay on their recorded fixtures —
 *   P-30's "local development runs on recorded fixtures" and the ADR-059
 *   production «Próximamente» gate, unchanged.
 * - **Set**: `ASESOR_LLM_BASE_URL` + `ASESOR_LLM_API_KEY` point the Anthropic
 *   SDK at whichever gateway owns the credential. On localhost that is the
 *   cliproxyapi proxy (`http://localhost:3456`). In Vercel it is Microsoft
 *   Foundry, `https://<resource>.services.ai.azure.com/anthropic`, whose key
 *   travels in the `x-api-key` header the stock client already sends — so the
 *   Foundry credential lands in the same two vars, with no client swap.
 *
 * **Production only talks to Foundry** (production-readiness §6). Under
 * `VERCEL_ENV=production` any other base URL — a personal proxy, localhost, a
 * private address, plain http — throws `ModelDestinationError` rather than
 * answering `null`: a misconfiguration that passed for «unconfigured» would put
 * the fixtures on screen and hide itself. It is the production signal
 * `device/secret-policy.ts` uses; previews, CI and local runs are left alone.
 *
 * **Callers name a job, never a model.** On Foundry the `model` parameter is
 * the deployment name. `scripts/asesor-foundry-provision.sh` makes the two this
 * map uses, `claude-haiku-5-5` and `claude-sonnet-5-5` (a test holds the two
 * files together); ADR-056's `claude-opus-5` is not one of them.
 * `ASESOR_LLM_MODEL` overrides every job, because the local proxy serves
 * whichever line it serves.
 *
 * That line thinks by default, so a response may open with a `thinking` block,
 * and between them its models reject `temperature`, `top_p`, `top_k`,
 * `budget_tokens` and `thinking: {type: "disabled"}`: a request sends none.
 */

/** The deployment each job asks for — the only place a model is named. */
const MODELO_POR_TRABAJO = {
  diagnostico: 'claude-sonnet-5-5',
  conclusion: 'claude-haiku-5-5',
  catalogo: 'claude-haiku-5-5',
} as const;

/** What the Asesor asks a model to do; the deployment behind it is this module's business. */
export type TrabajoModelo = keyof typeof MODELO_POR_TRABAJO;

/** The env the boundary reads — a seam tests can pin, ProcessEnv-compatible. */
export type LlmEnv = {
  readonly [
    K in 'ASESOR_LLM_BASE_URL' | 'ASESOR_LLM_API_KEY' | 'ASESOR_LLM_MODEL' | 'VERCEL_ENV'
  ]?: string;
};

/** The client's `fetch` — the seam that lets a test answer from memory. */
export type Transporte = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export type DestinationRule = 'INVALID_URL' | 'PRIVATE_HOST' | 'NOT_HTTPS' | 'NOT_FOUNDRY_HOST';

const RULES: Readonly<Record<DestinationRule, string>> = {
  INVALID_URL: 'must be a URL',
  PRIVATE_HOST: 'must not point at localhost or a private address',
  NOT_HTTPS: 'must use https',
  NOT_FOUNDRY_HOST: 'must be a Microsoft Foundry resource (<resource>.services.ai.azure.com)',
};

/** Names the variable and the rule. Never the value: a URL can carry a credential. */
export class ModelDestinationError extends Error {
  readonly code = 'MODEL_DESTINATION' as const;

  constructor(readonly rule: DestinationRule) {
    super(`ASESOR_LLM_BASE_URL ${RULES[rule]} when VERCEL_ENV=production.`);
    this.name = 'ModelDestinationError';
  }
}

const FOUNDRY_HOST = /^[a-z0-9][a-z0-9-]*\.services\.ai\.azure\.com$/;

/** «This network», RFC 1918, loopback and link-local: [first octet, second-octet range]. */
const IPV4_PRIVADAS = [
  [0, 0, 255],
  [10, 0, 255],
  [127, 0, 255],
  [169, 254, 254],
  [172, 16, 31],
  [192, 168, 168],
] as const;

/** `::`, `::1`, unique-local `fc00::/7` and link-local `fe80::/10`, as `URL` writes them. */
const IPV6_PRIVADA = /^\[(?:::1?\]|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/;

/** `URL` has already folded every IPv4 spelling (`2130706433`, `0x7f.1`) into dotted quads. */
function ipv4Privada(host: string): boolean {
  const octetos = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
  if (octetos === null) return false;
  const [a, b] = [Number(octetos[1]), Number(octetos[2])];
  return IPV4_PRIVADAS.some(([primero, desde, hasta]) => a === primero && b >= desde && b <= hasta);
}

const hostPrivado = (host: string): boolean =>
  host === 'localhost' ||
  host.endsWith('.localhost') ||
  ipv4Privada(host) ||
  IPV6_PRIVADA.test(host);

/**
 * The rule `url` breaks as the model's base URL here, or null. Always null
 * outside production. The allow-list is what protects — https to a Foundry
 * host and nothing else; the private-host rule only names the commonest
 * mistake precisely.
 */
export function problemaDestino(
  url: string,
  env: LlmEnv = process.env as LlmEnv,
): DestinationRule | null {
  if (env.VERCEL_ENV !== 'production') return null;
  if (!URL.canParse(url)) return 'INVALID_URL';
  const { protocol, hostname } = new URL(url);
  if (hostPrivado(hostname)) return 'PRIVATE_HOST';
  if (protocol !== 'https:') return 'NOT_HTTPS';
  return FOUNDRY_HOST.test(hostname) ? null : 'NOT_FOUNDRY_HOST';
}

/**
 * The one client, or `null` when the credential is absent. Constructing the
 * client sends nothing — the credential is only used at call time. Throws
 * `ModelDestinationError` when production is pointed anywhere but Foundry.
 */
export function clienteModelo(
  env: LlmEnv = process.env as LlmEnv,
  transporte?: Transporte,
): Anthropic | null {
  const url = env.ASESOR_LLM_BASE_URL;
  const key = env.ASESOR_LLM_API_KEY;
  if (url === undefined || url === '' || key === undefined || key === '') return null;
  const regla = problemaDestino(url, env);
  if (regla !== null) throw new ModelDestinationError(regla);
  return new Anthropic({ baseURL: url, apiKey: key, fetch: transporte });
}

/** The deployment a job runs on, or `ASESOR_LLM_MODEL` when the gateway needs another name. */
export function modeloId(trabajo: TrabajoModelo, env: LlmEnv = process.env as LlmEnv): string {
  const forzado = env.ASESOR_LLM_MODEL;
  return forzado === undefined || forzado === '' ? MODELO_POR_TRABAJO[trabajo] : forzado;
}

/**
 * Whether the live path is configured — the gates' one question. It throws
 * with `clienteModelo`: a refused destination is a misconfiguration to report,
 * not a closed gate.
 */
export function modelConfigurado(env: LlmEnv = process.env as LlmEnv): boolean {
  return clienteModelo(env) !== null;
}

export type ModelAnswerCode = 'MODEL_REFUSAL' | 'MODEL_TRUNCATED' | 'MODEL_EMPTY';

const ANSWERS: Readonly<Record<ModelAnswerCode, string>> = {
  MODEL_REFUSAL: 'The model declined to answer.',
  MODEL_TRUNCATED: 'The model reached max_tokens before it finished.',
  MODEL_EMPTY: 'The model finished without writing any text.',
};

/** A response that is not an answer. `category` is the refusal's, when there is one. */
export class ModelAnswerError extends Error {
  constructor(
    readonly code: ModelAnswerCode,
    readonly category: string | null = null,
  ) {
    super(ANSWERS[code]);
    this.name = 'ModelAnswerError';
  }
}

/**
 * Every `text` block, joined: thinking comes first and tool or citation
 * boundaries split the prose, so `content[0]` is not the answer. A refusal, a
 * truncated turn and an empty one are errors — half a sentence about a
 * business's money must never reach a screen as if it were the whole of it.
 */
function prosaDe(respuesta: Anthropic.Message): string {
  if (respuesta.stop_reason === 'refusal') {
    throw new ModelAnswerError('MODEL_REFUSAL', respuesta.stop_details?.category ?? null);
  }
  if (respuesta.stop_reason === 'max_tokens') throw new ModelAnswerError('MODEL_TRUNCATED');
  const prosa = respuesta.content
    .flatMap((bloque) => (bloque.type === 'text' ? [bloque.text] : []))
    .join('');
  if (prosa.trim() === '') throw new ModelAnswerError('MODEL_EMPTY');
  return prosa;
}

/** `maxTokens` is the whole turn's ceiling: thinking spends from it before the prose does. */
export type PeticionProsa = {
  readonly trabajo: TrabajoModelo;
  readonly system: string;
  readonly user: string;
  readonly maxTokens?: number;
};

/**
 * One message round-trip, typed for the Asesor's single shape: figures in,
 * prose out. Every prompt-injection constraint (tenant strings are data) is
 * the caller's; this boundary refuses an absent credential, a destination
 * production may not use and a response that is not an answer, so the fixtures
 * path and the live path share one contract.
 */
export async function pedirProsa(
  cliente: Anthropic,
  peticion: PeticionProsa,
  env: LlmEnv = process.env as LlmEnv,
): Promise<string> {
  const respuesta = await cliente.messages.create({
    model: modeloId(peticion.trabajo, env),
    max_tokens: peticion.maxTokens ?? 1024,
    system: peticion.system,
    messages: [{ role: 'user', content: peticion.user }],
  });
  return prosaDe(respuesta);
}
