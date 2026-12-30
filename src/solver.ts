export class Solver {
  private readonly words: Set<string>;

  constructor(data: string) {
    this.words = parseWords(data);
  }

  wordCount(): number {
    return this.words.size;
  }

  solve(pattern: string, valid: string, required: string): string[] {
    const validChars = new Set<string>();
    if (valid !== "") {
      for (let code = 97; code <= 122; code++) {
        const ch = String.fromCharCode(code);
        if (valid.includes(ch) || required.includes(ch)) {
          validChars.add(ch);
        }
      }
    }

    const results: string[] = [];
    for (const word of this.words) {
      if (!matchesPattern(word, pattern, validChars)) {
        continue;
      }
      if (!containsAll(word, required)) {
        continue;
      }
      results.push(word);
    }
    results.sort();
    return results;
  }
}

function parseWords(data: string): Set<string> {
  const words = new Set<string>();
  for (const word of data.split("\n")) {
    if (word.length > 0) {
      words.add(word);
    }
  }
  return words;
}

function matchesPattern(
  candidate: string,
  pattern: string,
  validChars: Set<string>,
): boolean {
  if (candidate.length !== pattern.length) {
    return false;
  }

  for (let i = 0; i < pattern.length; i++) {
    const pc = pattern[i];
    const cc = candidate[i];
    if (pc === "_") {
      if (validChars.size > 0 && !validChars.has(cc)) {
        return false;
      }
    } else if (cc !== pc) {
      return false;
    }
  }
  return true;
}

function containsAll(word: string, required: string): boolean {
  for (const ch of required) {
    if (!word.includes(ch)) {
      return false;
    }
  }
  return true;
}
