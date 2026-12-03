import Link from "next/link";
import { CHAT } from "@/lib/brand";
import type { ChatCard, ChatDay } from "@/lib/chat";

export function ChatCards({ cards }: { cards: ChatCard[] }) {
  if (!cards.length) return null;
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {cards.map((card) => (
        <li key={`${card.kind}:${card.id}`} className="rounded-card border border-line bg-surface p-3">
          <p className="text-xs font-semibold text-muted">{CHAT.kinds[card.kind]}</p>
          <p className="font-semibold">{card.title}</p>
          <p className="text-sm text-muted">{card.summary}</p>
          {card.kind === "myth" ? (
            <a href={card.url} className="text-sm text-primary underline">{CHAT.source}</a>
          ) : (
            <Link href={card.url} className="text-sm text-primary underline">{CHAT.details} · {card.title}</Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ChatItinerary({ days }: { days: ChatDay[] }) {
  return (
    <ol className="grid gap-3">
      {days.map(({ day, spots }) => (
        <li key={day}>
          <p className="font-semibold">{CHAT.day(day)}</p>
          {spots.length ? <ChatCards cards={spots} /> : <p className="text-sm text-muted">{CHAT.noSpots}</p>}
        </li>
      ))}
    </ol>
  );
}
