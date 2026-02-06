"use client";

import React, { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { textToTags } from "@/ai/flows/text-to-tags";
import { textToDate } from "@/ai/flows/text-to-date";
import { Textarea } from "@/components/ui/textarea";
import { validateReminder } from "@/ai/flows/validate-reminder";

type TextInputProps = {
  addMemory: (memory: Omit<Memory, "id" | "userId">) => void;
};

const TextInput = ({ addMemory }: TextInputProps) => {
  const [text, setText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleAddMemory = async () => {
    if (!text.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const validationResult = await validateReminder({ text });
      if (!validationResult.isValid) {
        toast({
          variant: "destructive",
          title: "Invalid Reminder",
          description: validationResult.reasoning,
        });
        setIsProcessing(false);
        return;
      }

      const memoryText = validationResult.correctedText || text;

      const dateResult = await textToDate({ text: memoryText });
      const memoryContent = dateResult.content || memoryText;
      const memoryDate = dateResult.date || new Date().toISOString();
      const isReminder = !!dateResult.date;

      const tagsResult = await textToTags({ text: memoryContent });

      const newMemory: Omit<Memory, "id" | "userId"> = {
        type: isReminder ? "task" : "event",
        content: memoryContent,
        date: memoryDate,
        confidence: "explicit",
        tags: tagsResult.tags || [],
        completed: isReminder ? false : undefined,
      };
      addMemory(newMemory);
      setText("");

      toast({
        title: "Memory Added",
        description: isReminder
          ? "Your reminder has been added to the timeline."
          : "Your memory has been added to the timeline.",
      });

    } catch (error) {
      console.error("Error processing text input:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not process your memory. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground text-center">
        Type a memory, task, or event below.
      </p>
      <Textarea
        placeholder="e.g., 'Lunch with Sarah next Friday at 1pm'"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={isProcessing}
        rows={3}
      />
      <Button
        variant="outline"
        onClick={handleAddMemory}
        disabled={isProcessing || !text.trim()}
        className="w-full"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Adding...
          </>
        ) : (
          <>
            <FileText className="mr-2 h-4 w-4" />
            Add Text Memory
          </>
        )}
      </Button>
    </div>
  );
};

export default TextInput;
