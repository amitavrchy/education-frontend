import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/feedback/page-skeleton";
import { SharedConversation } from "@/components/marketing/shared-conversation";

export const metadata: Metadata = { title: "শেয়ার করা কথোপকথন", robots: { index: false } };

export default function Page({ params }: PageProps<"/shared/[linkId]">) {
  return <Suspense fallback={<PageSkeleton />}>{params.then(({ linkId }) => <SharedConversation linkId={linkId} />)}</Suspense>;
}
