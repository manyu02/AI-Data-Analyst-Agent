import { useState, useRef, useEffect, useCallback } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/chat/AppSidebar";
import { ChatInput } from "@/components/chat/ChatInput";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { useToast } from "@/hooks/use-toast";
import {
  type ChatSession,
  type ChatMessage as ChatMessageType,
  sendChatMessage,
  createNewSession,
  generateSessionTitle,
} from "@/lib/chat-service";

const Index = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => [createNewSession()]);
  const [activeSessionId, setActiveSessionId] = useState(sessions[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  }, []);

  const updateSession = useCallback(
    (sessionId: string, updater: (s: ChatSession) => ChatSession) => {
      setSessions((prev) => prev.map((s) => (s.id === sessionId ? updater(s) : s)));
    },
    []
  );

  const handleSend = useCallback(
    async (input: string) => {
      const userMsg: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "user",
        content: input,
      };

      const loadingMsg: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        isLoading: true,
      };

      const currentSession = sessions.find((s) => s.id === activeSessionId)!;
      const isFirst = currentSession.messages.length === 0;

      updateSession(activeSessionId, (s) => ({
        ...s,
        title: isFirst ? generateSessionTitle(input) : s.title,
        messages: [...s.messages, userMsg, loadingMsg],
      }));

      setIsLoading(true);
      scrollToBottom();

      try {
        const history = [
          ...currentSession.messages
            .filter((m) => !m.isLoading)
            .map((m) => ({ role: m.role, content: m.content })),
          { role: "user" as const, content: input },
        ];

        // 🔹 AI RESPONSE
        const response = await sendChatMessage(history);

        updateSession(activeSessionId, (s) => ({
          ...s,
          messages: s.messages.map((m) =>
            m.id === loadingMsg.id
              ? {
                ...m,
                content: response.explanation,
                parsedResponse: response,
                isLoading: false,
              }
              : m
          ),
        }));
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Something went wrong",
          variant: "destructive",
        });

        updateSession(activeSessionId, (s) => ({
          ...s,
          messages: s.messages.filter((m) => m.id !== loadingMsg.id),
        }));
      } finally {
        setIsLoading(false);
        scrollToBottom();
      }
    },
    [activeSessionId, sessions, updateSession, scrollToBottom, toast]
  );

  const handleNewChat = useCallback(() => {
    const newSession = createNewSession();
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  }, []);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <AppSidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onNewChat={handleNewChat}
          onSelectSession={setActiveSessionId}
        />

        <div className="flex flex-1 flex-col min-w-0">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-card px-4">
            <SidebarTrigger />
            <h1 className="text-sm font-medium text-foreground truncate">
              {activeSession.title}
            </h1>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            {activeSession.messages.length === 0 ? (
              <WelcomeScreen onSelectQuestion={handleSend} />
            ) : (
              <div className="mx-auto max-w-3xl space-y-6 p-6">
                {activeSession.messages.map((msg) => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
              </div>
            )}
          </div>

          <ChatInput onSend={handleSend} isLoading={isLoading} />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;
