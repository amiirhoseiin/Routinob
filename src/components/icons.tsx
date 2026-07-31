import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const defaults = {
  fill: "none",
  viewBox: "0 0 24 24",
  strokeWidth: 1.8,
  stroke: "currentColor",
  "aria-hidden": true,
} as const;

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 6-6 6m0 0 6 6m-6-6h18" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m15 6 6 6m0 0-6 6m6-6H3" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4.2 4.2L19 6.8" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
      />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM5 20a7 7 0 0 1 14 0"
      />
    </svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3 5 6v5c0 4.6 2.9 8.4 7 10 4.1-1.6 7-5.4 7-10V6l-7-3Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m12 3 .8 2.4A5.5 5.5 0 0 0 16.3 9l2.4.8-2.4.8a5.5 5.5 0 0 0-3.5 3.5L12 16.5l-.8-2.4a5.5 5.5 0 0 0-3.5-3.5l-2.4-.8L7.7 9a5.5 5.5 0 0 0 3.5-3.5L12 3Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m19 16 .4 1.1a2.5 2.5 0 0 0 1.5 1.5l1.1.4-1.1.4a2.5 2.5 0 0 0-1.5 1.5L19 22l-.4-1.1a2.5 2.5 0 0 0-1.5-1.5L16 19l1.1-.4a2.5 2.5 0 0 0 1.5-1.5L19 16Z" />
    </svg>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h13.5A2.5 2.5 0 0 1 20 9v9H6a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3h11" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11h5v4h-5a2 2 0 1 1 0-4Z" />
    </svg>
  );
}

export function ShoppingBagIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 8.5h13l1 12h-15l1-12Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 9V6.5a3 3 0 0 1 6 0V9"
      />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M9 7V4h6v3m3 0-.7 13H6.7L6 7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 11v5m4-5v5" />
    </svg>
  );
}

export function QuoteIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 11H4a5 5 0 0 1 5-5v10a3 3 0 0 1-3 3H4M20.5 11H16a5 5 0 0 1 5-5v10a3 3 0 0 1-3 3h-2" />
    </svg>
  );
}
