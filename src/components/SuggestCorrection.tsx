import { correctionMailto } from "@/lib/site";

export function SuggestCorrection({
  programName,
  countyName,
  programId,
  className = "",
}: {
  programName: string;
  countyName: string;
  programId: string;
  className?: string;
}) {
  return (
    <a
      className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold underline ${className}`}
      href={correctionMailto(programName, countyName, programId)}
    >
      Suggest a correction
    </a>
  );
}
