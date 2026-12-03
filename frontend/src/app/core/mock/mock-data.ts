import { ChatResponse, DetectiveAnswer, DetectiveQuestion, DetectiveResult, Exhibition, Product, StampDef, TimelineEvent, Trait } from '../models';

export const TIMELINE: TimelineEvent[] = [
  { id: 't1', year: 2026, title: 'Everyday assistants arrive', summary: 'Conversational helpers become a normal part of work and study.', category: 'science' },
  { id: 't2', year: 2029, title: 'Cities start measuring air in real time', summary: 'Open sensor networks give every neighbourhood a live air-quality map.', category: 'planet' },
  { id: 't3', year: 2032, title: 'The four-day week spreads', summary: 'Several countries adopt shorter weeks after large public trials.', category: 'society' },
  { id: 't4', year: 2035, title: 'Grid-scale storage goes mainstream', summary: 'Cheap batteries let towns run on solar through the night.', category: 'planet' },
  { id: 't5', year: 2038, title: 'Personal health twins', summary: 'Patients review simulated health models with their doctors.', category: 'science' },
  { id: 't6', year: 2041, title: 'Shared memory archives', summary: 'Communities digitise oral histories as open public collections.', category: 'culture' },
  { id: 't7', year: 2044, title: 'Low-orbit research stations', summary: 'Small crews run materials experiments above the atmosphere.', category: 'science' },
  { id: 't8', year: 2046, title: 'Humanity 2046', summary: 'The museum opens its doors to look back on the last twenty years.', category: 'culture' }
];

export const EXHIBITIONS: Exhibition[] = [
  { id: 'e1', title: 'The Living City', zone: 'Level 1', summary: 'Walk through a model city that senses and adapts to its people.', durationMin: 30, tags: ['planet', 'society'], accessible: true },
  { id: 'e2', title: 'Machines That Listen', zone: 'Level 1', summary: 'Meet the assistants, translators and companions of the 2040s.', durationMin: 25, tags: ['science'], accessible: true },
  { id: 'e3', title: 'Garden of Futures', zone: 'Level 2', summary: 'A greenhouse of food, fibre and energy experiments.', durationMin: 20, tags: ['planet'], accessible: true },
  { id: 'e4', title: 'Memory Hall', zone: 'Level 2', summary: 'Stories donated by visitors, told in sound and light.', durationMin: 35, tags: ['culture'], accessible: false },
  { id: 'e5', title: 'Orbit Lab', zone: 'Level 3', summary: 'Handle replicas of tools used on low-orbit stations.', durationMin: 25, tags: ['science'], accessible: true }
];

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Aura Lamp', category: 'Home', price: 89, summary: 'A lamp that follows daylight.', description: 'Adjusts colour temperature through the day to match natural light and supports calmer evenings.', specs: { Power: '9 W', Connectivity: 'Wi-Fi, Bluetooth', Warranty: '2 years' }, tags: ['light', 'sleep'] },
  { id: 'p2', name: 'Pulse Band', category: 'Wearable', price: 129, summary: 'Quiet daily health tracking.', description: 'Tracks movement, heart rate and rest, and keeps your data on the band unless you share it.', specs: { Battery: '10 days', Water: '50 m', Sensors: 'Heart, motion, temperature' }, tags: ['health'] },
  { id: 'p3', name: 'Terra Pot', category: 'Home', price: 59, summary: 'A planter that tells you what it needs.', description: 'Measures soil moisture and light, then sends a short note when the plant needs attention.', specs: { Power: 'Solar', Capacity: '3 L', Connectivity: 'Bluetooth' }, tags: ['plants', 'eco'] },
  { id: 'p4', name: 'Echo Translator', category: 'Travel', price: 149, summary: 'Pocket translation for 40 languages.', description: 'Translates spoken conversation on the device, so it also works without a signal.', specs: { Languages: '40', Battery: '12 hours', Weight: '58 g' }, tags: ['language', 'travel'] },
  { id: 'p5', name: 'Nimbus Filter', category: 'Home', price: 199, summary: 'Air purifier with a live display.', description: 'Shows indoor air quality in plain language and adjusts its fan speed automatically.', specs: { Coverage: '35 m²', Noise: '24 dB', Filter: 'HEPA 13' }, tags: ['air', 'eco'] },
  { id: 'p6', name: 'Orbit Notebook', category: 'Work', price: 39, summary: 'Paper notes that sync to screen.', description: 'Write on reusable pages, scan them with your phone and keep searchable copies.', specs: { Pages: '40 reusable', Sync: 'Phone app', Ink: 'Water-based' }, tags: ['writing'] }
];

export const STAMPS: StampDef[] = [
  { id: 'timeline', label: 'Time traveller', hint: 'Open the timeline.' },
  { id: 'exhibitions', label: 'Gallery walker', hint: 'Browse the exhibitions.' },
  { id: 'copilot', label: 'Curious mind', hint: 'Ask the copilot a question.' },
  { id: 'detective', label: 'Case closed', hint: 'Finish the detective questionnaire.' },
  { id: 'game', label: 'Brick master', hint: 'Clear every brick in the game.' },
  { id: 'products', label: 'Future shopper', hint: 'Open a product page.' }
];

