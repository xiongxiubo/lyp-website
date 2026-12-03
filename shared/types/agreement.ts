export type AgreementContentNode =
  | string
  | { tag: "br" }
  | {
      tag: "p" | "h2" | "h3" | "ol" | "ul" | "li" | "blockquote" | "strong" | "em" | "u";
      start?: number;
      children: AgreementContentNode[];
    };

export interface PhotographerPrivacyPolicy {
  title: string;
  versionLabel: string;
  publishedAt: string;
  content: AgreementContentNode[];
}
