import { describe, expect, test } from "bun:test";
import wordsData from "../data/words.txt";
import { Solver } from "./solver";

describe("Solver", () => {
  const solver = new Solver(["hello", "ball", "banana", "banaba"].join("\n"));

  const cases: Array<{
    name: string;
    pattern: string;
    valid: string;
    required: string;
    want: string[];
  }> = [
    {
      name: "empty",
      pattern: "",
      valid: "",
      required: "",
      want: [],
    },
    {
      name: "exact match",
      pattern: "hello",
      valid: "",
      required: "",
      want: ["hello"],
    },
    {
      name: "multiple matches",
      pattern: "______",
      valid: "bna",
      required: "b",
      want: ["banaba", "banana"],
    },
    {
      name: "pattern is used",
      pattern: "____n_",
      valid: "bna",
      required: "b",
      want: ["banana"],
    },
    {
      name: "required doesn't need to be in valid",
      pattern: "______",
      valid: "na",
      required: "b",
      want: ["banaba", "banana"],
    },
    {
      name: "no required",
      pattern: "______",
      valid: "bna",
      required: "",
      want: ["banaba", "banana"],
    },
    {
      name: "only required, matches",
      pattern: "______",
      valid: "",
      required: "b",
      want: ["banaba", "banana"],
    },
    {
      name: "only required, no matches",
      pattern: "______",
      valid: "",
      required: "l",
      want: [],
    },
    {
      name: "pattern has letters not in valid",
      pattern: "b___",
      valid: "al",
      required: "",
      want: ["ball"],
    },
  ];

  for (const tc of cases) {
    test(tc.name, () => {
      expect(solver.solve(tc.pattern, tc.valid, tc.required)).toEqual(tc.want);
    });
  }

  test("wordCount returns unique word count", () => {
    expect(solver.wordCount()).toBe(4);
    expect(new Solver("a\nb\na\n").wordCount()).toBe(2);
  });

  test("loads data/words.txt and solves default puzzle", () => {
    const fullSolver = new Solver(wordsData);
    expect(fullSolver.wordCount()).toBe(50779);
    const results = fullSolver.solve("____", "dectivu", "t");
    expect(results.length).toBeGreaterThan(0);
    expect(results).toContain("cute");
    expect([...results].sort()).toEqual(results);
  });
});
