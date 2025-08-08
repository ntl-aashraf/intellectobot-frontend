import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import "highlight.js/styles/atom-one-dark.css";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatProps {
  chatList: ChatMessage[];
  reply?: string;
  generatingResponse?: boolean;
}

const Chat: React.FC<ChatProps> = ({ chatList, reply, generatingResponse }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const checkIfAtBottom = () => {
    const el = containerRef.current;
    if (!el) return false;
    const threshold = 150;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    return distanceFromBottom < threshold;
  };

  const handleScroll = () => {
    if (containerRef.current) {
      setIsAtBottom(checkIfAtBottom());
    }
  };

  useEffect(() => {
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatList, reply]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }
    return () => {
      container?.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="w-full max-w-screen md:px-4">
      <div
        ref={containerRef}
        className="chatContainer overflow-x-hidden flex flex-col gap-3 overflow-y-auto md:pr-2 max-h-screen"
      >
        {chatList.map((message, index) => {
          const isUser = message.role === "user";
          return (
            <div
              key={index}
              className={`w-full md:w-[80%] m-auto flex ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`${
                  isUser ? "bg-accent p-3 mr-2 md:mr-0" : ""
                } w-fit max-w-[90%] md:p-3 rounded-2xl break-words overflow-x-auto`}
              >
                {isUser ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <div className="prose prose-sm max-w-full m-auto w-full pl-4">
                    <ReactMarkdown
                      rehypePlugins={[rehypeHighlight]}
                      remarkPlugins={[remarkGfm]}
                      components={markdownComponents}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Assistant streaming reply */}
        {generatingResponse && (
          <div className="w-full md:w-[80%] m-auto flex">
            <div className="w-fit max-w-[90%] md:p-3 rounded-2xl break-words overflow-x-auto">
              <div className="prose prose-sm max-w-full m-auto w-full pl-4">
                <ReactMarkdown
                  rehypePlugins={[rehypeHighlight]}
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {reply}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {generatingResponse && (
          <div className="w-full md:w-[80%] m-auto flex justify-start">
            <div className="p-3 rounded-2xl flex items-center space-x-1">
              <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full" />
              <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full delay-100" />
              <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full delay-200" />
            </div>
          </div>
        )}

        {/* Scroll to bottom anchor */}
        <div ref={bottomRef} className="h-1" />
      </div>
    </div>
  );
};

const markdownComponents = {
  pre(props: any) {
    return (
      <pre
        className="!my-8 !md:px-3 !md:py-2 border text-sm rounded-lg overflow-x-auto max-w-full"
        {...props}
      />
    );
  },
  code({ inline, className, children, ...props }: any) {
    return inline ? (
      <code className="px-1 py-0.5 rounded text-sm" {...props}>
        {children}
      </code>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
  p: ({ children }: any) => (
    <p className="my-2 text-base leading-relaxed">{children}</p>
  ),
  ul: ({ children }: any) => (
    <ul className="list-disc pl-6 my-2">{children}</ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal pl-6 my-2">{children}</ol>
  ),
  li: ({ children }: any) => <li className="mb-1">{children}</li>,
  h1: ({ children }: any) => (
    <h1 className="text-2xl font-bold my-4">{children}</h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-xl font-semibold my-3">{children}</h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-lg font-semibold my-3">{children}</h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="text-lg font-semibold my-3">{children}</h4>
  ),
  h5: ({ children }: any) => (
    <h5 className="text-lg font-semibold my-3">{children}</h5>
  ),
  h6: ({ children }: any) => (
    <h6 className="text-lg font-semibold my-5">{children}</h6>
  ),
  hr: () => <hr className="bg-gray-600 my-3" />,
};

export default Chat;
