import type { Metadata } from "next";
import { pageMetadata as basePageMetadata } from "./seo";

/**
 * pageMetadata from ./seo, plus `absoluteTitle` for pages whose title should
 * not get the "%s | Eigensu" template from the root layout.
 */
export function pageMetadata(args: { title: string; description: string; path: string; absoluteTitle?: boolean }): Metadata {
  const { absoluteTitle, ...rest } = args;
  const meta = basePageMetadata(rest);
  return absoluteTitle ? { ...meta, title: { absolute: rest.title } } : meta;
}
