"use client";
import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { inferPriority, PriorityInferenceOutput } from "@/ai/flows/priority-inference";

const PriorityInference = () => {
  const [schedule, setSchedule] = useState("3 exams in 2 days: Physics, Chemistry, and Biology.");
  const [prepTime, setPrepTime] = useState("Physics: 4 hours, Chemistry: 6 hours, Biology: 3 hours.");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PriorityInferenceOutput | null>(null);

  const handleInference = async () => {
    if (!schedule || !prepTime || isLoading) return;
    setIsLoading(true);
    setResult(null);

    try {
      const inferenceResult = await inferPriority({
        schedule,
        preparationTime: prepTime,
      });
      setResult(inferenceResult);
    } catch (error) {
      console.error("Priority inference failed:", error);
      // Optionally show an error toast
    } finally {
      setIsLoading(false);
    }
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
             <p className="text-accent-foreground bg-accent/30 p-3 rounded-md border border-accent/50">{result.prioritySuggestion}</p>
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
