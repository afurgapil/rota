import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";

const BASE_BUTTON_CLASSES =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

const BUTTON_VARIANT_CLASSES = {
  default: "bg-rota-blue text-white hover:bg-rota-blue/90",
  destructive: "bg-red-500 text-white hover:bg-red-600",
  outline:
    "border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700",
  secondary: "bg-neutral-100 text-neutral-700 hover:bg-neutral-200",
  ghost: "hover:bg-neutral-100 text-neutral-700",
  link: "text-rota-blue underline-offset-4 hover:underline",
} as const;

const BUTTON_SIZE_CLASSES = {
  default: "h-10 px-4 py-2",
  sm: "h-9 rounded-md px-3",
  lg: "h-11 rounded-md px-8",
  icon: "h-10 w-10",
} as const;

type ButtonVariant = keyof typeof BUTTON_VARIANT_CLASSES;
type ButtonSize = keyof typeof BUTTON_SIZE_CLASSES;

type ButtonStyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

type ButtonAsButton = ButtonStyleProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: false;
  };

type ButtonAsChild = ButtonStyleProps &
  React.ComponentPropsWithoutRef<typeof Slot> & {
    asChild: true;
  };

export type ButtonProps = ButtonAsButton | ButtonAsChild;

const buttonVariants = ({
  variant = "default",
  size = "default",
}: ButtonStyleProps = {}) =>
  cn(
    BASE_BUTTON_CLASSES,
    BUTTON_VARIANT_CLASSES[variant],
    BUTTON_SIZE_CLASSES[size]
  );

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (props, ref) => {
    const { className, variant, size, asChild = false, ...restProps } = props;
    const composedClassName = cn(buttonVariants({ variant, size }), className);

    if (asChild) {
      const slotProps = restProps as React.ComponentPropsWithoutRef<
        typeof Slot
      >;

      return <Slot className={composedClassName} ref={ref} {...slotProps} />;
    }

    const buttonProps =
      restProps as React.ButtonHTMLAttributes<HTMLButtonElement>;

    return <button className={composedClassName} ref={ref} {...buttonProps} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
