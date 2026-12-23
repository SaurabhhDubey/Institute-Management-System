
export type ChatIntent =
  | "ATTENDANCE"
  | "FEES"
  | "RESULTS"
  | "SUBJECTS"
  | "NOTICES"
  | "GENERAL";

export function detectIntent(question: string): ChatIntent {
  const text = question.toLowerCase().trim();

  const personal =
    /\b(my|mine|meri|mera|mere|mujhe)\b/.test(text);

  if (
    (personal && /\b(attendance|absent|present)\b/.test(text)) ||
    /^(attendance|attendance percentage)$/.test(text)
  ) {
    return "ATTENDANCE";
  }

  if (
    (personal && /\b(fee|fees|dues|payment)\b/.test(text)) ||
    /^(fees|pending fees|outstanding fees)$/.test(text)
  ) {
    return "FEES";
  }

  if (
    (personal && /\b(result|results|marks|score)\b/.test(text)) ||
    /^(results|exam results)$/.test(text)
  ) {
    return "RESULTS";
  }

  if (
    (personal && /\b(subject|subjects|teacher|teachers)\b/.test(text)) ||
    /^(subjects|assigned subjects)$/.test(text)
  ) {
    return "SUBJECTS";
  }

  if (
    /\b(notice|notices|announcement|announcements)\b/.test(text)
  ) {
    return "NOTICES";
  }

  return "GENERAL";
}
