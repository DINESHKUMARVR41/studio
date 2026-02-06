import { config } from 'dotenv';
config();

import '@/ai/flows/priority-inference.ts';
import '@/ai/flows/contextual-recall.ts';
import '@/ai/flows/voice-to-memory-conversion.ts';
import '@/ai/flows/multimodal-memory-input.ts';
import '@/ai/flows/text-to-tags.ts';
import '@/ai/flows/text-to-date.ts';
import '@/ai/flows/validate-reminder.ts';
