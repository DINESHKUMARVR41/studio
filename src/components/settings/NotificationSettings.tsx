
'use client';

import React, { useState, useEffect } from 'react';
import { Bell, BellOff, HelpCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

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
        new Notification("Recall AI", { body: "Notifications are now active." });
      } else if (status === 'denied') {
        toast({
          variant: 'destructive',
          title: 'Notifications Blocked',
          description: 'Please enable notifications in your browser settings.',
          duration: 5000,
        });
      }
    });
  };

  const renderContent = () => {
    if (permission === null) {
      return (
         <div className="flex items-center text-muted-foreground">
          <HelpCircle className="mr-2 h-4 w-4" />
          <span className="text-sm">Checking notification status...</span>
        </div>
      );
    }
    
    switch (permission) {
      case 'granted':
        return (
          <div className="flex items-center text-green-400">
            <Bell className="mr-2 h-4 w-4" />
            <span className="text-sm">Notifications are active.</span>
          </div>
        );
      case 'denied':
        return (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Notifications Blocked</AlertTitle>
            <AlertDescription>
              To get reminders, you must enable notifications for this site in your browser settings.
              <span className="mt-2 block text-xs">
                Hint: Look for a lock icon in the address bar to change site permissions.
              </span>
            </AlertDescription>
          </Alert>
        );
      case 'default':
        return (
          <div className="space-y-3">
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
            <CardDescription className="text-xs">Manage reminder alerts for your device.</CardDescription>
        </CardHeader>
        <CardContent>
            {renderContent()}
        </CardContent>
    </Card>
  );
};

export default NotificationSettings;
