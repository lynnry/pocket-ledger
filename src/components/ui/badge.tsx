import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--secondary)] text-[var(--secondary-foreground)]",
        outline:
          "border-[var(--border)] bg-transparent text-[var(--foreground)]",
        success:
          "border-transparent bg-[#DCE8DC] text-[#2F593B]",
        warning:
          "border-transparent bg-[#F5EAD8] text-[#8F5B24]",
        destructive:
          "border-transparent bg-[#F4E0E0] text-[#8F3A3A]",
        muted:
          "border-transparent bg-[var(--muted)] text-[var(--muted-foreground)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
