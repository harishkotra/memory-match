"use client";

import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-white/5 px-4 py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-white/40">
          Built by{" "}
          <a
            href="https://harishkotra.me"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-aurora-cyan transition-colors hover:text-aurora-violet"
          >
            Harish Kotra
            <ExternalLink className="h-3 w-3" />
          </a>
        </p>
        <a
          href="https://dailybuild.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/50 transition-all hover:border-aurora-violet/30 hover:bg-aurora-violet/10 hover:text-white/80"
        >
          Checkout my other builds
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}