"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useParams } from "next/navigation";
import { ChatItinerary } from "@/components/ChatResults";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { useAsync } from "@/hooks/useAsync";
import { getChatPackage } from "@/lib/api";
import { CHAT } from "@/lib/brand";

export default function ChatPackagePage() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(() => getChatPackage(id), [id]);
  const { loading, data, error, status, reload } = useAsync(load);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/guide" className="text-sm font-semibold text-primary">{CHAT.back}</Link>
      {loading && <Loading />}
      {status === 404 ? <Empty title={CHAT.noPackage} /> : error && <ErrorBox message={error} onRetry={reload} />}
      {data && (
        <>
          <p className="font-semibold text-primary">{CHAT.kinds.package}</p>
          <h1 className="text-3xl font-extrabold">{data.title}</h1>
          <p>{data.summary}</p>
          <p className="text-muted">{data.theme} · {CHAT.price}</p>
          <ChatItinerary days={data.itinerary} />
        </>
      )}
    </div>
  );
}
