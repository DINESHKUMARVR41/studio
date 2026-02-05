import type { Memory } from "./types";

export const initialMemories: Memory[] = [
  {
    id: "mem-1",
    type: "event",
    content: "Project Gemini sync meeting",
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    confidence: "explicit",
    tags: ["work", "project-gemini"],
  },
  {
    id: "mem-2",
    type: "task",
    content: "Prepare presentation for Monday",
    date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    confidence: "inferred",
    tags: ["work", "presentation"],
  },
  {
    id: "mem-3",
    type: "document",
    content: "Reviewed Q3 Financial Report PDF",
    date: new Date().toISOString(),
    confidence: "extracted",
    tags: ["finance", "report"],
  },
  {
    id: "mem-4",
    type: "task",
    content: "Buy groceries for the week",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    confidence: "explicit",
    tags: ["personal", "shopping"],
  },
    {
    id: "mem-5",
    type: "voice",
    content: "Note to self: finish the AI ethics section of the report.",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    confidence: "explicit",
    tags: ["work", "report", "ethics"],
  },
  {
    id: "mem-6",
    type: "event",
    content: "Dentist appointment",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    confidence: "extracted",
    tags: ["personal", "health"],
  },
];
