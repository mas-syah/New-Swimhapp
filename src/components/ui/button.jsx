import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]",
  {
    variants: {
      variant: {
        default: "bg-[#0B1320] text-white hover:bg-[#1E293B] shadow-xs",
        navy: "bg-[#0B1320] text-white hover:bg-[#1E293B] shadow-xs",
        accent: "bg-[#0284C7] text-white hover:bg-[#0369A1] shadow-xs",
        destructive: "bg-rose-600 text-white hover:bg-rose-700 shadow-xs",
        outline: "border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800",
        secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200/80",
        ghost: "hover:bg-slate-100 text-slate-700",
        link: "text-[#0284C7] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 py-2 text-xs",
        sm: "h-8 rounded-md px-2.5 text-xs",
        lg: "h-11 rounded-lg px-5 text-sm font-semibold",
        icon: "h-9 w-9",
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
