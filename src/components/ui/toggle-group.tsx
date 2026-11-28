"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Segmented control. Wraps Radix ToggleGroup in single-select mode and never
 * lets the selection go empty, which is what a segmented switch expects.
 */
function ToggleGroup({
  className,
  value,
  onValueChange,
  size = "default",
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToggleGroupPrimitive.Root>, "type" | "value" | "defaultValue" | "onValueChange"> & {
  value: string;
  onValueChange: (value: string) => void;
  size?: "sm" | "default";
}) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-size={size}
      type="single"
      value={value}
      onValueChange={(v) => {
        if (v) onValueChange(v);
      }}
      className={cn(
        "group/toggle-group inline-flex w-fit items-center gap-0.5 rounded-md border bg-muted/60 p-0.5",
        className,
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-foreground data-[state=on]:shadow-xs group-data-[size=default]/toggle-group:h-7 group-data-[size=sm]/toggle-group:h-6 group-data-[size=sm]/toggle-group:px-2 group-data-[size=sm]/toggle-group:text-xs [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
