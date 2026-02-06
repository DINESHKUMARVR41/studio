"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// This is now just the desktop sidebar container.
// The mobile version is handled by MobileNavbar and sheets.
export const Sidebar = ({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-20 hidden h-screen w-72 flex-col border-r bg-background md:flex",
        className
      )}
    >
      {children}
    </aside>
  )
}

export const SidebarHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex h-16 shrink-0 items-center border-b p-4", className)}
    {...props}
  />
)
SidebarHeader.displayName = "SidebarHeader"

export const SidebarContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex-1 overflow-y-auto p-2", className)} {...props} />
)
SidebarContent.displayName = "SidebarContent"
