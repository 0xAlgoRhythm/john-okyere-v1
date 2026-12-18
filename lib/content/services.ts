export interface Service {
  title: string;
  description: string;
}

/** Parses the admin "What I do" text: one service per line, "Title | description". */
export function parseServices(text: string): Service[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf("|");
      return at === -1
        ? { title: line, description: "" }
        : {
            title: line.slice(0, at).trim(),
            description: line.slice(at + 1).trim(),
          };
    })
    .filter((s) => s.title.length > 0)
    .slice(0, 8);
}
