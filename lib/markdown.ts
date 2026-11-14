import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";

import { CONFIRM_RE, showConfirms } from "@/lib/confirm";

type Node = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

function rehypeConfirm() {
  return (tree: Node) => {
    const show = showConfirms();
    const visit = (node: Node) => {
      if (!node.children) return;
      const out: Node[] = [];
      for (const child of node.children) {
        if (child.type === "text" && child.value && CONFIRM_RE.test(child.value)) {
          const re = new RegExp(CONFIRM_RE.source, "g");
          const rest = child.value;
          let m: RegExpExecArray | null;
          let last = 0;
          while ((m = re.exec(rest))) {
            if (m.index > last) out.push({ type: "text", value: rest.slice(last, m.index) });
            if (show) {
              out.push({
                type: "element",
                tagName: "mark",
                properties: { className: ["confirm"] },
                children: [{ type: "text", value: `CONFIRM${m[1]}` }],
              });
            }
            last = m.index + m[0].length;
          }
          if (last < rest.length) out.push({ type: "text", value: rest.slice(last) });
        } else {
          visit(child);
          out.push(child);
        }
      }
      node.children = out;
    };
    visit(tree);
  };
}

function rehypeExternal() {
  return (tree: Node) => {
    const visit = (node: Node) => {
      if (
        node.type === "element" &&
        node.tagName === "a" &&
        typeof node.properties?.href === "string" &&
        /^https?:\/\//.test(node.properties.href as string) &&
        !(node.properties.href as string).includes("pristinepoliklinic.com")
      ) {
        node.properties.target = "_blank";
        node.properties.rel = "noopener";
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeConfirm)
  .use(rehypeSlug)
  .use(rehypeExternal)
  .use(rehypeStringify);

export function renderMarkdown(md: string): string {
  return String(processor.processSync(md));
}
