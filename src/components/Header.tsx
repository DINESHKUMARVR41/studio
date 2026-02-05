"use client";
import React from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import CognitoLogo from "./CognitoLogo";

const Header = () => {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
       <div className="flex items-center gap-2 md:hidden">
          <SidebarTrigger />
          <CognitoLogo className="w-8 h-8" />
          <h1 className="text-xl font-headline font-semibold">Cognito AI</h1>
        </div>
      <div className="flex-1">
        <h1 className="text-2xl font-headline font-semibold tracking-tight">Memory Timeline</h1>
      </div>
    </header>
  );
};

export default Header;
