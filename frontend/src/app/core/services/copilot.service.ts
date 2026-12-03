import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ChatMessage, ChatResponse } from '../models';
import { mockCopilotReply } from '../mock/mock-data';

/** POST /copilot/chat { message, history } -> { reply, suggestions? }. Extension point for streaming or real AI. */
@Injectable({ providedIn: 'root' })
export class CopilotService {
  private readonly api = inject(ApiService);
  ask(message: string, history: ChatMessage[]): Observable<ChatResponse> {
    return this.api.post<{ message: string; history: ChatMessage[] }, ChatResponse>('/copilot/chat', { message, history }, () => mockCopilotReply(message));
  }
}
