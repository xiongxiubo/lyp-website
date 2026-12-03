<script setup lang="ts">
import type { PhotographerPrivacyPolicy } from "#shared/types/agreement";
import { photographerPrivacy } from "~/data/site";

usePageMeta(photographerPrivacy.label, "查看旅艺拍摄影师端当前发布的隐私政策。");

const { data: policy } = await useFetch<PhotographerPrivacyPolicy>(
  "/api/agreements/photographer-privacy",
  { cache: "no-store", retry: 0 },
);

if (!policy.value) setResponseStatus(503);

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  dateStyle: "long",
  timeZone: "Asia/Shanghai",
});
const publishedDate = computed(() => (
  policy.value ? dateFormatter.format(new Date(policy.value.publishedAt)) : ""
));
</script>

<template>
  <div class="container privacy-page">
    <header class="privacy-heading">
      <h1 id="photographer-privacy-title">{{ policy?.title ?? photographerPrivacy.label }}</h1>
      <p v-if="policy" class="privacy-meta">
        <span>版本 {{ policy.versionLabel }}</span>
        <span>发布日期 <time :datetime="policy.publishedAt">{{ publishedDate }}</time></span>
      </p>
    </header>

    <article
      v-if="policy"
      id="photographer-privacy-content"
      class="privacy-document"
      aria-labelledby="photographer-privacy-title"
    >
      <AgreementRichText :nodes="policy.content" />
    </article>
    <div v-else class="privacy-error">
      <p>暂时无法加载隐私政策</p>
      <a :href="photographerPrivacy.to">重试</a>
    </div>
  </div>
</template>

<style scoped>
.privacy-page {
  max-width: 760px;
  padding-block: clamp(2.75rem, 7vw, 6rem);
  overflow-wrap: anywhere;
}

.privacy-heading {
  padding-bottom: 1.5rem;
  margin-bottom: 1.75rem;
  border-bottom: 1px solid var(--line);
}

.privacy-heading::before {
  display: block;
  width: 2.5rem;
  height: 3px;
  margin-bottom: 1.15rem;
  background: var(--brand);
  content: "";
}

.privacy-heading h1 {
  font-family: var(--display-font);
  font-size: clamp(1.75rem, 4vw, 2.625rem);
}

.privacy-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  margin-top: 0.75rem;
  color: var(--muted);
  font-size: 0.875rem;
}

.privacy-document {
  font-size: 1rem;
  line-height: 1.9;
}

.privacy-document :deep(p),
.privacy-document :deep(h2),
.privacy-document :deep(h3) {
  white-space: pre-wrap;
}

.privacy-document :deep(p) {
  margin-bottom: 0.875rem;
}

.privacy-document :deep(h2) {
  margin-block: 1.75rem 0.625rem;
  font-size: 1.375rem;
  letter-spacing: normal;
}

.privacy-document :deep(h3) {
  margin-block: 1.25rem 0.5rem;
  font-size: 1.125rem;
}

.privacy-document :deep(ol),
.privacy-document :deep(ul) {
  margin-block: 0.625rem 1rem;
  padding-inline-start: 1.65em;
}

.privacy-document :deep(blockquote) {
  margin: 1rem 0;
  padding: 0.75rem 1rem;
  border-inline-start: 3px solid var(--line);
  background: var(--surface);
}

.privacy-document :deep(li > :last-child),
.privacy-document :deep(blockquote > :last-child) {
  margin-bottom: 0;
}

.privacy-error {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

.privacy-error a {
  color: var(--el-color-primary-dark-2);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
</style>
