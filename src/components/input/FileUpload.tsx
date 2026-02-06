"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { multimodalMemoryInput } from "@/ai/flows/multimodal-memory-input";
import { textToDate } from "@/ai/flows/text-to-date";
import { validateReminder } from "@/ai/flows/validate-reminder";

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

    try {
      const fileDataUri = await fileToDataUri(file);
      const result = await multimodalMemoryInput({ fileDataUri });
      
      if (result.success && result.content) {
        const validationResult = await validateReminder({ text: result.content });
        if (!validationResult.isValid) {
          toast({
            variant: "destructive",
            title: "Invalid Content",
            description: validationResult.reasoning,
          });
          setIsUploading(false);
          if (inputRef.current) inputRef.current.value = "";
          return;
        }

        const memoryText = validationResult.correctedText || result.content;
        const dateResult = await textToDate({ text: memoryText });
        const memoryContent = dateResult.content || memoryText;
        const memoryDate = dateResult.date || new Date().toISOString();
        const isReminder = !!dateResult.date;

        const newMemory: Omit<Memory, "id" | "userId"> = {
          type: isReminder ? "task" : "document",
          content: memoryContent,
          date: memoryDate,
          confidence: "extracted",
          tags: result.tags || [],
          completed: isReminder ? false : undefined,
        };
        addMemory(newMemory);
        toast({
          title: "Document Processed",
          description: isReminder
            ? "Memory and reminder from document have been added."
            : "Memory from document has been added to the timeline.",
        });
      } else {
        throw new Error("Failed to process document.");
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Could not process the uploaded file. Please try again.",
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
        Upload an image or PDF to extract memories.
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
