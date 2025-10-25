import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn("w-6 h-6", className)}
    >
      <path
        fill="#007BFF"
        d="M0 0h100v100H0z"
      />
      <path
        fill="#FFFFFF"
        d="M50 8.3L16.7 25v50L50 91.7 83.3 75V25L50 8.3zm-25 20.8L50 41.7v16.6L25 41.7v-12.6zm0 20.9L50 62.5v16.6L25 62.5V50zm25 20.8L75 75V62.5L50 79.1v-8.4zM75 50L50 33.4v-8.3L75 41.7V50z"
      />
    </svg>
  );
}
