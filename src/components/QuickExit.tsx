"use client";

export function QuickExit({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://www.weather.com"
      className={`inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-bold text-white ${className}`}
      onClick={(event) => {
        event.preventDefault();
        window.location.replace("https://www.weather.com");
      }}
    >
      Quick exit
    </a>
  );
}
