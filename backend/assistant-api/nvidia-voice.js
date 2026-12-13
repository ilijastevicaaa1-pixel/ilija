import OpenAI from 'openai';
import { createOpenAIService } from './openai-service.js';

export const NVIDIA_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';
export const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1';
export const voiceUsesNvidia = (body, provider) =>
  provider === 'nvidia' && body?.mode === 'groq' &&
  typeof body.message === 'string' && /^Hlasov[y\u00fd] rozhovor:/u.test(body.message.normalize('NFC'));

export function createNvidiaVoiceService({
  environmentKey = () => process.env.NVIDIA_API_KEY,
  sdk = options => new OpenAI(options)
} = {}) {
  const service = createOpenAIService({
    provider: 'NVIDIA', model: NVIDIA_MODEL, wire: 'chat',
    store: { get: async () => null }, preferEnvironmentKey: true,
    environmentKey: async () => {
      const key = String(await environmentKey() || '').trim();
      return /^nvapi-[A-Za-z0-9_-]{16,500}$/.test(key) ? key : null;
    },
    clientFactory(key) {
      const client = sdk({ apiKey: key, baseURL: NVIDIA_ENDPOINT, timeout: 20000, maxRetries: 0, logLevel: 'off' });
      return { chat: { completions: { create: ({ model, messages, max_completion_tokens }) =>
        client.chat.completions.create({ model, messages, max_tokens: Math.min(max_completion_tokens, 500), stream: false, chat_template_kwargs: { enable_thinking: false } })
      }}};
    }
  });
  return { chat: (user, { message }) => service.chat(user, { message, history: [] }) };
}
