
"use client";

import { useEffect } from "react";
import { useToast } from "./use-toast";
import type { Memory } from "@/lib/types";

// A map to hold timeout IDs for cleanup. This module-level variable
// persists across re-renders.
const notificationTimeouts = new Map<string, NodeJS.Timeout>();

export const useNotifications = (memories: Memory[] | undefined) => {
  const { toast } = useToast();

  // Effect to request permission on initial load.
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          toast({
            title: "Notifications Enabled",
            description: "You'll receive reminders for upcoming tasks.",
          });
        }
      });
    }
  }, [toast]);

  // Main effect to schedule and clean up notifications whenever memories change.
  useEffect(() => {
    if (!memories || !("Notification" in window)) {
      return;
    }
    
    // Check for permission and inform user if reminders exist but are blocked.
    if (Notification.permission !== "granted") {
      const hasFutureReminders = memories.some(m => m.type === 'task' && !m.completed && new Date(m.date) > new Date());
      if (hasFutureReminders) {
        toast({
          variant: "destructive",
          title: "Reminders Blocked",
          description: "Enable notifications in browser settings to get alerts.",
        });
      }
      return;
    }

    // --- Core Logic: Clear all and reschedule ---
    // 1. Clear all previously scheduled timeouts to prevent stale notifications.
    notificationTimeouts.forEach(clearTimeout);
    notificationTimeouts.clear();

    const now = new Date();

    // 2. Iterate through all memories and schedule new notifications.
    memories.forEach((memory) => {
      // Only schedule for future, uncompleted tasks.
      if (memory.type !== 'task' || memory.completed) {
        return;
      }
      
      const memoryDate = new Date(memory.date);

      if (memoryDate > now) {
        const delay = memoryDate.getTime() - now.getTime();

        const timeoutId = setTimeout(() => {
          new Notification("Cognito AI Reminder", {
            body: memory.content,
            tag: memory.id, // Use tag to prevent duplicate notifications if one is already visible.
          });
          // Clean up the timeout from the map after it has fired.
          notificationTimeouts.delete(memory.id);
        }, delay);

        notificationTimeouts.set(memory.id, timeoutId);
      }
    });

    // 3. Return a cleanup function.
    // This runs when the component unmounts or before the effect runs again.
    return () => {
      notificationTimeouts.forEach(clearTimeout);
      notificationTimeouts.clear();
    };
  }, [memories, toast]); // This effect is now perfectly synced with the memories array.
};
