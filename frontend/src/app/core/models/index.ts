export interface TimelineEvent { id: string; year: number; title: string; summary: string; category: 'science' | 'society' | 'planet' | 'culture'; }
export interface Exhibition { id: string; title: string; zone: string; summary: string; durationMin: number; tags: string[]; accessible: boolean; }
export interface Product { id: string; name: string; category: string; price: number; summary: string; description: string; specs: Record<string, string>; tags: string[]; }
export interface ChatMessage { role: 'user' | 'copilot'; text: string; }
export interface ChatResponse { reply: string; suggestions?: string[]; }
export type Trait = 'analyst' | 'explorer' | 'guardian' | 'creator';
export interface DetectiveOption { id: string; label: string; trait: Trait; }
export interface DetectiveQuestion { id: string; text: string; options: DetectiveOption[]; }
export interface DetectiveAnswer { questionId: string; optionId: string; }
export interface DetectiveResult { trait: Trait; title: string; description: string; suggestedExhibitionId: string; }
export interface StampDef { id: string; label: string; hint: string; }
