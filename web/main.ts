import wordsData from "../data/words.txt";
import { Solver } from "../src/solver";

const solver = new Solver(wordsData);

class WordInput extends HTMLElement {
  connectedCallback(): void {
    const wordTemplate = document.getElementById("word-input") as HTMLTemplateElement;
    const wordNode = wordTemplate.content.cloneNode(true) as DocumentFragment;

    this.updateAlphabet(wordNode);

    const addButton = wordNode.querySelector<HTMLButtonElement>(".add-letter")!;
    addButton.addEventListener("click", () => {
      this.addLetter();
    });

    const shadow = this.attachShadow({ mode: "open" });
    shadow.append(wordNode);

    this.updateLetters();
  }

  updateAlphabet(root: ParentNode): void {
    const elems0 = this.createAlphabetRow("qwertyuiop");
    const elems1 = this.createAlphabetRow("asdfghjkl");
    const elems2 = this.createAlphabetRow("zxcvbnm");

    const elem = root.querySelector(".alphabet")!;
    elem.replaceChildren(elems0, elems1, elems2);
  }

  createAlphabetRow(letters: string): HTMLDivElement {
    const template = document.getElementById("alphabet-letter") as HTMLTemplateElement;

    const divElem = document.createElement("div");
    divElem.classList.add("alphabet-row");

    const elems: HTMLButtonElement[] = [];
    for (const chr of letters) {
      const node = template.content.cloneNode(true) as DocumentFragment;
      const elem = node.querySelector<HTMLButtonElement>(".alphabet-letter")!;
      elem.innerText = chr;
      elem.value = chr;
      elems.push(elem);

      let state = "off";
      if (this.required.includes(chr)) {
        state = "required";
      } else if (this.valid.includes(chr)) {
        state = "allowed";
      }
      elem.setAttribute("state", state);

      elem.addEventListener("click", () => {
        let value = elem.getAttribute("state") || "off";
        if (value === "off") {
          value = "allowed";
        } else if (value === "allowed") {
          value = "required";
        } else if (value === "required") {
          value = "off";
        }
        elem.setAttribute("state", value);
        this.alphabetSelectionChanged();
      });
    }
    divElem.replaceChildren(...elems);
    return divElem;
  }

  alphabetSelectionChanged(): void {
    const elems = this.shadowRoot!.querySelectorAll<HTMLButtonElement>(".alphabet-letter");

    const valid = new Map<string, boolean>();
    const required = new Map<string, boolean>();
    for (const elem of elems) {
      const state = elem.getAttribute("state") || "off";
      if (state === "allowed") {
        valid.set(elem.value, true);
      } else if (state === "required") {
        required.set(elem.value, true);
      }
    }
    const validChars = Array.from(valid.keys()).sort().join("");
    const requiredChars = Array.from(required.keys()).sort().join("");
    this.setAttribute("valid", validChars);
    this.setAttribute("required", requiredChars);
  }

  letterElems(): HTMLInputElement[] {
    const parentElem = this.shadowRoot!.querySelector(".letters")!;
    return Array.from(parentElem.querySelectorAll<HTMLInputElement>(".letter"));
  }

  addLetter(): void {
    this.setAttribute("pattern", this.pattern + "_");
  }

  updateLetters(): void {
    const parentElem = this.shadowRoot!.querySelector(".letters")!;
    const elems = this.letterElems();
    const letters = Array.from(this.pattern);
    for (const [i, rawChr] of letters.entries()) {
      const chr = rawChr === "_" ? "" : rawChr;
      if (i < elems.length) {
        elems[i].value = chr;
        continue;
      }
      const elem = this.createLetterElement();
      elem.value = chr;
      elems.push(elem);
      parentElem.appendChild(elem);
    }

    // Remove any elements for letters that have been deleted.
    while (elems.length > letters.length) {
      const elem = elems.pop()!;
      parentElem.removeChild(elem);
    }
  }

  createLetterElement(): HTMLInputElement {
    const template = document.getElementById("letter-input") as HTMLTemplateElement;
    const node = template.content.cloneNode(true) as DocumentFragment;
    const elem = node.querySelector<HTMLInputElement>(".letter")!;
    elem.addEventListener("keydown", (event) => {
      if (this.handleKeyDown(elem, event)) {
        event.preventDefault();
      }
    });
    elem.addEventListener("input", () => {
      this.lettersChanged();
    });
    return elem;
  }

  removeLetterAtIdx(idx: number): void {
    const parentElem = this.shadowRoot!.querySelector(".letters")!;
    const elems = this.letterElems();
    if (idx < 0 || idx >= elems.length) {
      return;
    }
    parentElem.removeChild(elems[idx]);
  }

