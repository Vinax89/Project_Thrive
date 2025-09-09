import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Logo({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <strong className={cn("font-headline", className)} {...props}>
      Project Thrive
    </strong>
  );
}
