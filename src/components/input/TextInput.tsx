"use client";

import React, { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";
import { processAndStructureText } from "@/ai/flows/process-and-structure-text";
import { parseISO } from "date-fns";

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
      // The new flow always returns a valid, structured object.
      const result = await processAndStructureText({ text });

      // This check is a safeguard, but the new flow should always return content.
      if (!result.content) {
         toast({
          variant: "destructive",
          title: "Error",
          description: "Could not process your memory. The AI failed to return any content.",
        });
        setIsProcessing(false);
        return;
      }
      
      const { content, tags, isReminder } = result;
      let memoryDate = new Date().toISOString(); // Default to the current time.

      // Validate the date provided by the AI.
      if (result.date) {
        try {
          // Attempt to parse the date. If it's invalid, parseISO will throw an error.
          memoryDate = parseISO(result.date).toISOString();
        } catch (e) {
          // If the date is invalid, we'll log a warning and fall back to the current time.
          console.warn("AI returned an invalid date format, falling back to current date.", result.date);
        }
      }

      const newMemory: Omit<Memory, "id" | "userId"> = {
        type: isReminder ? "task" : "event",
        content: content,
        date: memoryDate, // Use the validated or fallback date.
        confidence: "explicit",
        tags: tags || [],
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
