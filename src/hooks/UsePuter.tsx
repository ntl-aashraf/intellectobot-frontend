"use client";

import React, { useEffect, useState, useCallback } from "react";

interface MessageInterface {
  role: string;
  content: string;
}

interface PuterParams {
  prompt: MessageInterface[];
  options?: {
    model?: string;
    stream?: boolean;
    temperature?: number;
  };
  messages?: MessageInterface[];
}

export const usePuter = (): {
  chat: (params: PuterParams) => AsyncGenerator<string>;
  print: (result: any) => void;
  isReady: boolean;
} => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (
        typeof window !== "undefined" &&
        window.puter?.ai?.chat &&
        window.puter?.print
      ) {
        setIsReady(true);
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, []);

  const chat = useCallback(
    async function* (params: PuterParams): AsyncGenerator<string> {
      if (!isReady) throw new Error("Intellectobot is not ready yet!");
      const { prompt, options, messages } = params;
      const fullOptions = {
        ...options,
        stream: true,
        testMode: true,
      };
      const response = await window.puter.ai.chat(
        prompt,
        fullOptions,
        messages
      );
      for await (const part of response) {
        yield part?.text || "";
      }
    },
    [isReady]
  );

  const print = useCallback(
    (result: any) => {
      if (!isReady) throw new Error("Intellectobot not ready yet!");
      return window.puter.print(result);
    },
    [isReady]
  );

  return { chat, print, isReady };
};