  handleKeyDown(elem: HTMLInputElement, event: KeyboardEvent): boolean {
    const elems = this.letterElems();
    const letterIdx = elems.indexOf(elem);
    if (letterIdx < 0) {
      throw new Error("Element not found: " + letterIdx);
    }

    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      let advance = false;
      if (this.isAlphabetic(event.key)) {
        elem.value = event.key.toLowerCase();
        advance = true;
      } else if (event.key === " ") {
        elem.value = "";
        advance = true;
      }
      // Ignore all other single keys like punctuation.

      if (advance) {
        this.lettersChanged();
        if (letterIdx + 1 >= elems.length) {
          this.addLetter();
        }
        this.focusIdx(letterIdx + 1);
      }
      return true;
    } else if (event.key === "Backspace" || event.key === "Delete") {
      if (elem.value === "" && elems.length > 1) {
        this.removeLetterAtIdx(letterIdx);
      } else {
        elem.value = "";
      }
      this.focusIdx(letterIdx - 1);
      this.lettersChanged();
      return true;
    } else if (event.key === "ArrowLeft") {
      this.focusIdx(letterIdx - 1);
      return true;
    } else if (event.key === "ArrowRight") {
      this.focusIdx(letterIdx + 1);
      return true;
    }
    return false;
  }

  lettersChanged(): void {
    let pattern = "";
    for (const elem of this.letterElems()) {
      pattern += elem.value || "_";
    }
    this.setAttribute("pattern", pattern);
  }

  focusIdx(idx: number): void {
    const elems = this.letterElems();
    if (idx < 0 || idx >= elems.length) {
      return;
    }
    elems[idx].focus();
    elems[idx].setSelectionRange(0, 1);
  }

  isAlphabetic(key: string): boolean {
    return key.length === 1 && ((key >= "a" && key <= "z") || (key >= "A" && key <= "Z"));
  }

  sendChangeEvent(): void {
    this.dispatchEvent(new Event("change"));
  }

  set pattern(value: string) {
    this.setAttribute("pattern", value);
  }
  get pattern(): string {
    return this.getAttribute("pattern") || "_______";
  }

  set valid(value: string) {
    this.setAttribute("valid", value);
  }
  get valid(): string {
    return this.getAttribute("valid") || "";
  }

  set required(value: string) {
    this.setAttribute("required", value);
  }
  get required(): string {
    return this.getAttribute("required") || "";
  }

  static get observedAttributes(): string[] {
    return ["pattern", "valid", "required"];
  }

  attributeChangedCallback(): void {
    if (this.shadowRoot) {
      this.updateLetters();
    }
    this.sendChangeEvent();
  }
}

class WordSolver extends HTMLElement {
  connectedCallback(): void {
    const solverTemplate = document.getElementById("word-solver") as HTMLTemplateElement;
    const solverNode = solverTemplate.content.cloneNode(true) as DocumentFragment;

    const wordInput = solverNode.querySelector<WordInput>("word-input")!;
    wordInput.addEventListener("change", () => {
      this.updateSolution();
    });

    this.update(solverNode);

    const shadow = this.attachShadow({ mode: "open" });
    shadow.append(solverNode);

    this.updateSolution();
  }

  set wordcount(value: string) {
    this.setAttribute("wordcount", value);
  }
  get wordcount(): string {
    return this.getAttribute("wordcount") ?? String(solver.wordCount());
  }

  updateSolution(): void {
    const wordInput = this.shadowRoot!.querySelector<WordInput>("word-input")!;
    const solutions = solver.solve(wordInput.pattern, wordInput.valid, wordInput.required);
    this.setSolutions(solutions);
  }

  setSolutions(solutions: string[]): void {
    const solutionsElem = this.shadowRoot!.querySelector(".solutions")!;
    const items: HTMLSpanElement[] = [];
    for (const word of solutions) {
      const wordElem = document.createElement("span");
      wordElem.classList.add("word");
      wordElem.innerText = word;
      items.push(wordElem);
    }
    solutionsElem.replaceChildren(...items);
  }

  static get observedAttributes(): string[] {
    return ["wordcount"];
  }

  attributeChangedCallback(): void {
    if (this.shadowRoot) {
      this.update(this.shadowRoot);
    }
  }

  update(root: ParentNode): void {
    const countElem = root.querySelector<HTMLSpanElement>(".word-count")!;
    countElem.innerText = `${this.wordcount}`;
  }
}

customElements.define("word-input", WordInput);
customElements.define("word-solver", WordSolver);
