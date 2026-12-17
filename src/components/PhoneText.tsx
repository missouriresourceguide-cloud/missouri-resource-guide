import { splitPhoneText } from "@/lib/format";

/**
 * Shows a phone field exactly as stored, with each phone number in it linked for tap-to-call.
 * Works for fields with extensions, notes, or several numbers.
 */
export function PhoneText({ value, linkClassName = "underline" }: { value: string; linkClassName?: string }) {
  const segments = splitPhoneText(value);
  return (
    <>
      {segments.map((segment, index) =>
        segment.href ? (
          <a key={index} className={linkClassName} href={segment.href}>
            {segment.text}
          </a>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}
