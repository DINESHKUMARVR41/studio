"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";
import { multimodalMemoryInput } from "@/ai/flows/multimodal-memory-input";
import { textToTags } from "@/ai/flows/text-to-tags";
import { cn } from "@/lib/utils";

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
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const processFile = async (file: File | null) => {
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
        
        await Promise.all(result.memories.map(async (item) => {
            try {
                const tagsResult = await textToTags({ text: item.content });

                const newMemory: Omit<Memory, "id" | "userId"> = {
                    type: "task",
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
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0] || null);
  };
  
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isUploading) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (isUploading) return;

    const droppedFiles = event.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      const file = droppedFiles[0];
      const acceptedTypes = ["image/jpeg", "image/png", "image/gif", "application/pdf"];
      if (acceptedTypes.includes(file.type)) {
        processFile(file);
      } else {
        toast({
            variant: 'destructive',
            title: 'Invalid File Type',
            description: 'Please drop an image or a PDF file.',
        });
      }
      event.dataTransfer.clearData();
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 transition-colors duration-300",
        isDragging ? "border-primary bg-primary/10" : "border-input",
        isUploading && "cursor-not-allowed opacity-50"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isUploading && inputRef.current?.click()}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,application/pdf"
        disabled={isUploading}
      />
      
      {isUploading ? (
         <div className="flex flex-col items-center gap-2 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Processing...</p>
            <p className="text-xs text-muted-foreground">The AI is analyzing your file.</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center cursor-pointer">
            <div className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full bg-muted transition-colors",
                isDragging && "bg-primary/20"
            )}>
                <UploadCloud className={cn("h-6 w-6 text-muted-foreground", isDragging && "text-primary")} />
            </div>
            <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-primary">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-muted-foreground">PDF, JPG, or PNG</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;