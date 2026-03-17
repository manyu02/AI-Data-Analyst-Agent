import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { ChatMessage as ChatMessageType } from "@/lib/chat-service";
import { ChartDisplay } from "./ChartDisplay";
import { DataTable } from "./DataTable";
import { Badge } from "@/components/ui/badge";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Bot className="h-4 w-4" />
        </div>
      )}
      <div
        className={`max-w-[85%] space-y-3 ${
          isUser
            ? "rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground"
            : "min-w-0 flex-1"
        }`}
      >
        {isUser ? (
          <p className="text-sm">{message.content}</p>
        ) : message.isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex gap-1">
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
            </div>
            Analyzing your data...
          </div>
        ) : message.parsedResponse ? (
          <>
            <Badge variant="outline" className="mb-2 text-[11px] font-normal text-muted-foreground border-border/60 px-2.5 py-0.5">
              SQL Generated • Data Source: Lovable Cloud
            </Badge>
            <div className="chat-prose text-sm text-foreground">
              <ReactMarkdown>{message.parsedResponse.explanation}</ReactMarkdown>
            </div>
            {message.parsedResponse.chart && (
              <ChartDisplay chart={message.parsedResponse.chart} />
            )}
            {message.parsedResponse.table && message.parsedResponse.table.length > 0 && (
              <DataTable data={message.parsedResponse.table} />
            )}
          </>
        ) : (
          <div className="chat-prose text-sm text-foreground">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
