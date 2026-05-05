"use client"

import { useState, useRef, useEffect } from "react"
import { ChatMessage } from "@/components/chat-message"
import { ChatInput } from "@/components/chat-input"
import { ThemeToggle } from "@/components/theme-toggle"
import { ScrollArea } from "@/components/ui/scroll-area"
import Image from "next/image"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

const initialMessages: Message[] = []

// Configure your Express.js backend URL here
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

const foodImages = [
  { src: "/images/pizza.jpg", alt: "Pizza" },
  { src: "/images/burger.jpg", alt: "Burger" },
  { src: "/images/icecream.jpg", alt: "Es Krim" },
  { src: "/images/donut.jpg", alt: "Donut" },
  { src: "/images/apple.jpg", alt: "Apel" },
]

const suggestedQuestions = [
  "Makanan apa yang sehat?",
  "Kenapa harus makan sayur?",
  "Buah apa yang enak?",
  "Berapa kali makan sehari?",
]

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isTyping])

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
    }

    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: content,
          history: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get response from server")
      }

      const data = await response.json()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response || data.message || "Maaf, aku tidak mengerti. Coba tanya lagi ya!",
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Error sending message:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Maaf, ada masalah koneksi. Pastikan server backend sudah berjalan ya!",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-4 py-3 bg-card">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-primary bg-muted">
            <Image
              src="/images/chef-mascot.jpg"
              alt="Foody Bot"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Foody Bot</h1>
            <p className="text-xs text-muted-foreground">Teman Belajar Makanan Sehat</p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8">
              {/* Welcome Section with Mascot */}
              <div className="mb-6 text-center">
                <div className="relative mx-auto mb-4 h-32 w-32 overflow-hidden rounded-full border-4 border-primary bg-muted shadow-lg">
                  <Image
                    src="/images/chef-mascot.jpg"
                    alt="Foody Bot Mascot"
                    fill
                    className="object-cover"
                  />
                </div>
                <h2 className="mb-2 text-2xl font-bold text-foreground">
                  Halo Teman-teman!
                </h2>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Aku Foody Bot! Yuk belajar tentang makanan sehat bersama-sama!
                </p>
              </div>

              {/* Food Images Carousel */}
              <div className="mb-6 w-full">
                <p className="mb-3 text-center text-sm font-semibold text-muted-foreground">
                  Makanan favoritmu apa?
                </p>
                <div className="flex justify-center gap-3 overflow-x-auto pb-2">
                  {foodImages.map((food, index) => (
                    <div
                      key={index}
                      className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border-2 border-border bg-card shadow-md transition-transform hover:scale-105 hover:border-primary"
                    >
                      <Image
                        src={food.src}
                        alt={food.alt}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Questions */}
              <div className="w-full max-w-md">
                <p className="mb-3 text-center text-sm font-semibold text-muted-foreground">
                  Coba tanya aku:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {suggestedQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleSend(question)}
                      className="rounded-xl border-2 border-border bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary hover:bg-muted hover:shadow-md"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-4">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  role={message.role}
                  content={message.content}
                />
              ))}
              {isTyping && (
                <div className="flex gap-3 p-4">
                  <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border-2 border-primary bg-muted">
                    <Image
                      src="/images/chef-mascot.jpg"
                      alt="Foody Bot"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-3">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-border bg-card p-4">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={handleSend} disabled={isTyping} placeholder="Tanya Foody Bot tentang makanan..." />
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Yuk belajar makanan sehat bersama Foody Bot!
          </p>
        </div>
      </div>
    </div>
  )
}
