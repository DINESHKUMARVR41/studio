"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Loader2, Square, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { textToTags } from "@/ai/flows/text-to-tags";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

// Define SpeechRecognition for window object
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type VoiceInputProps = {
  addMemory: (memory: Omit<Memory, "id">) => void;
};

const VoiceInput = ({ addMemory }: VoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isApiSupported, setIsApiSupported] = useState<boolean | null>(null);

  const recognitionRef = useRef<any | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => setHasPermission(true))
      .catch(() => setHasPermission(false));

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsApiSupported(!!SpeechRecognition);

    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let final = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setFinalTranscript(prev => prev + final);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      toast({
        variant: "destructive",
        title: "Speech Recognition Error",
        description: `Error: ${event.error}`,
      });
      setIsRecording(false);
    };
    
    recognition.onend = () => {
        setIsRecording(false);
    }

  }, [toast]);
  
  const processTranscript = async (transcript: string) => {
    if (!transcript.trim()) {
        setIsProcessing(false);
        return;
    };

    try {
      const result = await textToTags({ text: transcript });
      const newMemory: Omit<Memory, "id"> = {
        type: "voice",
        content: transcript,
        date: new Date().toISOString(),
        confidence: "explicit",
        tags: result.tags || [],
      };
      addMemory(newMemory);
      toast({
        title: "Memory Captured",
        description: "Your voice note has been added to the timeline.",
      });
    } catch (error) {
      console.error("Error getting tags:", error);
      // Still add memory even if tags fail
       const newMemory: Omit<Memory, "id"> = {
        type: "voice",
        content: transcript,
        date: new Date().toISOString(),
        confidence: "explicit",
        tags: [],
      };
      addMemory(newMemory);
      toast({
        variant: "destructive",
        title: "Could not get tags",
        description: "Memory was saved without tags.",
      });
    } finally {
        setIsProcessing(false);
        setFinalTranscript("");
        setInterimTranscript("");
    }
  }

  const handleToggleRecording = () => {
    if (isProcessing) return;

    if (hasPermission === false) {
      toast({ variant: "destructive", title: "Microphone Access Denied" });
      return;
    }
    
    if (isApiSupported === false) {
        toast({ variant: "destructive", title: "Browser Not Supported" });
        return;
    }

    if (isRecording) {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      setIsProcessing(true);
      // The final transcript is built up in the state.
      // We add a small delay to catch any final 'onresult' events.
      setTimeout(() => processTranscript(finalTranscript + interimTranscript), 500);

    } else {
      // Start recording
      setFinalTranscript("");
      setInterimTranscript("");
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
      setIsRecording(true);
    }
  };

  const isDisabled = isProcessing || hasPermission === null || isApiSupported === null;
  const currentTranscript = finalTranscript + interimTranscript;

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border p-4">
        <p className="text-sm text-muted-foreground text-center min-h-[40px]">
            {isProcessing ? "Processing..." : currentTranscript || (isRecording ? "Listening..." : "Tap to capture a voice memory.")}
        </p>
     
      <Button
        size="icon"
        className={`h-16 w-16 rounded-full transition-all duration-300 ${isRecording ? "bg-destructive animate-pulse" : "bg-primary"}`}
        onClick={handleToggleRecording}
        disabled={isDisabled}
      >
        {isProcessing ? (
          <Loader2 className="h-8 w-8 animate-spin" />
        ) : isRecording ? (
          <Square className="h-7 w-7" />
        ) : (
          <Mic className="h-8 w-8" />
        )}
      </Button>

      {hasPermission === false && (
        <Alert variant="destructive" className="mt-2 text-xs">
            <Mic className="h-4 w-4"/>
            <AlertTitle>Mic Required</AlertTitle>
            <AlertDescription>
                Enable microphone access to record voice memories.
            </AlertDescription>
        </Alert>
      )}

      {isApiSupported === false && (
        <Alert variant="destructive" className="mt-2 text-xs">
            <WifiOff className="h-4 w-4"/>
            <AlertTitle>API Not Supported</AlertTitle>
            <AlertDescription>
                Live transcription not supported. Try Chrome or Edge.
            </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default VoiceInput;
