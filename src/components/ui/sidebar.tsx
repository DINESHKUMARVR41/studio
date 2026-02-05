"use client"

import * as React from "react"
import { PanelLeft } from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface SidebarContextProps {
  isSheetOpen: boolean
  setSheetOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const SidebarContext = React.createContext<SidebarContextProps | undefined>(
  undefined
)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isSheetOpen, setSheetOpen] = React.useState(false)

  return (
    <SidebarContext.Provider value={{ isSheetOpen, setSheetOpen }}>
      {children}
    </SidebarContext.Provider>
  )
}

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

export const Sidebar = ({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = useIsMobile()
  const { isSheetOpen, setSheetOpen } = useSidebar()

  if (isMobile) {
    return (
      <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="p-0 w-72">
          <aside className="flex h-full flex-col">{children}</aside>
        </SheetContent>
      </Sheet>
    )
  }

  // Desktop sidebar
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

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof Button>
>(({ className, ...props }, ref) => {
  const { isSheetOpen, setSheetOpen } = useSidebar()
  
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      className={cn("md:hidden", className)}
      onClick={() => setSheetOpen(!isSheetOpen)}
      {...props}
    >
      <PanelLeft className="h-6 w-6" />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
})
SidebarTrigger.displayName = "SidebarTrigger"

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

export const SidebarInset = ({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div className={cn("md:ml-72", className)}>
      {children}
    </div>
  )
}
SidebarInset.displayName = "SidebarInset"
