'use client';
import { config } from 'dotenv';
config();

import '@/ai/flows/priority-inference.ts';
import '@/ai/flows/chat-flow.ts';
import '@/ai/flows/voice-to-memory-conversion.ts';
import '@/ai/flows/multimodal-memory-input.ts';
import '@/ai/flows/process-and-structure-text.ts';
