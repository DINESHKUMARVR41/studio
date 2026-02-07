"use client";
import React, { useState, useEffect } from "react";
import CognitoLogo from "./CognitoLogo";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/firebase";

const Header = () => {
  const auth = useAuth();
  const { user } = useUser();
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    // Set the initial time
    const update = () => setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    update();

    // Update the time every second
    const timer = setInterval(update, 1000);

    // Clean up the interval on component unmount
    return () => {
      clearInterval(timer);
    };
  }, []); // Empty dependency array ensures this runs only on mount

  const handleSignOut = () => {
    signOut(auth);
  };

  const userInitials = user?.isAnonymous ? 'G' : user?.email?.substring(0, 2).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur-sm md:px-6">
       <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 md:hidden">
            <CognitoLogo className="w-8 h-8" />
            <h1 className="text-xl font-headline font-semibold">Recall AI</h1>
          </div>
          <div className="hidden md:flex items-baseline gap-4">
            <h1 className="text-2xl font-headline font-semibold tracking-tight">Memory Timeline</h1>
            {currentTime && <span className="font-mono text-sm text-muted-foreground">{currentTime}</span>}
          </div>
        </div>
      
      {user && (
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user.isAnonymous ? "Anonymous User" : user.email}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.displayName || (user.isAnonymous ? 'Guest' : '')}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      )}
    </header>
  );
};

export default Header;
