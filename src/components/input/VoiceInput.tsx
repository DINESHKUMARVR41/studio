"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Loader2, Square, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { textToTags } from "@/ai/flows/text-to-tags";
import { textToDate } from "@/ai/flows/text-to-date";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateReminder } from "@/ai/flows/validate-reminder";


// Define SpeechRecognition for window object
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type VoiceInputProps = {
  addMemory: (memory: Omit<Memory, "id" | "userId">) => void;
};

const VoiceInput = ({ addMemory }: VoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isApiSupported, setIsApiSupported] = useState<boolean | null>(null);
  const [language, setLanguage] = useState("en-US");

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
    recognition.lang = language;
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

  }, [toast, language]);
  
  const processTranscript = async (transcript: string) => {
    if (!transcript.trim()) {
        setIsProcessing(false);
        return;
    };

    try {
      const validationResult = await validateReminder({ text: transcript });
      if (!validationResult.isValid) {
        toast({
          variant: "destructive",
          title: "Invalid Reminder",
          description: validationResult.reasoning,
        });
        setIsProcessing(false);
        setFinalTranscript("");
        setInterimTranscript("");
        return;
      }
      const memoryText = validationResult.correctedText || transcript;
      // 1. Extract date and clean content
      const dateResult = await textToDate({ text: memoryText });
      const memoryContent = dateResult.content || memoryText; // Fallback to full transcript
      const memoryDate = dateResult.date || new Date().toISOString();
      const isReminder = !!dateResult.date;

      // 2. Get tags for the cleaned content
      const tagsResult = await textToTags({ text: memoryContent });

      // 3. Create and add memory
      const newMemory: Omit<Memory, "id" | "userId"> = {
        type: isReminder ? "task" : "voice", // If a date is found, treat it as a task/event
        content: memoryContent,
        date: memoryDate,
        confidence: "explicit",
        tags: tagsResult.tags || [],
        completed: isReminder ? false : undefined,
      };
      addMemory(newMemory);

      // 4. Show toast
      toast({
        title: "Memory Captured",
        description: isReminder
          ? "Your reminder has been set and added to the timeline."
          : "Your voice note has been added to the timeline.",
      });

    } catch (error) {
      console.error("Error processing transcript:", error);
      // Fallback to original behavior on error
       const newMemory: Omit<Memory, "id" | "userId"> = {
        type: "voice",
        content: transcript,
        date: new Date().toISOString(),
        confidence: "explicit",
        tags: [],
      };
      addMemory(newMemory);
      toast({
        variant: "destructive",
        title: "Error Processing Voice Note",
        description: "Could not fully process the note, but it has been saved without extras.",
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
        recognitionRef.current.lang = language;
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
     
      <div className="w-full space-y-2">
        <Select value={language} onValueChange={setLanguage} disabled={isRecording || isProcessing}>
          <SelectTrigger>
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en-US">English (US)</SelectItem>
            <SelectItem value="es-ES">Español (España)</SelectItem>
            <SelectItem value="fr-FR">Français</SelectItem>
            <SelectItem value="de-DE">Deutsch</SelectItem>
            <SelectItem value="it-IT">Italiano</SelectItem>
            <SelectItem value="ja-JP">日本語</SelectItem>
            <SelectItem value="zh-CN">中文 (简体)</SelectItem>
            <SelectItem value="hi-IN">हिन्दी</SelectItem>
            <SelectItem value="ar-SA">العربية</SelectItem>
            <SelectItem value="ru-RU">Русский</SelectItem>
            <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
            <SelectItem value="ko-KR">한국어</SelectItem>
            <SelectItem value="tr-TR">Türkçe</SelectItem>
            <SelectItem value="nl-NL">Nederlands</SelectItem>
            <SelectItem value="ta-IN">தமிழ்</SelectItem>
            <SelectItem value="en-IN">Tanglish</SelectItem>
          </SelectContent>
        </Select>

        <Button
          size="icon"
          className={`h-16 w-16 rounded-full transition-all duration-300 ${isRecording ? "bg-destructive animate-pulse" : "bg-primary"} mx-auto flex`}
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
      </div>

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
