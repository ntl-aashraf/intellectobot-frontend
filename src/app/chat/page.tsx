"use client";
// import React, { useEffect, useState } from "react";
import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ui/ProtectedRoute";
import Dashboard from "@/layouts/Dashboard";
import { toast } from "sonner";
import { usePuter } from "@/hooks/UsePuter";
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

interface MessagesInterface {
  role: string;
  content: string;
}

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

const Page = () => {
  const { chat, isReady } = usePuter();

  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [isLoading, setIsLoading] = useState(false); // for button disable
  const [chatList, setChatList] = useState<MessagesInterface[]>([]); // persistent conversation

  const streamChat = async (
    prompt: string,
    model: string,
    messages: MessagesInterface[] = []
  ) => {
    try {
      if (!isReady || !prompt || !model) return;

      const target = document.getElementById("promptInput");
      if (target) {
        target.style.height = "auto";
      }

      setReply("");
      setIsLoading(true);

      const response = chat({
        prompt,
        options: {
          model,
          temperature: 0.7,
          stream: true,
        },
        messages,
      });

      let streamedReply = "";

      for await (const part of response) {
        streamedReply += part;
        setReply((prev) => prev + part);
      }

      // Save assistant's response to chat list
      setChatList((prev) => [
        ...prev,
        { role: "assistant", content: streamedReply },
      ]);
    } catch (error) {
      console.error("Streaming error:", error);
      toast.error("Failed to get response from Puter AI.");
    } finally {
      setIsLoading(false);
    }
  };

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

    streamChat(prompt, model, [...chatList, { role: "user", content: prompt }]);
    setPrompt(""); // clear textarea after submit
  };

  useEffect(() => {
    if (isReady && prompt && model) {
      // optional: auto-send prompt if desired
    }
  }, [isReady]);

  useEffect(() => {
    console.log(chatList);
  }, [chatList]);

  return (
    <ProtectedRoute>
      <Dashboard>
        <main className="flex flex-col h-[calc(100vh-70px)] max-h-screen overflow-hidden md:w-[80%] m-auto px-4 pt-4">
          {/* Response display */}
          <section className="flex-1 max-h-[70vh] overflow-y-auto px-8 rounded text-base leading-relaxed">
            <Chat
              chatList={chatList}
              reply={reply}
              generatingResponse={isLoading}
            />
          </section>

          {/* Prompt & Model */}

          <div className="">
            <section className="sticky bottom-8 bg-background w-full flex flex-col items-center justify-center md:flex-row gap-4 px-8">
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

export default Page;
