import { GeminiConfig, Message, StreamChunk } from '../types';

const DEFAULT_CONFIG: GeminiConfig = {
  apiKey: '',
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
  model: 'gemini-2.0-flash',
  temperature: 0.7,
  maxTokens: 2048,
};

let currentConfig: GeminiConfig = { ...DEFAULT_CONFIG };

export function setConfig(config: Partial<GeminiConfig>) {
  currentConfig = { ...currentConfig, ...config };
}

export function getConfig(): GeminiConfig {
  return { ...currentConfig };
}

export async function* streamChat(messages: Message[]): AsyncGenerator<string, void, unknown> {
  const config = getConfig();

  if (!config.apiKey) {
    throw new Error('请先设置 Gemini API Key');
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const details = error.error?.message || JSON.stringify(error);
    throw new Error(`[${response.status}] ${details}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('无法读取响应流');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (trimmed.startsWith('data: ')) {
          try {
            const chunk: StreamChunk = JSON.parse(trimmed.slice(6));
            const content = chunk.choices[0]?.delta?.content;
            if (content) yield content;
          } catch {
            // 忽略解析失败的行
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function sendMessage(messages: Message[]): Promise<string> {
  const config = getConfig();

  if (!config.apiKey) {
    throw new Error('请先设置 Gemini API Key');
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      stream: false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}
