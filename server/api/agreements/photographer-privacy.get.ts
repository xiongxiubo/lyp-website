import { createError } from "h3";
import type { PhotographerPrivacyPolicy } from "../../../shared/types/agreement";
import { parsePhotographerPrivacy, photographerPrivacyType } from "../../utils/photographer-privacy";

const publicApiBaseUrl = "https://lvyipai.aiyaopai.com/api/v1";

export default defineEventHandler(async (event): Promise<PhotographerPrivacyPolicy> => {
  const { agreementApiBaseUrl } = useRuntimeConfig(event);
  const baseUrl = (agreementApiBaseUrl.trim() || publicApiBaseUrl).replace(/\/+$/, "");

  try {
    const response = await $fetch<unknown>(`${baseUrl}/agreements/current`, {
      query: { types: photographerPrivacyType },
      timeout: 5_000,
      retry: 0,
    });
    return parsePhotographerPrivacy(response);
  } catch {
    throw createError({ statusCode: 503, message: "暂时无法加载隐私政策" });
  }
});
