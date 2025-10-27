import * as React from "react";

import { cn } from "@/lib/utils";

const BASE_BADGE_CLASSES =
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

const BADGE_VARIANT_CLASSES = {
  default: "border-transparent bg-rota-blue text-white hover:bg-rota-blue/80",
  secondary:
    "border-transparent bg-neutral-100 text-neutral-700 hover:bg-neutral-200",
  destructive: "border-transparent bg-red-500 text-white hover:bg-red-600",
  outline: "text-neutral-700 border-neutral-300",
} as const;

type BadgeVariant = keyof typeof BADGE_VARIANT_CLASSES;

type BadgeStyleProps = {
  variant?: BadgeVariant;
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    BadgeStyleProps {}

const badgeVariants = ({ variant = "default" }: BadgeStyleProps = {}) =>
  cn(BASE_BADGE_CLASSES, BADGE_VARIANT_CLASSES[variant]);

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
