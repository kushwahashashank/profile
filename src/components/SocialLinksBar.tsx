"use client";

import { GiMonkey } from "react-icons/gi";
import { SOCIAL_LINKS } from "@/data/portfolio";

function SocialIcon({ id }: { id: (typeof SOCIAL_LINKS)[number]["id"] }) {
  switch (id) {
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[22px] w-[22px] sm:h-6 sm:w-6"
          aria-hidden="true"
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[22px] w-[22px] sm:h-6 sm:w-6"
          aria-hidden="true"
        >
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[22px] w-[22px] sm:h-6 sm:w-6"
          aria-hidden="true"
        >
          <path d="M12 2C6.477 2 2 6.484 2 12.017C2 16.442 4.865 20.197 8.839 21.522C9.339 21.615 9.521 21.305 9.521 21.039C9.521 20.801 9.512 20.171 9.508 19.336C6.726 19.941 6.139 17.993 6.139 17.993C5.684 16.835 5.029 16.527 5.029 16.527C4.122 15.906 5.098 15.919 5.098 15.919C6.101 15.99 6.629 16.951 6.629 16.951C7.521 18.481 8.97 18.039 9.541 17.783C9.631 17.136 9.889 16.695 10.175 16.445C7.954 16.192 5.62 15.332 5.62 11.491C5.62 10.397 6.01 9.503 6.649 8.802C6.546 8.549 6.203 7.532 6.747 6.153C6.747 6.153 7.586 5.884 9.497 7.18C10.295 6.958 11.15 6.847 12 6.843C12.85 6.847 13.705 6.958 14.505 7.18C16.414 5.884 17.251 6.153 17.251 6.153C17.797 7.532 17.454 8.549 17.351 8.802C17.992 9.503 18.379 10.397 18.379 11.491C18.379 15.342 16.041 16.189 13.814 16.437C14.172 16.746 14.491 17.357 14.491 18.291C14.491 19.63 14.479 20.711 14.479 21.039C14.479 21.307 14.659 21.62 15.167 21.521C19.138 20.193 22 16.441 22 12.017C22 6.484 17.523 2 12 2Z" />
        </svg>
      );
    case "clist":
      return (
        <GiMonkey
          className="h-[22px] w-[22px] sm:h-6 sm:w-6"
          aria-hidden="true"
        />
      );
  }
}

/**
 * Fixed vertical social links bar centered along the left edge.
 */
export default function SocialLinksBar() {
  return (
    <aside
      aria-label="Social links"
      className="pointer-events-auto fixed left-5 sm:left-7 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-5"
    >
      {SOCIAL_LINKS.map((social) => (
        <a
          key={social.id}
          href={social.href}
          target="_blank"
          rel="noreferrer"
          aria-label={social.label}
          className="group relative flex items-center text-inkSubtle transition-colors duration-150 hover:text-accent focus-visible:text-accent focus:outline-none"
        >
          <SocialIcon id={social.id} />

          <span
            role="tooltip"
            className="pointer-events-none absolute left-full ml-3.5 whitespace-nowrap rounded-md border border-accent/40 paper-surface px-2.5 py-1 font-mono text-xs font-medium text-accent opacity-0 -translate-x-1.5 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            {social.label}
          </span>
        </a>
      ))}
    </aside>
  );
}
