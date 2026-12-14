import bash from "highlight.js/lib/languages/bash";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import { createLowlight } from "lowlight";
import { visit } from "unist-util-visit";
import type { Element, ElementContent, Root } from "hast";

const lowlight = createLowlight();

lowlight.register({ typescript, javascript, xml, bash });
lowlight.registerAlias({
  xml: ["html"],
  bash: ["shell", "sh", "terminal"],
});

export function rehypeHighlightPosts() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      const element = node as Element;
      if (element.tagName !== "code") return;

      const lang = languageOf(element);
      if (!lang) return;

      const className = Array.isArray(element.properties.className)
        ? element.properties.className.map(String)
        : [];
      if (!className.includes("hljs")) className.unshift("hljs");
      element.properties.className = className;

      let highlighted: Root;
      try {
        highlighted = lowlight.highlight(lang, textOf(element), {
          prefix: "hljs-",
        });
      } catch (error) {
        if (
          error instanceof Error &&
          /Unknown language/.test(error.message)
        ) {
          return;
        }
        throw error;
      }

      if (highlighted.children.length > 0) {
        element.children = highlighted.children as ElementContent[];
      }
    });
  };
}

function textOf(element: Element): string {
  return element.children
    .map((child) => (child.type === "text" ? child.value : ""))
    .join("");
}

function languageOf(element: Element): string | undefined {
  const className = element.properties.className;
  if (!Array.isArray(className)) return;
  for (const value of className.map(String)) {
    if (value === "no-highlight" || value === "nohighlight") return;
    if (value.startsWith("language-")) return value.slice("language-".length);
    if (value.startsWith("lang-")) return value.slice("lang-".length);
  }
}
