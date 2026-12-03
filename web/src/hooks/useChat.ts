"use client";

import { useRef, useState } from "react";
import { isKeyShape } from "@/lib/aiKey";
import { ApiError, errorMessage, sendChat } from "@/lib/api";
import { CHAT } from "@/lib/brand";
import { chatMessages, type ChatTurn } from "@/lib/chat";

export function useChat(token: string) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [needsKey, setNeedsKey] = useState(false);
  const inFlight = useRef(false);

  async function send(question: string, key: string) {
    const text = question.trim();
    if (!text || inFlight.current) return false;
    const trimmedKey = key.trim();
    if (trimmedKey && !isKeyShape(trimmedKey)) {
      setError(CHAT.invalidKey);
      return false;
    }
    inFlight.current = true;
    setPending(text);
    setError("");
    try {
      const reply = await sendChat(chatMessages(turns, text), token, trimmedKey);
      setTurns((previous) => [...previous, { question: text, reply }]);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 402) setNeedsKey(true);
      setError(errorMessage(error));
      return false;
    } finally {
      inFlight.current = false;
      setPending("");
    }
  }

  return { turns, pending, error, needsKey, send };
}
