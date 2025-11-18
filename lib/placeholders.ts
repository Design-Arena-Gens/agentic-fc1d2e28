const PLACEHOLDER_REGEX = /\{\{\s*([a-zA-Z0-9_\-]+)\s*\}\}/g;

export function extractPlaceholders(content: string): string[] {
  const matches = new Set<string>();
  let result: RegExpExecArray | null;

  while ((result = PLACEHOLDER_REGEX.exec(content)) !== null) {
    matches.add(result[1]);
  }

  return Array.from(matches);
}

export function fillTemplate(content: string, variables: Record<string, string>) {
  return content.replace(PLACEHOLDER_REGEX, (_, key: string) => {
    const value = variables[key];
    return typeof value === "string" ? value : `{{${key}}}`;
  });
}
