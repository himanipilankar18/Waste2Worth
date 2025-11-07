import * as React from "react";
import { cn } from "@/lib/utils";

interface TrustQuoteProps {
  children: React.ReactNode;
  author?: string;
  className?: string;
}

export function TrustQuote({ children, author, className }: TrustQuoteProps) {
  return (
    <blockquote className={cn("trust-quote", className)}>
      <p className="text-lg font-medium text-foreground mb-2">
        "{children}"
      </p>
      {author && (
        <footer className="text-sm text-muted-foreground font-medium">
          — {author}
        </footer>
      )}
    </blockquote>
  );
}

export function TrustBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium shadow-trust", className)}>
      {children}
    </div>
  );
}
