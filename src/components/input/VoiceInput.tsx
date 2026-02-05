"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Loader2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { voiceToMemory } from "@/ai/flows/voice-to-memory-conversion";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";


const VoiceInput = ({ addMemory }: VoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  type VoiceInputProps = {
    addMemory: (memory: Omit<Memory, "id">) => void;
  };
  
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        setHasPermission(true);
      })
      .catch(err => {
        console.error("Mic permission denied:", err);
        setHasPermission(false);
      });
  }, []);

  const handleStartRecording = async () => {
    if (isRecording || isProcessing) return;

    if (!hasPermission) {
        toast({
            variant: "destructive",
            title: "Microphone Access Denied",
            description: "Please enable microphone permissions in your browser settings.",
        });
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setIsRecording(true);
        audioChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };

        recorder.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            stream.getTracks().forEach(track => track.stop()); // Stop media stream
            processAudio(audioBlob);
        };

        recorder.start();
    } catch (error) {
        console.error("Error starting recording:", error);
        toast({
            variant: "destructive",
            title: "Recording Error",
            description: "Could not start recording. Please check your microphone.",
        });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        
        const result = await voiceToMemory({ audioDataUri: base64Audio });
        
        if (result.content) {
            const newMemory: Omit<Memory, "id"> = {
                type: "voice",
                content: result.content,
                date: new Date().toISOString(),
                confidence: "explicit",
                tags: result.tags || [],
            };
            addMemory(newMemory);
            toast({
                title: "Memory Captured",
                description: "Your voice note has been added to the timeline.",
            });
        } else {
             throw new Error("Transcription failed.");
        }
      };
    } catch (error) {
      console.error("Error processing audio:", error);
      toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "Could not process the voice memo. Please try again.",
      });
    } finally {
        setIsProcessing(false);
    }
  };

  const isDisabled = isProcessing || hasPermission === false;

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground text-center">
        {isRecording ? "Tap to stop recording." : "Tap to capture a voice memory."}
      </p>
      <Button
        size="icon"
        className={`h-16 w-16 rounded-full transition-all duration-300 ${isRecording ? "bg-destructive animate-pulse" : "bg-primary"}`}
        onClick={isRecording ? handleStopRecording : handleStartRecording}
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
        <Alert variant="destructive" className="mt-2">
            <AlertTitle>Mic Required</AlertTitle>
            <AlertDescription className="text-xs">
                Microphone access is needed to record voice memories.
            </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default VoiceInput;
