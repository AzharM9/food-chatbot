"use client"

import { cn } from "@/lib/utils"
import { User } from "lucide-react"
import Image from "next/image"

interface ChatMessageProps {
  role: "user" | "assistant"
  content: string
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "user"

  return (
    <div
      className={cn(
        "flex gap-3 p-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {isUser ? (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary border-2 border-secondary">
          <User className="h-5 w-5 text-secondary-foreground" />
        </div>
      ) : (
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-primary bg-muted">
          <Image
            src="/images/chef-mascot.jpg"
            alt="Foody Bot"
            fill
            className="object-cover"
          />
        </div>
      )}
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-card border-2 border-border text-foreground"
        )}
      >
        {content}
      </div>
    </div>
  )
}
