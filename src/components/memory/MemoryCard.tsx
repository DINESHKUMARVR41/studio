
"use client";

import React, { useState } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "../ui/textarea";

type MemoryCardProps = {
  memory: Memory;
  updateMemory: (memoryId: string, data: Partial<Omit<Memory, 'id'>>) => void;
  deleteMemory: (memoryId: string) => void;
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

const MemoryCard = ({ memory, updateMemory, deleteMemory }: MemoryCardProps) => {
  const Icon = iconMap[memory.type];
  const confidence = confidenceMap[memory.confidence];
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(memory.content);

  const handleCheckedChange = (checked: boolean | "indeterminate") => {
    updateMemory(memory.id, { completed: !!checked });
  };

  const handleSave = () => {
    if (editedContent.trim() !== memory.content) {
      updateMemory(memory.id, { content: editedContent.trim() });
    }
    setIsEditing(false);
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
            <div className="flex items-start gap-4 flex-grow">
              {memory.type === "task" && !isEditing && (
                <Checkbox
                  id={`task-${memory.id}`}
                  checked={!!memory.completed}
                  onCheckedChange={handleCheckedChange}
                  className="h-6 w-6 mt-1"
                />
              )}
              <div className="flex-grow">
                  <CardDescription>
                    {formatDistanceToNow(parseISO(memory.date), { addSuffix: true })}
                  </CardDescription>
                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                        <Textarea
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          className="text-base"
                          rows={3}
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
                            <Button size="sm" onClick={handleSave}>Save</Button>
                        </div>
                    </div>
                  ) : (
                    <CardTitle className={cn(
                      "font-headline text-lg mt-1",
                      memory.completed && "line-through text-muted-foreground"
                      )}>
                        {memory.content}
                    </CardTitle>
                  )}
              </div>
            </div>
            {!isEditing && (
              <AlertDialog>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setIsEditing(true)}>
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Edit</span>
                    </DropdownMenuItem>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete this memory from your timeline.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteMemory(memory.id)}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardHeader>
        {!isEditing && (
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
        )}
      </Card>
    </div>
  );
};

export default MemoryCard;
