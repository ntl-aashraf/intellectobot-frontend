"use client";
import React, {
  useState,
  useEffect,
  useContext,
  createContext,
  ReactNode,
  useRef,
} from "react";
import { usePuter } from "@/hooks/UsePuter";
import { toast } from "sonner";
import { useAuth } from "@/hooks/AuthContext";
import axios from "axios";

interface MessagesInterface {
  role: string;
  content: string;
}

interface chatContextType {
  prompt: string;
  setPrompt: (prompt: string) => void;
  streamChat: (
    messages: MessagesInterface[],
    model: string,
    chatHistory: MessagesInterface[]
  ) => Promise<void>;
  reply: string;
  isReady: boolean;
  chatList: MessagesInterface[];
  setChatList: (
    chatList:
      | MessagesInterface[]
      | ((prev: MessagesInterface[]) => MessagesInterface[])
  ) => void;
  isLoading: boolean;
  model: string;
  setModel: (model: string) => void;
  currentChatId: string | null;
  setCurrentChatId: (id: string | null) => void;
  fetchedChats: any[];
  refreshChatList: () => Promise<void>;
  renameChat: (chatId: string) => Promise<void>;
}

const chatContext = createContext<chatContextType | undefined>(undefined);

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_PATH || "http://localhost:3001/",
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await api.post("/api/auth/refresh");
        const newAccessToken = refreshResponse.data.accessToken;

        localStorage.setItem("accessToken", newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { chat, isReady } = usePuter();
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [isLoading, setIsLoading] = useState(false);
  const [chatList, setChatList] = useState<MessagesInterface[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string>("");
  const [fetchedChats, setFetchedChats] = useState([]);

  // Track which messages are from DB vs new messages
  const loadedMessagesCount = useRef(0);
  const isLoadingChat = useRef(false);

  // Only save new messages (not loaded from DB)
  useEffect(() => {
    if (chatList.length === 0 || isLoadingChat.current) {
      return;
    }

    // Only save messages that are beyond the loaded count
    if (chatList.length > loadedMessagesCount.current) {
      const newMessages = chatList.slice(loadedMessagesCount.current);

      // Save each new message
      newMessages.forEach(async (message) => {
        console.log("Saving new message:", message);
        await saveChat(message, currentChatId);
      });

      // Update loaded count
      loadedMessagesCount.current = chatList.length;
    }
  }, [chatList, currentChatId]);

  useEffect(() => {
    if (!user) {
      console.log("user not found");
      return;
    }

    fetchAllChatsOfSpecificUser();
  }, [user]);

  useEffect(() => {
    if (currentChatId) {
      fetchSpecificChat(currentChatId);
    } else {
      // Reset for new chat
      setChatList([]);
      loadedMessagesCount.current = 0;
    }
  }, [currentChatId]);

  const saveChat = async (chatObj: MessagesInterface, chatId: string) => {
    if (!chatId) return;

    const { role, content } = chatObj;
    const userId = user?.id;

    try {
      const response = await api.post("/api/chat/save", {
        chatId,
        userId,
        role,
        content,
      });
      console.log("Chat saved:", response.data);

      // If this is the first assistant response (after user's first message), generate a title
      if (loadedMessagesCount.current === 2 && role === "assistant") {
        await renameChat(chatId);
      }

      // If this was the first message of a new chat, refresh the sidebar
      if (loadedMessagesCount.current === 1) {
        await refreshChatList();
      }
    } catch (err) {
      console.log("Error saving chat:", err);
    }
  };

  const renameChat = async (chatId: string) => {
    if (!chatId || !isReady) return;

    try {
      console.log("Generating chat title...");

      // Create a prompt to generate a title based on the conversation
      const titlePrompt = [
        {
          role: "system",
          content: `Based on the following conversation, generate a short, descriptive title (maximum 50 characters). The title should capture the main topic or question. Respond with only the title, no quotes or additional text.

Conversation:
${chatList.map((msg) => `${msg.role}: ${msg.content}`).join("\n")}`,
        },
      ];

      // Use the streaming chat to generate title
      const response = chat({
        prompt: titlePrompt,
        options: {
          model: model,
          temperature: 0.3, // Lower temperature for more consistent titles
          stream: true,
        },
        messages: [],
      });

      let generatedTitle = "";

      // Collect the streamed response
      for await (const part of response) {
        generatedTitle += part;
      }

      // Clean up the title
      generatedTitle = generatedTitle.trim().replace(/^["']|["']$/g, ""); // Remove quotes
      generatedTitle = generatedTitle.substring(0, 50); // Ensure max 50 chars

      if (generatedTitle) {
        // Send the rename request to your backend
        const renameResponse = await api.put(`/api/chat/${chatId}/rename`, {
          title: generatedTitle,
        });

        console.log("Chat renamed to:", generatedTitle);
        console.log("Chat renamed response:", renameResponse);

        // Refresh the chat list to show the new title
        await refreshChatList();
      }
    } catch (err) {
      console.log("Error generating chat title:", err);
      // Don't show error to user as this is not critical
    }
  };

  const streamChat = async (
    messages: MessagesInterface[],
    selectedModel: string,
    chatHistory: MessagesInterface[] = []
  ) => {
    try {
      if (!isReady || !messages || !selectedModel) return;

      const target = document.getElementById("promptInput");
      if (target) {
        target.style.height = "auto";
      }

      setReply("");
      setIsLoading(true);

      const response = chat({
        prompt: messages,
        options: {
          model: selectedModel,
          temperature: 0.7,
          stream: true,
        },
        messages: chatHistory,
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

  const fetchAllChatsOfSpecificUser = async () => {
    console.log("fetching all chats");
    try {
      const response = await api.get("/api/chat/fetchAllChatsOfSpecificUser");
      setFetchedChats(response.data);
      console.log("All chats fetched:", response.data);
    } catch (err) {
      console.log("Error fetching chats:", err);
    }
  };

  const refreshChatList = async () => {
    await fetchAllChatsOfSpecificUser();
  };

  const fetchSpecificChat = async (chatId: string) => {
    if (!chatId) return;

    isLoadingChat.current = true;
    setIsLoading(true);

    try {
      const response = await api.get(`/api/chat/${chatId}`);
      const loadedMessages = response.data || [];

      setChatList(loadedMessages);
      loadedMessagesCount.current = loadedMessages.length;

      console.log("Specific chat loaded:", loadedMessages);
    } catch (err) {
      console.log("Error fetching specific chat:", err);
    } finally {
      setIsLoading(false);
      isLoadingChat.current = false;
    }
  };

  const values = {
    prompt,
    setPrompt,
    reply,
    chatList,
    streamChat,
    isReady,
    setChatList,
    isLoading,
    model,
    setModel,
    currentChatId,
    setCurrentChatId,
    fetchedChats,
    refreshChatList,
    renameChat,
  };

  return <chatContext.Provider value={values}>{children}</chatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(chatContext);

  if (context === undefined) {
    throw new Error("useChat must be used within chat provider");
  }

  return context;
};
