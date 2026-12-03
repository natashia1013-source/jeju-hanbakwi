export type ChatCard = {
  kind: "myth" | "spot" | "package";
  id: string;
  title: string;
  summary: string;
  url: string;
};

export type ChatDay = { day: number; spots: ChatCard[] };
export type ChatPackage = ChatCard & { theme: string; itinerary: ChatDay[] };
export type ChatReply = { answer: string; cards: ChatCard[]; itinerary: ChatDay[] };
export type ChatTurn = { question: string; reply: ChatReply };
export type ChatMessage = { role: "user" | "assistant"; text: string };

export function chatMessages(turns: ChatTurn[], question: string): ChatMessage[] {
  return [
    ...turns.slice(-4).flatMap<ChatMessage>(({ question, reply }) => [
      { role: "user", text: question },
      { role: "assistant", text: reply.answer },
    ]),
    { role: "user", text: question.trim() },
  ];
}
