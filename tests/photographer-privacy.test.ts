import { expect, test } from "bun:test";
import { parsePhotographerPrivacy } from "../server/utils/photographer-privacy";

const text = (text: string) => ({ type: "text", text });
const paragraph = (value: string) => ({ type: "paragraph", content: [text(value)] });

function publishedPolicy(blocks: unknown[] = [paragraph("旅艺拍摄影师端隐私政策正文")]) {
  return {
    type: "photographer_privacy",
    status: "published",
    title: "摄影师隐私政策",
    version_label: "v4",
    published_at: "2026-12-03T00:05:00+08:00",
    content: { schema_version: 1, document: { type: "doc", content: blocks } },
  };
}

function envelope(...items: unknown[]) {
  return { code: 0, data: { items } };
}

test("maps the published policy to display nodes without changing its text or structure", () => {
  const policy = publishedPolicy([
    { type: "heading", attrs: { level: 2 }, content: [text("信息的使用")] },
    {
      type: "paragraph",
      content: [
        text("第一行\n第二行"),
        { type: "hardBreak" },
        { ...text(" <示例> "), marks: [{ type: "bold" }, { type: "italic" }, { type: "underline" }] },
      ],
    },
    {
      type: "orderedList",
      attrs: { start: 3 },
      content: [{
        type: "listItem",
        content: [
          paragraph("第三项"),
          { type: "bulletList", content: [{ type: "listItem", content: [paragraph("补充说明")] }] },
        ],
      }],
    },
    { type: "blockquote", content: [paragraph("引用内容")] },
  ]);

  expect(parsePhotographerPrivacy(envelope({ ...policy, type: "miniapp_privacy" }, policy))).toEqual({
    title: policy.title,
    versionLabel: "v4",
    publishedAt: policy.published_at,
    content: [
      { tag: "h2", children: ["信息的使用"] },
      {
        tag: "p",
        children: [
          "第一行\n第二行",
          { tag: "br" },
          { tag: "strong", children: [{ tag: "em", children: [{ tag: "u", children: [" <示例> "] }] }] },
        ],
      },
      {
        tag: "ol",
        start: 3,
        children: [{
          tag: "li",
          children: [
            { tag: "p", children: ["第三项"] },
            { tag: "ul", children: [{ tag: "li", children: [{ tag: "p", children: ["补充说明"] }] }] },
          ],
        }],
      },
      { tag: "blockquote", children: [{ tag: "p", children: ["引用内容"] }] },
    ],
  });
});

test("rejects an unpublished, incomplete, or unsupported policy instead of showing a partial document", () => {
  const policy = publishedPolicy();
  for (const response of [
    null,
    { ...envelope(policy), code: 1 },
    envelope(),
    envelope({ ...policy, status: "draft" }),
    envelope({ ...policy, published_at: "invalid" }),
    envelope({ ...policy, content: { ...policy.content, schema_version: 2 } }),
    envelope(publishedPolicy([paragraph(" \n ")])),
    envelope(publishedPolicy([paragraph("可读段落"), { type: "unsupported" }])),
  ]) {
    expect(() => parsePhotographerPrivacy(response)).toThrow();
  }
});
