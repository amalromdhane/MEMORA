import { api } from './api';
import { DETECTIVE_QUESTIONS, EXHIBITIONS, PRODUCTS, TIMELINE, mockCopilotReply, mockDetectiveResult } from './mock';
import type { ChatMessage, ChatResponse, DetectiveAnswer, DetectiveQuestion, DetectiveResult, Exhibition, Product, TimelineEvent } from './models';

/** Read-only museum content. GET /timeline, /exhibitions, /products, /products/:id */
export const content = {
  timeline: () => api.get<TimelineEvent[]>('/timeline', () => TIMELINE),
  exhibitions: () => api.get<Exhibition[]>('/exhibitions', () => EXHIBITIONS),
  products: () => api.get<Product[]>('/products', () => PRODUCTS),
  product: (id: string) => api.get<Product | null>(`/products/${encodeURIComponent(id)}`, () => PRODUCTS.find(p => p.id === id) ?? null)
};

/** POST /copilot/chat { message, history } -> { reply, suggestions? }. Extension point for streaming or a real AI. */
export const copilot = {
  ask: (message: string, history: ChatMessage[]) =>
    api.post<ChatResponse>('/copilot/chat', { message, history }, () => mockCopilotReply(message))
};

/** GET /detective/questions, POST /detective/result { answers } */
export const detective = {
  questions: () => api.get<DetectiveQuestion[]>('/detective/questions', () => DETECTIVE_QUESTIONS),
  submit: (answers: DetectiveAnswer[]) =>
    api.post<DetectiveResult>('/detective/result', { answers }, () => mockDetectiveResult(answers))
};
