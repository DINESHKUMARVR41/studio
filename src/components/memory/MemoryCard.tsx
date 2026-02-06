"use client";

import React from "react";
import { formatDistanceToNow, parseISO } from 'date-fns';
import {
  CalendarDays,
  FileText,
  Mic,
  BrainCircuit,
  MoreVertical,
  Edit,
  Trash2,
} from "lucide-react";
import type { Memory } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { cn } from "@/lib/utils";

type MemoryCardProps = {
  memory: Memory;
  updateMemory: (memoryId: string, data: Partial<Omit<Memory, 'id'>>) => void;
};

const iconMap: Record<Memory["type"], React.ElementType> = {
  event: CalendarDays,
  task: BrainCircuit,
  document: FileText,
  voice: Mic,
};

const confidenceMap: Record<
  Memory["confidence"],
  { text: string; className: string }
> = {
  explicit: { text: "Explicit", className: "bg-green-500/20 text-green-300 border-green-500/30" },
  extracted: { text: "Extracted", className: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
  inferred: { text: "Inferred", className: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" },
};

const MemoryCard = ({ memory, updateMemory }: MemoryCardProps) => {
  const Icon = iconMap[memory.type];
  const confidence = confidenceMap[memory.confidence];

  const handleCheckedChange = (checked: boolean | "indeterminate") => {
    updateMemory(memory.id, { completed: !!checked });
  };

  return (
    <div className="relative flex items-start space-x-4 sm:space-x-8">
      <div className="flex-shrink-0">
        <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-card ring-8 ring-background sm:h-12 sm:w-12">
          <Icon className="h-4 w-4 text-primary sm:h-6 sm:w-6" />
        </span>
      </div>
      <Card className="flex-grow">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-4">
              {memory.type === "task" && (
                <Checkbox
                  id={`task-${memory.id}`}
                  checked={!!memory.completed}
                  onCheckedChange={handleCheckedChange}
                  className="h-6 w-6 mt-1"
                />
              )}
              <div>
                  <CardDescription>
                    {formatDistanceToNow(parseISO(memory.date), { addSuffix: true })}
                  </CardDescription>
                  <CardTitle className={cn(
                    "font-headline text-lg mt-1",
                    memory.completed && "line-through text-muted-foreground"
                    )}>
                      {memory.content}
                  </CardTitle>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={confidence.className}>
              {confidence.text}
            </Badge>
            {memory.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MemoryCard;
