'use client';

import React from 'react';
import { Plus, Wand2, Sparkles, LayoutDashboard, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import FileUpload from '@/components/input/FileUpload';
import VoiceInput from '@/components/input/VoiceInput';
import TextInput from '@/components/input/TextInput';
import Chatbot from '@/components/reasoning/Chatbot';
import PriorityInference from '@/components/reasoning/PriorityInference';
import type { Memory } from '@/lib/types';
import NotificationSettings from './settings/NotificationSettings';

type MobileNavbarProps = {
  addMemory: (memory: Omit<Memory, 'id' | 'userId'>) => void;
  memories: Memory[];
};

export function MobileNavbar({ addMemory, memories }: MobileNavbarProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur-sm h-16 flex items-center justify-around z-30">
      <Button variant="ghost" className="flex flex-col h-auto p-2 text-primary">
        <LayoutDashboard className="h-6 w-6" />
        <span className="text-xs">Timeline</span>
      </Button>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" className="flex flex-col h-auto p-2">
            <Plus className="h-6 w-6" />
            <span className="text-xs">Add</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-lg max-h-[80vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Add Memory</SheetTitle>
            <SheetDescription>
              Create a new memory using voice, text, or a file.
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <FileUpload addMemory={addMemory} />
            <VoiceInput addMemory={addMemory} />
            <TextInput addMemory={addMemory} />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" className="flex flex-col h-auto p-2">
            <Wand2 className="h-6 w-6" />
            <span className="text-xs">Chat</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-lg h-[90vh] flex flex-col">
          <SheetHeader>
            <SheetTitle>AI Chat</SheetTitle>
             <SheetDescription>
              Chat with Recall AI to get answers and help.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-grow min-h-0">
            <Chatbot memories={memories} />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" className="flex flex-col h-auto p-2">
            <Sparkles className="h-6 w-6" />
            <span className="text-xs">Priority</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-lg max-h-[80vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Priority Helper</SheetTitle>
            <SheetDescription>
                Let the AI analyze your tasks and suggest what to focus on.
            </SheetDescription>
          </SheetHeader>
          <div className="p-4">
            <PriorityInference />
          </div>
        </SheetContent>
      </Sheet>
      
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" className="flex flex-col h-auto p-2">
            <Settings className="h-6 w-6" />
            <span className="text-xs">Settings</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-lg max-h-[80vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Settings</SheetTitle>
            <SheetDescription>
              Manage application settings.
            </SheetDescription>
          </SheetHeader>
          <div className="p-4">
            <NotificationSettings />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
