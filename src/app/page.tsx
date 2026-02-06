"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { initialMemories } from "@/lib/data";
import type { Memory } from "@/lib/types";
import Header from "@/components/Header";
import Timeline from "@/components/memory/Timeline";
import VoiceInput from "@/components/input/VoiceInput";
import FileUpload from "@/components/input/FileUpload";
import TextInput from "@/components/input/TextInput";
import ContextualRecall from "@/components/reasoning/ContextualRecall";
import PriorityInference from "@/components/reasoning/PriorityInference";
import CognitoLogo from "@/components/CognitoLogo";
import { useNotifications } from "@/hooks/use-notifications";
import { useUser } from "@/firebase";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const { scheduleNotifications } = useNotifications();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    scheduleNotifications(memories);
  }, [memories, scheduleNotifications]);

  const addMemory = (newMemory: Omit<Memory, "id">) => {
    setMemories((prevMemories) => [
      { ...newMemory, id: `mem-${Date.now()}` },
      ...prevMemories,
    ]);
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <CognitoLogo className="w-8 h-8" />
              <h1 className="text-xl font-headline font-semibold">Cognito AI</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="px-2">Add Memory</AccordionTrigger>
                <AccordionContent className="space-y-4 px-2">
                  <FileUpload addMemory={addMemory} />
                  <VoiceInput addMemory={addMemory} />
                  <TextInput addMemory={addMemory} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="px-2">Recall Memory</AccordionTrigger>
                <AccordionContent className="px-2">
                  <ContextualRecall />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger className="px-2">Priority Helper</AccordionTrigger>
                <AccordionContent className="px-2">
                  <PriorityInference />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <Header />
          <main className="p-4 sm:p-6 lg:p-8">
            <Timeline memories={memories} />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
