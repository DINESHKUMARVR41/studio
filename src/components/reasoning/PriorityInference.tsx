"use client";
import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "../ui/separator";

type InferenceResult = {
  suggestion: string;
  reasoning: string;
};

const PriorityInference = () => {
  const [schedule, setSchedule] = useState("3 exams in 2 days: Physics, Chemistry, and Biology.");
  const [prepTime, setPrepTime] = useState("Physics: 4 hours, Chemistry: 6 hours, Biology: 3 hours.");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<InferenceResult | null>(null);

  const handleInference = () => {
    if (!schedule || !prepTime || isLoading) return;
    setIsLoading(true);
    setResult(null);

    // Simulate AI call
    setTimeout(() => {
      setResult({
        suggestion: "Prioritizing the Physics exam first, followed by Biology, may reduce cognitive load.",
        reasoning: "Your schedule is dense with three exams. Physics requires moderate preparation and is first chronologically. Tackling it first clears a significant block. Biology requires the least time, allowing for a quick win before the longer Chemistry preparation."
      });
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Analyze your schedule to get priority suggestions.
      </p>
      <div>
        <label htmlFor="schedule" className="text-xs font-medium text-muted-foreground">Schedule</label>
        <Textarea
          id="schedule"
          placeholder="e.g., 3 exams in 2 days..."
          value={schedule}
          onChange={(e) => setSchedule(e.target.value)}
          disabled={isLoading}
          className="mt-1"
        />
      </div>
      <div>
        <label htmlFor="prepTime" className="text-xs font-medium text-muted-foreground">Est. Preparation Time</label>
        <Textarea
          id="prepTime"
          placeholder="e.g., Physics: 4 hours..."
          value={prepTime}
          onChange={(e) => setPrepTime(e.target.value)}
          disabled={isLoading}
          className="mt-1"
        />
      </div>
      <Button onClick={handleInference} disabled={isLoading || !schedule || !prepTime} className="w-full">
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Suggest Priority
          </>
        )}
      </Button>
      
      {result && (
        <Card className="bg-card/50">
          <CardHeader>
             <CardTitle className="font-headline text-md">Priority Suggestion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <p className="text-accent-foreground bg-accent/30 p-3 rounded-md border border-accent/50">{result.suggestion}</p>
             <div>
                <h4 className="font-semibold text-sm mb-1">Reasoning</h4>
                <p className="text-sm text-muted-foreground">{result.reasoning}</p>
             </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
};

export default PriorityInference;
