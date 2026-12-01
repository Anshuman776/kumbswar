import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-maroon-800 text-ivory hover:bg-maroon-950",
        bhagwa: "bg-bhagwa text-maroon-950 hover:bg-bhagwa-light",
        outline: "border border-maroon-700/50 text-maroon-800 hover:bg-ivory/60",
        outlineLight: "border border-maroon-900 bg-ivory text-maroon-900 hover:bg-cream",
      },
      size: { md: "min-h-11 px-5 py-2", lg: "min-h-13 px-7 py-3 text-lg" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
