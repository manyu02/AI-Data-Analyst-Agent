import { Plus, MessageSquare, Database, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sidebar, SidebarContent, SidebarHeader, SidebarFooter,
  SidebarGroup, SidebarGroupLabel, SidebarGroupContent,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar,
} from "@/components/ui/sidebar";
import type { ChatSession } from "@/lib/chat-service";

const SCHEMA = [
  { table: "regions", columns: ["region_id", "region_name"] },
  { table: "products", columns: ["product_id", "product_name", "category", "price"] },
  { table: "customers", columns: ["customer_id", "customer_name", "region_id", "signup_date"] },
  { table: "orders", columns: ["order_id", "customer_id", "order_date", "total_amount"] },
  { table: "order_items", columns: ["order_item_id", "order_id", "product_id", "quantity", "price"] },
];

interface AppSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
}

export function AppSidebar({ sessions, activeSessionId, onNewChat, onSelectSession }: AppSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [schemaOpen, setSchemaOpen] = useState(false);

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-3">
        <div className="flex items-center gap-2 px-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Database className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-sidebar-foreground">BI Agent</h2>
              <p className="truncate text-[10px] text-sidebar-foreground/60">E-commerce Analytics</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <div className="px-3 py-1">
          <Button
            onClick={onNewChat}
            variant="outline"
            size={collapsed ? "icon" : "sm"}
            className="w-full border-sidebar-border bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/80"
          >
            <Plus className="h-4 w-4" />
            {!collapsed && <span className="ml-1">New Chat</span>}
          </Button>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sessions.map((session) => (
                <SidebarMenuItem key={session.id}>
                  <SidebarMenuButton
                    onClick={() => onSelectSession(session.id)}
                    isActive={session.id === activeSessionId}
                    className="text-sidebar-foreground"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <span className="truncate text-xs">{session.title}</span>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {!collapsed && (
          <SidebarGroup>
            <button
              onClick={() => setSchemaOpen(!schemaOpen)}
              className="flex w-full items-center gap-1 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/50 hover:text-sidebar-foreground/70"
            >
              {schemaOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              Database Schema
            </button>
            {schemaOpen && (
              <div className="space-y-2 px-3 pb-2">
                {SCHEMA.map((s) => (
                  <div key={s.table}>
                    <p className="text-[11px] font-medium text-sidebar-primary">{s.table}</p>
                    <p className="text-[10px] text-sidebar-foreground/40 leading-relaxed">
                      {s.columns.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3">
        {!collapsed && (
          <p className="text-center text-[10px] text-sidebar-foreground/30">
            Powered by Lovable AI
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
