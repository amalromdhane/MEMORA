import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { DetectiveAnswer, DetectiveQuestion, DetectiveResult } from '../models';
import { DETECTIVE_QUESTIONS, mockDetectiveResult } from '../mock/mock-data';

/** GET /detective/questions, POST /detective/result { answers } */
@Injectable({ providedIn: 'root' })
export class DetectiveService {
  private readonly api = inject(ApiService);
  questions(): Observable<DetectiveQuestion[]> { return this.api.get('/detective/questions', () => DETECTIVE_QUESTIONS); }
  submit(answers: DetectiveAnswer[]): Observable<DetectiveResult> {
    return this.api.post<{ answers: DetectiveAnswer[] }, DetectiveResult>('/detective/result', { answers }, () => mockDetectiveResult(answers));
  }
}
