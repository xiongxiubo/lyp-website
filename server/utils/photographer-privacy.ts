import type { AgreementContentNode, PhotographerPrivacyPolicy } from "../../shared/types/agreement";

export const photographerPrivacyType = "photographer_privacy";

const markTags = new Map<string, "strong" | "em" | "u">([
  ["bold", "strong"],
  ["italic", "em"],
  ["underline", "u"],
]);

function invalidPolicy(): never {
  throw new Error("摄影师隐私政策数据无效");
}

function readObject(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) invalidPolicy();
  return value as Record<string, unknown>;
}

function readArray(value: unknown): unknown[] {
  if (!Array.isArray(value)) invalidPolicy();
  return value;
}

function readText(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) invalidPolicy();
  return value;
}

function parseInline(value: unknown): AgreementContentNode {
  const node = readObject(value);
  if (node.type === "hardBreak") return { tag: "br" };
  if (node.type !== "text" || typeof node.text !== "string" || !node.text.length) invalidPolicy();

  return readArray(node.marks ?? []).reduceRight<AgreementContentNode>((child, value) => {
    const { type } = readObject(value);
    const tag = typeof type === "string" ? markTags.get(type) : undefined;
    if (!tag) invalidPolicy();
    return { tag, children: [child] };
  }, node.text);
}

function parseBlocks(value: unknown, depth: number): AgreementContentNode[] {
  const blocks = readArray(value);
  // The upstream schema counts the document root as depth 1.
  if (depth > 8 || !blocks.length) invalidPolicy();
  return blocks.map((value) => parseBlock(value, depth));
}

function parseBlock(value: unknown, depth: number): AgreementContentNode {
  const node = readObject(value);
  switch (node.type) {
    case "paragraph":
      return { tag: "p", children: readArray(node.content ?? []).map(parseInline) };
    case "heading": {
      const { level } = readObject(node.attrs);
      if (level !== 2 && level !== 3) invalidPolicy();
      return { tag: level === 2 ? "h2" : "h3", children: readArray(node.content ?? []).map(parseInline) };
    }
    case "blockquote":
      return { tag: "blockquote", children: parseBlocks(node.content, depth + 1) };
    case "bulletList":
    case "orderedList": {
      const items = readArray(node.content);
      if (!items.length) invalidPolicy();
      const children = items.map((value): AgreementContentNode => {
        const item = readObject(value);
        if (item.type !== "listItem") invalidPolicy();
        return { tag: "li", children: parseBlocks(item.content, depth + 2) };
      });
      if (node.type === "bulletList") return { tag: "ul", children };
      const { start } = readObject(node.attrs);
      if (typeof start !== "number" || !Number.isInteger(start) || start < 1) invalidPolicy();
      return { tag: "ol", start, children };
    }
    default:
      return invalidPolicy();
  }
}

function hasVisibleText(node: AgreementContentNode): boolean {
  if (typeof node === "string") return Boolean(node.trim());
  return node.tag !== "br" && node.children.some(hasVisibleText);
}

export function parsePhotographerPrivacy(response: unknown): PhotographerPrivacyPolicy {
  const envelope = readObject(response);
  if (envelope.code !== 0) invalidPolicy();

  const items = readArray(readObject(envelope.data).items);
  const policy = items.map(readObject).find((item) => (
    item.type === photographerPrivacyType && item.status === "published"
  ));
  if (!policy) invalidPolicy();

  const title = readText(policy.title);
  const versionLabel = readText(policy.version_label);
  const publishedAt = readText(policy.published_at);
  if (!Number.isFinite(Date.parse(publishedAt))) invalidPolicy();

  const richText = readObject(policy.content);
  const document = readObject(richText.document);
  if (richText.schema_version !== 1 || document.type !== "doc") invalidPolicy();
  const content = parseBlocks(document.content, 2);
  if (!content.some(hasVisibleText)) invalidPolicy();

  return { title, versionLabel, publishedAt, content };
}
