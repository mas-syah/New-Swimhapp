import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B2A6F]",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#0B2A6F] text-white",
        secondary: "border-transparent bg-[#E0E8FF] text-[#0B2A6F]",
        destructive: "border-transparent bg-red-100 text-red-700",
        outline: "text-[#0B2A6F] border-slate-200",
        lime: "border-transparent bg-[#D4FF00] text-[#0B2A6F] font-bold",
        orange: "border-transparent bg-[#FF6B00] text-white font-bold",
        cream: "border-slate-200 bg-slate-100 text-[#0B2A6F] font-semibold",
        mint: "border-transparent bg-[#99E3DD] text-[#0B2A6F] font-semibold",
        coral: "border-transparent bg-[#FF6B00]/15 text-[#FF6B00] font-semibold",
        ocean: "border-transparent bg-[#E0E8FF] text-[#123DA0] font-semibold",
        success: "border-transparent bg-emerald-100 text-emerald-800 font-semibold",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
