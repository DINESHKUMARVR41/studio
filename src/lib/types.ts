export type Memory = {
  id: string;
  userId: string;
  type: "event" | "task" | "document" | "voice";
  content: string;
  date: string;
  confidence: "explicit" | "extracted" | "inferred";
  tags: string[];
  completed?: boolean;
};
