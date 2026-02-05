"use client";

import React, { useState } from "react";
import { Mic, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";

type VoiceInputProps = {
  addMemory: (memory: Omit<Memory, "id">) => void;
};

const VoiceInput = ({ addMemory }: VoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const { toast } = useToast();

  const handleToggleRecording = () => {
    if (isRecording) return;

    setIsRecording(true);

    // Simulate voice transcription and AI processing
    setTimeout(() => {
      const newMemory: Omit<Memory, "id"> = {
        type: "voice",
        content: "Book a flight to San Francisco for next week's conference.",
        date: new Date().toISOString(),
        confidence: "explicit",
        tags: ["travel", "work", "conference"],
      };
      addMemory(newMemory);
      setIsRecording(false);
      toast({
        title: "Memory Captured",
        description: "Your voice note has been added to the timeline.",
      });
    }, 2000);
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground text-center">
        Tap the microphone to capture a voice memory.
      </p>
      <Button
        size="icon"
        className={`h-16 w-16 rounded-full transition-all duration-300 ${isRecording ? "bg-destructive animate-pulse" : "bg-primary"}`}
        onClick={handleToggleRecording}
        disabled={isRecording}
      >
        {isRecording ? (
          <Loader2 className="h-8 w-8 animate-spin" />
        ) : (
          <Mic className="h-8 w-8" />
        )}
      </Button>
    </div>
  );
};

export default VoiceInput;
