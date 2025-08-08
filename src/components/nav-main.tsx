"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { useChat } from "@/lib/useChat";

export function NavMain({
  items,
}: {
  items: {
    id: string;
    title: string;
    chatId: string;
  }[];
}) {
  const { setChatList } = useChat();
  const router = useRouter();

  function setupNewChat() {
    const chatId = uuidv4();
    setChatList([]);
    router.push(`/chat/${chatId}`);
  }

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Button
                onClick={setupNewChat}
                className="w-full my-3 flex items-center !no-underline bg-accent opacity-80 hover:opacity-100 justify-center gap-1 "
              >
                <span className="no-underline hover:underline underline-offset-8">
                  New Chat
                </span>
              </Button>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {items?.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton tooltip={item.title}>
                <Link
                  href={`/chat/${item.chatId}`}
                  className="!no-underline w-full"
                >
                  <span>
                    {item.title.length > 25
                      ? item.title.slice(0, 26) + "..."
                      : item.title}
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
