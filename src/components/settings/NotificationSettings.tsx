'use client';

import React, { useState, useEffect } from 'react';
import { Bell, BellOff, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const NotificationSettings = () => {
  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = () => {
    if (!('Notification' in window)) {
      toast({
        variant: 'destructive',
        title: 'Unsupported',
        description: 'This browser does not support desktop notifications.',
      });
      return;
    }

    Notification.requestPermission().then((status) => {
      setPermission(status);
      if (status === 'granted') {
        toast({
          title: 'Notifications Enabled',
          description: "You're all set to receive reminders!",
        });
        // You could trigger a test notification here if desired
        new Notification("Cognito AI", { body: "Notifications are now active." });
      } else {
        toast({
          variant: 'destructive',
          title: 'Notifications Not Enabled',
          description: 'You will not receive reminders.',
        });
      }
    });
  };

  const renderContent = () => {
    if (permission === null) {
      return (
         <div className="flex items-center text-muted-foreground">
          <HelpCircle className="mr-2" />
          <span>Checking status...</span>
        </div>
      );
    }
    
    switch (permission) {
      case 'granted':
        return (
          <div className="flex items-center text-green-400">
            <Bell className="mr-2" />
            <span>Notifications are active.</span>
          </div>
        );
      case 'denied':
        return (
          <div className="text-destructive text-sm">
            <div className="flex items-center font-semibold">
              <BellOff className="mr-2 h-5 w-5" />
              <span>Notifications Blocked</span>
            </div>
            <p className="mt-2 text-xs">
              You have blocked notifications for this site. To receive alerts, you need to
              manually enable them in your browser's site settings.
            </p>
          </div>
        );
      case 'default':
        return (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Enable notifications to get alerts for your reminders.
            </p>
            <Button onClick={requestPermission} className="w-full">
              <Bell className="mr-2" /> Enable Notifications
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="bg-card/50">
        <CardHeader>
            <CardTitle className="text-md font-headline">Notification Status</CardTitle>
            <CardDescription className="text-xs">Manage reminder alerts.</CardDescription>
        </CardHeader>
        <CardContent>
            {renderContent()}
        </CardContent>
    </Card>
  );
};

export default NotificationSettings;
