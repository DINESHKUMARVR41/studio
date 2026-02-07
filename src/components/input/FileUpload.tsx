"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { multimodalMemoryInput } from "@/ai/flows/multimodal-memory-input";
import { textToTags } from "@/ai/flows/text-to-tags";

type FileUploadProps = {
  addMemory: (memory: Omit<Memory, "id" | "userId">) => void;
};

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const FileUpload = ({ addMemory }: FileUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUploadClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    toast({
      title: "Processing Document",
      description: "The AI is analyzing your file. This may take a moment...",
    });

    try {
      const fileDataUri = await fileToDataUri(file);
      const result = await multimodalMemoryInput({ fileDataUri });
      
      if (result && result.memories.length > 0) {
        let memoriesAddedCount = 0;
        
        // Process each extracted memory
        await Promise.all(result.memories.map(async (item) => {
            try {
                const tagsResult = await textToTags({ text: item.content });

                const newMemory: Omit<Memory, "id" | "userId"> = {
                    type: "task", // Assume all items from a timetable are tasks
                    content: item.content,
                    date: item.date,
                    confidence: "extracted",
                    tags: tagsResult.tags || [],
                    completed: false,
                };
                addMemory(newMemory);
                memoriesAddedCount++;
            } catch (innerError) {
                console.error("Error processing a single memory item from document:", innerError);
                // Continue with the next item
            }
        }));

        if (memoriesAddedCount > 0) {
            toast({
                title: "Memories Added",
                description: `${memoriesAddedCount} event(s) have been added to your timeline from the document.`,
            });
        } else {
             toast({
                variant: "destructive",
                title: "Processing Issue",
                description: "The document was read, but no events could be saved.",
            });
        }

      } else {
        toast({
          variant: "destructive",
          title: "No Events Found",
          description: "The AI could not find any specific events or tasks in the uploaded document.",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Could not process the uploaded file. It might be in an unsupported format.",
      });
    } finally {
      setIsUploading(false);
      // Reset file input
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-4">
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,application/pdf"
        disabled={isUploading}
      />
      <p className="text-sm text-muted-foreground text-center">
        Upload a timetable, schedule, or list to add events.
      </p>
      <Button
        variant="outline"
        onClick={handleUploadClick}
        disabled={isUploading}
        className="w-full"
      >
        {isUploading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload File
          </>
        )}
      </Button>
    </div>
  );
};

export default FileUpload;
