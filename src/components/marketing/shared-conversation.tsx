"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, Bot, User } from "lucide-react";
import Link from "next/link";
import { RichText } from "@/components/content/rich-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormat, useL } from "@/i18n";
import { apiClient } from "@/lib/api/client";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { isRemote } from "@/services/core/remote";
import { Section } from "./sections";

interface SharedMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  citations: { bookTitle: string; chapterTitle?: string; page?: number }[];
}
interface SharedChat {
  title: string;
  sharedBy?: string;
  createdAt: string;
  messages: SharedMessage[];
}

/** Read-only view of a tutor conversation a student shared by link (`GET /shared/:linkId`). */
export function SharedConversation({ linkId }: { linkId: string }) {
  const l = useL();
  const f = useFormat();
  const chat = useQuery({
    queryKey: ["shared-conversation", linkId],
    enabled: isRemote(),
    retry: false,
    queryFn: async () => (await apiClient.get<{ data: SharedChat }>(`/shared/${encodeURIComponent(linkId)}`, { skipAuth: true })).data,
  });

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/" className="font-bold text-primary">{siteConfig.name}</Link>
          <Button size="sm" variant="outline" asChild>
            <Link href={ROUTES.login}>{l("লগইন", "Log in")}</Link>
          </Button>
        </div>
      </header>
    <Section>
      <div className="mx-auto max-w-3xl">
        {chat.isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        )}
        {(chat.isError || !isRemote()) && (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="font-medium">{l("কথোপকথনটি পাওয়া যায়নি", "Conversation not found")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{l("লিংকটি ভুল, অথবা শেয়ার বন্ধ করা হয়েছে।", "The link is wrong, or sharing has been turned off.")}</p>
            </CardContent>
          </Card>
        )}
        {chat.data && (
          <>
            <h1 className="text-2xl font-bold">{chat.data.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {l("AI টিউটর কথোপকথন", "AI tutor conversation")}
              {chat.data.sharedBy ? ` · ${chat.data.sharedBy}` : ""} · {f.date(chat.data.createdAt)}
            </p>
            <div className="mt-6 space-y-4">
              {chat.data.messages.map((m, i) => (
                <div key={i} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", m.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-primary")}>
                    {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
                  </span>
                  <div className={cn("min-w-0 max-w-[85%] rounded-2xl border px-4 py-3", m.role === "user" ? "bg-primary/5" : "bg-card")}>
                    <RichText>{m.content}</RichText>
                    {m.citations.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t pt-2 text-xs text-muted-foreground">
                        {m.citations.map((c, j) => (
                          <li key={j} className="flex items-center gap-1.5">
                            <BookOpen className="size-3.5 shrink-0" />
                            {c.bookTitle}
                            {c.chapterTitle ? ` · ${c.chapterTitle}` : ""}
                            {c.page ? ` · ${l("পৃষ্ঠা", "p.")} ${f.number(c.page)}` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">{l("AI ভুল করতে পারে — উৎস মিলিয়ে নাও।", "AI can make mistakes — check the sources.")}</p>
          </>
        )}
        <div className="mt-8 text-center">
          <Button asChild>
            <Link href={ROUTES.register}>{l("নিজে AI টিউটরকে প্রশ্ন করো", "Ask the AI tutor yourself")}</Link>
          </Button>
        </div>
      </div>
    </Section>
    </div>
  );
}
