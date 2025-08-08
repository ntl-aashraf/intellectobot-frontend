"use client";

import React, { useEffect } from "react";
import ProtectedRoute from "@/components/ui/ProtectedRoute";
import Dashboard from "@/layouts/Dashboard";
import { toast } from "sonner";
import { useAuth } from "@/hooks/AuthContext";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Chat from "@/layouts/ChatLayout";
import { useRouter, useParams } from "next/navigation";
import { useChat } from "@/lib/useChat";

const models = [
  { label: "GPT 4o Mini", value: "gpt-4o-mini" },
  { label: "GPT 4o", value: "gpt-4o" },
  { label: "GT o1", value: "o1" },
  { label: "GPT o1 Mini", value: "o1-mini" },
  { label: "GPT 4.1", value: "gpt-4.1" },
  { label: "Claude Sonnet 4", value: "claude-sonnet-4" },
  { label: "Claude Opus 4", value: "claude-opus-4" },
  { label: "Claude 3.7 Sonnet", value: "claude-3-7-sonnet" },
  { label: "DeepSeek Chat", value: "deepseek-chat" },
  { label: "DeepSeek Reasoner", value: "deepseek-reasoner" },
  { label: "Gemini 2.0 Flash", value: "gemini-2.0-flash" },
  { label: "Mistral Large", value: "mistral-large-latest" },
  { label: "Codestral Latest", value: "codestral-latest" },
  { label: "Grok Beta", value: "grok-beta" },
];

const ChatPage = () => {
  const { user } = useAuth();
  const params = useParams();
  const chatId = params.id as string;

  const {
    prompt,
    setPrompt,
    streamChat,
    reply,
    chatList,
    setChatList,
    isReady,
    isLoading,
    model,
    setModel,
    currentChatId,
    setCurrentChatId,
    fetchSpecificChat,
  } = useChat();

  const router = useRouter();

  useEffect(() => {
    setChatList([]);

    // fetchSpecificChat(chatId);
  }, []);

  // Set the current chat ID when component mounts
  useEffect(() => {
    if (chatId[0] && chatId[0] !== currentChatId) {
      setCurrentChatId(chatId[0]);
    }
  }, [chatId, currentChatId, setCurrentChatId]);

  const handleSubmit = () => {
    if (!prompt.trim()) {
      toast.error("Prompt cannot be empty.");
      return;
    }

    if (!model) {
      toast.error("Please select a valid model.");
      return;
    }

    // Push user prompt to chat list
    setChatList((prev) => [...prev, { role: "user", content: prompt }]);

    const messages = [
      {
        role: "system",
        content:
          "You are a helpful AI assistant having knowledge about everything that user asks. You have to respond to the user queries very professionally and to the point according to what user has asked. Also, you have full access to the conversation history as sent to you and you have to respond in context of that conversation except when user asks any of the topic question. Also, don't mention in your responses that you've access to conversation history unless the user asks about it.",
      },
      ...chatList,
      {
        role: "user",
        content: prompt,
      },
    ];

    streamChat(messages, model, [
      ...chatList,
      { role: "user", content: prompt },
    ]);

    setPrompt(""); // clear textarea after submit
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <ProtectedRoute>
      <Dashboard>
        <main className="flex flex-col h-[calc(100vh-70px)] max-h-screen overflow-hidden m-auto pt-4">
          {/* Response display */}
          <section className="flex-1 max-h-[70vh] overflow-y-auto overflow-x-hidden rounded text-base leading-relaxed !w-full">
            {chatList.length > 0 ? (
              <Chat
                chatList={chatList}
                reply={reply}
                generatingResponse={isLoading}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full text-center px-4 py-8 space-y-4">
                <h1 className="flex flex-row items-start justify-center gap-3 font-semibold">
                  Hey {user?.username || "there"} 👋
                </h1>

                <h2 className="text-lg text-muted-foreground">
                  Ready to dive into something epic?
                </h2>

                <p className="text-sm text-gray-500 max-w-md">
                  Start a new conversation, ask a question, or explore ideas. I
                  am here to help you brainstorm, debug, plan, or dream big.
                </p>

                <div className="mt-4">
                  <span className="inline-block bg-accent px-4 py-2 rounded-full text-sm font-medium text-white animate-pulse">
                    Start typing to begin 🚀
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Prompt & Model */}
          <div className="">
            <section className="sticky bottom-8 bg-background w-full flex flex-col items-center justify-center md:flex-row gap-4 px-8 md:w-[80%] m-auto">
              <div className="flex flex-col gap-2 grow w-full">
                <textarea
                  className="w-full outline-none focus:border-gray-300 p-3 border border-gray-600 rounded resize-none overflow-hidden min-h-[70px] max-h-[200px] transition-all duration-150 ease-in-out text-sm"
                  placeholder="Enter your prompt..."
                  value={prompt}
                  id="promptInput"
                  onChange={(e) => {
                    setPrompt(e.target.value);
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = "auto";
                    target.style.height = `${Math.min(
                      target.scrollHeight,
                      200
                    )}px`;
                  }}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  disabled={isLoading}
                />
                <div className="flex flex-row items-center justify-end gap-2 w-full">
                  {/* select model */}
                  <Select
                    value={model}
                    onValueChange={(value) => setModel(value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select an AI Model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>AI Models</SelectLabel>
                        {models.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  {/* Ask Button */}
                  <button
                    onClick={handleSubmit}
                    className={`btn-sm px-6 py-2 rounded transition ${
                      isLoading
                        ? "bg-gray-400 cursor-not-allowed"
                        : "hover:bg-primary/90"
                    }`}
                    disabled={isLoading}
                  >
                    {isLoading ? "Generating..." : "Ask"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </Dashboard>
    </ProtectedRoute>
  );
};

export default ChatPage;
