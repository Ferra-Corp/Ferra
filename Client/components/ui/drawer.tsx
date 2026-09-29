"use client"

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "cn"

const Drawer = DrawerPrimitive.Root
const DrawerTrigger = DrawerPrimitive.Trigger
const DrawerClose = DrawerPrimitive.Close

// Left-anchored nav drawer — mirrors the official Base UI Drawer Tailwind
// demo (which anchors right) onto the left edge, since that's where the
// sidebar itself lives on desktop. Positioning is entirely our own styles;
// the primitive only drives the swipe-to-dismiss gesture and the CSS custom
// properties (--drawer-swipe-movement-x/--drawer-swipe-progress) used below.
function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Popup>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-[rgba(var(--ink),.5)]",
          "opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-300 ease-out",
          "data-swiping:duration-0 data-starting-style:opacity-0 data-ending-style:opacity-0"
        )}
      />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex items-stretch justify-start">
        <DrawerPrimitive.Popup
          className={cn(
            "relative flex h-full w-64 max-w-[85vw] flex-col overflow-hidden",
            "border-r border-[rgba(var(--ink),.15)] bg-[var(--fx-bg)] shadow-lg outline-none",
            "[transform:translateX(var(--drawer-swipe-movement-x))] transition-transform duration-300 ease-out",
            "data-swiping:duration-0 data-swiping:select-none",
            "data-starting-style:[transform:translateX(-100%)] data-ending-style:[transform:translateX(-100%)]",
            className
          )}
          {...props}
        >
          {children}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

export { Drawer, DrawerTrigger, DrawerClose, DrawerContent }
