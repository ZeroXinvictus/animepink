import type { ReactNode } from "react";
import Link from "next/link";

type Button3DProps = {
  children: ReactNode;
  variant?: "primary" | "raised" | "accent";
  size?: "sm" | "md" | "lg";
  href: string;
  className?: string;
  title?: string;
  ariaLabel?: string;
};

export function Button3D({
  children,
  variant = "primary",
  size = "md",
  href,
  className = "",
  title,
  ariaLabel
}: Button3DProps) {
  const sizeClass = { sm: "btn3d-sm", md: "btn3d-md", lg: "btn3d-lg" }[size];
  const variantClass = { primary: "", raised: "btn3d-raised", accent: "btn3d-accent" }[variant];
  const classes = ["btn3d", sizeClass, variantClass, className].filter(Boolean).join(" ");

  return (
    <Link href={href} className={classes} title={title} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
