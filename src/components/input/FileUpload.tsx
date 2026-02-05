"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Memory } from "@/lib/types";

type FileUploadProps = {
  addMemory: (memory: Omit<Memory, "id">) => void;
};

const FileUpload = ({ addMemory }: FileUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = () => {
    // This simulates the file selection dialog
    // In a real app, you'd handle the file from the input's onChange event
    if (isUploading) return;
    setIsUploading(true);

    // Simulate OCR and AI processing
    setTimeout(() => {
      const newMemory: Omit<Memory, "id"> = {
        type: "document",
        content: "Finalize budget proposal for Q4.",
        date: new Date().toISOString(),
        confidence: "extracted",
        tags: ["finance", "work", "budget"],
      };
      addMemory(newMemory);
      setIsUploading(false);
      toast({
        title: "Document Processed",
        description: "Memory from document has been added to the timeline.",
      });
    }, 2500);
  };

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-4">
      <p className="text-sm text-muted-foreground text-center">
        Upload an image or PDF to extract memories.
      </p>
      <Button
        variant="outline"
        onClick={handleUpload}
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
