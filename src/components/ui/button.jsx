import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A6F] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default: "bg-[#0B2A6F] text-white hover:bg-[#123DA0] shadow-[0_12px_24px_rgba(11,42,111,0.22),0_4px_8px_rgba(11,42,111,0.15)]",
        navy: "bg-[#0B2A6F] text-white hover:bg-[#123DA0] shadow-[0_12px_24px_rgba(11,42,111,0.22),0_4px_8px_rgba(11,42,111,0.15)]",
        accent: "bg-[#D4FF00] text-[#0B2A6F] hover:bg-[#c8f200] shadow-[0_8px_16px_rgba(212,255,0,0.25)]",
        orange: "bg-[#FF5722] text-white hover:bg-[#e64a19] shadow-[0_8px_16px_rgba(255,87,34,0.25)]",
        destructive: "bg-rose-600 text-white hover:bg-rose-700 shadow-sm",
        outline: "border border-slate-200 bg-white hover:bg-slate-100 text-slate-800",
        secondary: "bg-slate-100 text-slate-800 hover:bg-slate-200",
        ghost: "hover:bg-slate-100 text-slate-800",
        link: "text-[#0B2A6F] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2.5 text-xs sm:text-sm",
        sm: "h-9 rounded-full px-3.5 text-xs",
        lg: "h-14 rounded-full px-7 text-base font-semibold",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = "Button";

export { Button, buttonVariants };
