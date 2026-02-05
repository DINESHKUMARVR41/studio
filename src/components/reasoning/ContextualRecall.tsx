"use client";
import React, { useState } from "react";
import { Wand2, Loader2, ThumbsUp, ThumbsDown } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "../ui/badge";

type RecallResult = {
  answer: string;
  confidence: number;
  reasoning: string;
};

const ContextualRecall = () => {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RecallResult | null>(null);

  const handleRecall = () => {
    if (!query || isLoading) return;
    setIsLoading(true);
    setResult(null);

    // Simulate AI call
    setTimeout(() => {
      setResult({
        answer: "You have a Physics exam tomorrow at 10 AM.",
        confidence: 0.9,
        reasoning:
          "Inferred from 'exam after physics' and a calendar event 'Physics Lecture today'. The system assumed 'tomorrow' based on the proximity of the related lecture.",
      });
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Ask a vague question about your memories.
      </p>
      <Textarea
        placeholder="e.g., 'What was I supposed to do this week?'"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={isLoading}
      />
      <Button onClick={handleRecall} disabled={isLoading || !query} className="w-full">
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Recalling...
          </>
        ) : (
          <>
            <Wand2 className="mr-2 h-4 w-4" />
            Recall
          </>
        )}
      </Button>

      {result && (
        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle className="font-headline text-md">Reconstructed Memory</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <p className="text-foreground">{result.answer}</p>
             <div>
                <Badge variant="outline" className="text-xs">Confidence: {(result.confidence * 100).toFixed(0)}%</Badge>
             </div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Reasoning</h4>
              <p className="text-sm text-muted-foreground">{result.reasoning}</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-accent">
                <ThumbsUp className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                <ThumbsDown className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default ContextualRecall;