export const DETECTIVE_QUESTIONS: DetectiveQuestion[] = [
  { id: 'q1', text: 'You find an unlabelled device on a table. What do you do first?', options: [
    { id: 'a', label: 'Look for patterns in how it is built', trait: 'analyst' },
    { id: 'b', label: 'Press every button to see what happens', trait: 'explorer' },
    { id: 'c', label: 'Hand it to staff in case it belongs to someone', trait: 'guardian' },
    { id: 'd', label: 'Imagine what it could become', trait: 'creator' }] },
  { id: 'q2', text: 'Which gallery would you enter first?', options: [
    { id: 'a', label: 'One with data and models', trait: 'analyst' },
    { id: 'b', label: 'The one with the longest queue', trait: 'explorer' },
    { id: 'c', label: 'A quiet room about community', trait: 'guardian' },
    { id: 'd', label: 'A room full of sound and light', trait: 'creator' }] },
  { id: 'q3', text: 'A guide gives you a riddle. How do you solve it?', options: [
    { id: 'a', label: 'Break it into parts', trait: 'analyst' },
    { id: 'b', label: 'Wander and wait for a clue', trait: 'explorer' },
    { id: 'c', label: 'Ask the group to decide together', trait: 'guardian' },
    { id: 'd', label: 'Sketch it out', trait: 'creator' }] },
  { id: 'q4', text: 'What would you most like to keep from 2046?', options: [
    { id: 'a', label: 'A tool that explains complex things', trait: 'analyst' },
    { id: 'b', label: 'A ticket to somewhere new', trait: 'explorer' },
    { id: 'c', label: 'A safer, calmer neighbourhood', trait: 'guardian' },
    { id: 'd', label: 'A workshop for making things', trait: 'creator' }] },
  { id: 'q5', text: 'How do you want to leave the museum?', options: [
    { id: 'a', label: 'With a clear answer', trait: 'analyst' },
    { id: 'b', label: 'With a new question', trait: 'explorer' },
    { id: 'c', label: 'With a plan to help others', trait: 'guardian' },
    { id: 'd', label: 'With an idea to build', trait: 'creator' }] }
];

const RESULTS: Record<Trait, DetectiveResult> = {
  analyst: { trait: 'analyst', title: 'The Analyst', description: 'You look for structure and evidence. Start with systems and data.', suggestedExhibitionId: 'e2' },
  explorer: { trait: 'explorer', title: 'The Explorer', description: 'You follow curiosity wherever it goes. Head to the farthest gallery.', suggestedExhibitionId: 'e5' },
  guardian: { trait: 'guardian', title: 'The Guardian', description: 'You care about people and places. Spend time with the community stories.', suggestedExhibitionId: 'e4' },
  creator: { trait: 'creator', title: 'The Creator', description: 'You turn ideas into things. Explore the experiments in the garden.', suggestedExhibitionId: 'e3' }
};

/** Local scoring used when the backend is unavailable. */
export function mockDetectiveResult(answers: DetectiveAnswer[]): DetectiveResult {
  const tally: Record<Trait, number> = { analyst: 0, explorer: 0, guardian: 0, creator: 0 };
  for (const a of answers) {
    const trait = DETECTIVE_QUESTIONS.find(q => q.id === a.questionId)?.options.find(o => o.id === a.optionId)?.trait;
    if (trait) tally[trait]++;
  }
  const top = (Object.keys(tally) as Trait[]).sort((x, y) => tally[y] - tally[x])[0];
  return RESULTS[top];
}

/** Very small keyword responder. Replace with a real backend call (see CopilotService). */
export function mockCopilotReply(message: string): ChatResponse {
  const m = message.toLowerCase();
  if (/(access|wheelchair|step)/.test(m)) return { reply: 'Four of five galleries are step-free. Memory Hall currently has stairs only; staff can suggest an alternative.' };
  if (/(time|year|when|history|2046)/.test(m)) return { reply: 'The timeline runs from 2026 to 2046. Open the Timeline page and filter by category to focus on one thread.', suggestions: ['What exhibitions are open?', 'Tell me about the game'] };
  if (/(exhibit|gallery|see|visit|room)/.test(m)) return { reply: 'There are five galleries across three levels. Try The Living City if you have 30 minutes, or Orbit Lab for something hands-on.', suggestions: ['Is it accessible?', 'Show me products'] };
  if (/(game|play|brick)/.test(m)) return { reply: 'The brick breaker game is on the Brick breaker page. Clear every brick to earn a passport stamp.' };
  if (/(product|shop|buy|catalog)/.test(m)) return { reply: 'The Catalogue lists smart products from the museum shop. Open any item for specs and details.' };
  if (/(passport|stamp)/.test(m)) return { reply: 'Your passport records stamps as you explore. There are six to collect.' };
  return { reply: 'I can help with the timeline, exhibitions, products, the game and your passport. What would you like to know?', suggestions: ['What exhibitions are open?', 'How do I earn stamps?'] };
}
