import { describe, expect, it } from "vitest";
import { chatMessages, type ChatTurn } from "./chat";

describe("챗봇 대화 이력", () => {
  it("최근 네 왕복만 순서대로 보내고 새 질문의 공백을 지운다", () => {
    const turns: ChatTurn[] = Array.from({ length: 6 }, (_, index) => ({
      question: `${index}번째 질문`,
      reply: { answer: `${index}번째 답변`, cards: [], itinerary: [] },
    }));
    const messages = chatMessages(turns, "  이제 2일로 바꿔 줘  ");
    expect(messages).toHaveLength(9);
    expect(messages[0]).toEqual({ role: "user", text: "2번째 질문" });
    expect(messages[7]).toEqual({ role: "assistant", text: "5번째 답변" });
    expect(messages[8]).toEqual({ role: "user", text: "이제 2일로 바꿔 줘" });
  });
});
