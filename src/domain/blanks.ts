/** Fill-in blanks such as `I learned {what} from {project}`. */
const BLANK = /\{([a-z][a-z ]*)\}/gi;

/** The blanks in the order they first appear. */
export function blanksIn(...texts: string[]): string[] {
  const names = texts.flatMap((text) => [...text.matchAll(BLANK)].map((match) => match[1].toLowerCase()));
  return [...new Set(names)];
}

const QUESTIONS: Record<string, string> = { what: 'What did you learn?', project: 'Which project?' };

export const blankQuestion = (name: string): string =>
  QUESTIONS[name] ?? `${name.charAt(0).toUpperCase()}${name.slice(1)}?`;

export type Filled = { text: string; filled: boolean };

/** The text in pieces, so a preview can mark what was typed. An empty blank stays as written. */
export function fillParts(text: string, values: Record<string, string>): Filled[] {
  return text.split(BLANK).flatMap((piece, index) => {
    if (index % 2 === 0) return piece ? [{ text: piece, filled: false }] : [];
    const value = values[piece.toLowerCase()]?.trim();
    return [value ? { text: value, filled: true } : { text: `{${piece}}`, filled: false }];
  });
}

export const fillBlanks = (text: string, values: Record<string, string>): string =>
  fillParts(text, values)
    .map((part) => part.text)
    .join('');
