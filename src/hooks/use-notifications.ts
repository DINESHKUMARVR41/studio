"use client";

import { useEffect, useCallback } from "react";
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

  const scheduleNotifications = useCallback((memories: Memory[]) => {
    if (!("Notification" in window)) {
      // Early return if notifications are not supported.
      return;
    }
    
    const hasFutureReminders = memories.some(m => new Date(m.date) > new Date());

    if (Notification.permission !== "granted") {
      if (hasFutureReminders) {
        // Only show toast if there's actually a reminder to be set.
        toast({
            variant: "destructive",
            title: "Reminders Blocked",
            description: "Enable notifications in browser settings to get alerts.",
        });
      }
      return;
    }

    const now = new Date();
    
    // Clear timeouts for memories that no longer exist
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
            tag: memory.id, // Use tag to prevent duplicates
          });
          notificationTimeouts.delete(memory.id);
        }, delay);

        notificationTimeouts.set(memory.id, timeoutId);
      }
    });
  }, [toast]);
  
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
