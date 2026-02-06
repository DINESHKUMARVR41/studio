
"use client";

import React from "react";
import type { Memory } from "@/lib/types";
import MemoryCard from "./MemoryCard";

type TimelineProps = {
  memories: Memory[];
  updateMemory: (memoryId: string, data: Partial<Omit<Memory, 'id'>>) => void;
  deleteMemory: (memoryId: string) => void;
};

const Timeline = ({ memories, updateMemory, deleteMemory }: TimelineProps) => {
  const sortedMemories = [...memories].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="relative">
      <div
        className="absolute left-4 sm:left-6 -ml-px h-full w-0.5 bg-border"
        aria-hidden="true"
      ></div>
      <div className="space-y-8">
        {sortedMemories.map((memory) => (
          <MemoryCard key={memory.id} memory={memory} updateMemory={updateMemory} deleteMemory={deleteMemory} />
        ))}
      </div>
    </div>
  );
};

export default Timeline;
