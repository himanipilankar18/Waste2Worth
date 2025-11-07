import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-trust hover:shadow-trust-hover",
        destructive: "bg-accent text-accent-foreground hover:bg-accent/90 shadow-trust hover:shadow-trust-hover",
        outline: "border border-border bg-transparent hover:bg-primary/10 hover:text-primary backdrop-blur-sm",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-trust hover:shadow-trust-hover",
        ghost: "hover:bg-primary/10 hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
        trust: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-trust hover:shadow-trust-hover font-semibold",
        success: "bg-success text-white hover:bg-success/90 shadow-trust hover:shadow-trust-hover",
        warning: "bg-warning text-black hover:bg-warning/90 shadow-trust hover:shadow-trust-hover",
        info: "bg-info text-white hover:bg-info/90 shadow-trust hover:shadow-trust-hover",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base font-medium",
        xl: "h-14 rounded-xl px-10 text-lg font-semibold",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
