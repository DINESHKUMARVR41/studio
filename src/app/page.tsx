
"use client";

import React, { useEffect } from "react";
import { useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Memory } from "@/lib/types";
import Header from "@/components/Header";
import Timeline from "@/components/memory/Timeline";
import VoiceInput from "@/components/input/VoiceInput";
import FileUpload from "@/components/input/FileUpload";
import TextInput from "@/components/input/TextInput";
import Chatbot from "@/components/reasoning/Chatbot";
import PriorityInference from "@/components/reasoning/PriorityInference";
import CognitoLogo from "@/components/CognitoLogo";
import { useNotifications } from "@/hooks/use-notifications";
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase";
import { Loader2 } from "lucide-react";
import { collection, doc } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";
import { MobileNavbar } from "@/components/MobileNavbar";
import NotificationSettings from "@/components/settings/NotificationSettings";
import { WithId } from "@/firebase/firestore/use-collection";

// The data type stored in firestore, without the doc ID.
type MemoryData = Omit<Memory, 'id'>;

export default function Home() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const memoriesCol = useMemoFirebase(() => (
    user ? collection(firestore, 'users', user.uid, 'memories') : null
  ), [firestore, user]);
  
  const { data: memories, isLoading: isLoadingMemories } = useCollection<MemoryData>(memoriesCol);

  // The useNotifications hook now handles its own effects for scheduling.
  useNotifications(memories ?? undefined);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const addMemory = (newMemory: Omit<Memory, "id" | "userId">) => {
    if (!user || !memoriesCol) return;
    const memoryData = {
      ...newMemory,
      userId: user.uid,
    };
    addDocumentNonBlocking(memoriesCol, memoryData);
  };

  const updateMemory = (memoryId: string, data: Partial<MemoryData>) => {
    if (!user) return;
    const memoryDocRef = doc(firestore, 'users', user.uid, 'memories', memoryId);
    updateDocumentNonBlocking(memoryDocRef, data);
  };

  const deleteMemory = (memoryId: string) => {
    if (!user) return;
    const memoryDocRef = doc(firestore, 'users', user.uid, 'memories', memoryId);
    deleteDocumentNonBlocking(memoryDocRef);
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  const timelineMemories = (memories as WithId<MemoryData>[]) || [];

  return (
      <div className="min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <CognitoLogo className="w-8 h-8" />
              <h1 className="text-xl font-headline font-semibold">Recall AI</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <Accordion type="single" collapsible defaultValue="item-2" className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="px-2">Add Memory</AccordionTrigger>
                <AccordionContent className="space-y-4 px-2">
                  <FileUpload addMemory={addMemory} />
                  <VoiceInput addMemory={addMemory} />
                  <TextInput addMemory={addMemory} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="px-2">AI Chat</AccordionTrigger>
                <AccordionContent className="px-2 h-[60vh]">
                  <Chatbot memories={timelineMemories} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger className="px-2">Priority Helper</AccordionTrigger>
                <AccordionContent className="px-2">
                  <PriorityInference />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger className="px-2">Settings</AccordionTrigger>
                <AccordionContent className="px-2">
                  <NotificationSettings />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </SidebarContent>
        </Sidebar>
        
        <div className="md:ml-72">
          <Header />
          <main className="p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
            {isLoadingMemories ? (
              <div className="space-y-8">
                <Skeleton className="h-24 w-full rounded-lg" />
                <Skeleton className="h-24 w-full rounded-lg" />
                <Skeleton className="h-24 w-full rounded-lg" />
              </div>
            ) : (
              <Timeline memories={timelineMemories} updateMemory={updateMemory} deleteMemory={deleteMemory} />
            )}
          </main>
        </div>
        
        <MobileNavbar addMemory={addMemory} memories={timelineMemories} />
      </div>
  );
}
