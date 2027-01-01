"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  TransitionLink,
  type TransitionVariant,
} from "@/components/motion/TransitionProvider";

type Variant = "mint" | "obsidian" | "ghostDark" | "ghostLight" | "white";

interface BaseProps {
  children: React.ReactNode;
  variant?: Variant;
  showArrow?: boolean;
  className?: string;
}

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
    transitionVariant?: undefined;
    transitionLabel?: undefined;
  };

type LinkProps = BaseProps & {
  href: string;
  external?: boolean;
  transitionVariant?: TransitionVariant;
  transitionLabel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

const variantClasses: Record<Variant, string> = {
  mint: "bg-mint-dark text-obsidian hover:bg-[#49eba9] border border-mint-dark",
  obsidian: "bg-obsidian text-ink-dark hover:bg-obsidian-elevated border border-obsidian",
  ghostDark:
    "bg-obsidian-surface text-ink-dark border border-obsidian-line hover:border-mint-dark/60",
  ghostLight:
    "bg-surface text-ink-light border border-hairline-strong hover:border-ink-light/40",
  white: "bg-surface text-obsidian border border-surface hover:bg-daylight",
};

const chipClasses: Record<Variant, string> = {
  mint: "bg-obsidian/15 text-obsidian",
  obsidian: "bg-white/12 text-ink-dark",
  ghostDark: "bg-white/8 text-mint-dark",
  ghostLight: "bg-daylight text-ink-light",
  white: "bg-obsidian/10 text-obsidian",
};

function RollLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block overflow-hidden h-[1.3em] leading-[1.3em]">
      <span className="btn-roll-track">
        <span className="block whitespace-nowrap">{children}</span>
        <span className="block whitespace-nowrap" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}

export function TactileButton({
  children,
  variant = "mint",
  showArrow = true,
  className = "",
  ...rest
}: ButtonProps | LinkProps) {
  const shared = `btn-roll inline-flex items-center justify-center gap-2.5 min-h-[44px] px-4 py-2 rounded-md text-sm font-semibold tracking-[-0.01em] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`;

  const content = (
    <>
      <RollLabel>{children}</RollLabel>
      {showArrow && (
        <span
          className={`btn-arrow-chip inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${chipClasses[variant]}`}
        >
          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
        </span>
      )}
    </>
  );

  if ("href" in rest && rest.href) {
    const { href, external, onClick, transitionVariant, transitionLabel } = rest;
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          className={shared}
        >
          {content}
        </a>
      );
    }
    if (transitionVariant) {
      return (
        <TransitionLink
          href={href}
          variant={transitionVariant}
          label={transitionLabel}
          onClick={onClick}
          className={shared}
        >
          {content}
        </TransitionLink>
      );
    }
    return (
      <Link href={href} onClick={onClick} className={shared}>
        {content}
      </Link>
    );
  }

  return (
    <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)} className={shared}>
      {content}
    </button>
  );
}
