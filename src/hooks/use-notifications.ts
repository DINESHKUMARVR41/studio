"use client";

import { useEffect, useRef } from "react";
import { useToast } from "./use-toast";
import type { Memory } from "@/lib/types";

// A map to hold timeout IDs for cleanup
const notificationTimeouts = new Map<string, NodeJS.Timeout>();

export const useNotifications = () => {
  const { toast } = useToast();

  useEffect(() => {
    // Request permission on component mount if not already decided
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          toast({
            title: "Notifications Enabled",
            description: "You'll receive reminders for upcoming events.",
          });
        } else {
          toast({
            variant: "destructive",
            title: "Notifications Disabled",
            description: "You won't receive reminders.",
          });
        }
      });
    }
  }, [toast]);

  const scheduleNotifications = (memories: Memory[]) => {
    if ("Notification" in window && Notification.permission === "granted") {
      const now = new Date();
      
      // Clear any existing scheduled notifications for this memory list to avoid duplicates
      notificationTimeouts.forEach((timeoutId, memoryId) => {
          if (!memories.find(m => m.id === memoryId)) {
              clearTimeout(timeoutId);
              notificationTimeouts.delete(memoryId);
          }
      });

      memories.forEach((memory) => {
        const memoryDate = new Date(memory.date);
        
        // Schedule for future events/tasks that haven't been scheduled yet
        if (memoryDate > now && !notificationTimeouts.has(memory.id)) {
          const delay = memoryDate.getTime() - now.getTime();

          const timeoutId = setTimeout(() => {
            new Notification("Cognito AI Reminder", {
              body: memory.content,
            });
            notificationTimeouts.delete(memory.id);
          }, delay);

          notificationTimeouts.set(memory.id, timeoutId);
        }
      });
    }
  };
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
        notificationTimeouts.forEach(timeoutId => {
            clearTimeout(timeoutId);
        });
        notificationTimeouts.clear();
    }
  }, []);

  return { scheduleNotifications };
};
