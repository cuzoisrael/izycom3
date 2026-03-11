import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send, Bot, User, Shield, Bug, Globe, Lock, Loader2, Trash2, Plus,
  MessageSquare, Clock, Search, Sparkles, Terminal, Crosshair, Wifi, Cpu
} from "lucide-react";
import LoginBanner from "@/components/LoginBanner";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";

type Msg = { role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; created_at: string; updated_at: string };

const VAPT_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/vapt-chat`;

const QUICK_PROMPTS = [
  { label: "Web App VAPT", icon: Globe, color: "text-red-400", prompt: "Perform a comprehensive VAPT assessment for a web application with user authentication, REST APIs, and a PostgreSQL database. Include OWASP Top 10 analysis." },
  { label: "LLM Security", icon: Cpu, color: "text-orange-400", prompt: "Conduct an AI/LLM security assessment covering prompt injection, jailbreaking, system prompt leakage, and OWASP Top 10 for LLM Applications." },
  { label: "Cloud Pentest", icon: Lock, color: "text-purple-400", prompt: "Simulate a cloud infrastructure penetration test covering IAM misconfigurations, S3 bucket exposure, network segmentation, and privilege escalation paths." },
  { label: "API Pentest", icon: Bug, color: "text-yellow-400", prompt: "Perform an API penetration testing simulation covering authentication bypass, BOLA/IDOR, rate limiting, injection attacks, and data exposure risks." },
  { label: "Network Recon", icon: Wifi, color: "text-cyan-400", prompt: "Simulate network reconnaissance and enumeration for a corporate network with DMZ, internal segments, and cloud-connected infrastructure." },
  { label: "Red Team Op", icon: Crosshair, color: "text-red-500", prompt: "Design a full red team operation plan targeting a financial services company, including initial access, lateral movement, and data exfiltration scenarios." },
];

const VAPT = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const loadConversations = useCallback(async () => {
    if (!user) { setLoadingConvos(false); return; }
    const { data } = await supabase
      .from("vapt_conversations")
      .select("id, title, created_at, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (data) setConversations(data);
    setLoadingConvos(false);
  }, [user]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const loadMessages = useCallback(async (convoId: string) => {
    const { data } = await supabase
      .from("vapt_messages")
      .select("role, content")
      .eq("conversation_id", convoId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data.map(m => ({ role: m.role as "user" | "assistant", content: m.content })));
    setActiveConvoId(convoId);
  }, []);

  const saveMessage = async (convoId: string, role: string, content: string) => {
    await supabase.from("vapt_messages").insert({ conversation_id: convoId, role, content });
  };

  const createConversation = async (firstMsg: string): Promise<string | null> => {
    if (!user) return null;
    const title = firstMsg.slice(0, 80) + (firstMsg.length > 80 ? "..." : "");
    const { data, error } = await supabase
      .from("vapt_conversations")
      .insert({ user_id: user.id, title })
      .select("id")
      .single();
    if (error || !data) { toast.error("Failed to create session"); return null; }
    await loadConversations();
    return data.id;
  };

  const startNewChat = () => { setActiveConvoId(null); setMessages([]); setInput(""); };

  const deleteConversation = async (convoId: string) => {
    await supabase.from("vapt_conversations").delete().eq("id", convoId);
    if (activeConvoId === convoId) startNewChat();
    await loadConversations();
  };

  const streamChat = async (allMessages: Msg[]) => {
    const resp = await fetch(VAPT_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
      body: JSON.stringify({ messages: allMessages }),
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: "Request failed" }));
      if (resp.status === 429) throw new Error("Rate limit exceeded.");
      if (resp.status === 402) throw new Error("AI credits exhausted.");
      throw new Error(err.error || "Request failed");
    }
    if (!resp.body) throw new Error("No response stream");
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "", assistantContent = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") break;
        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            assistantContent += content;
            setMessages(prev => {
              const last = prev[prev.length - 1];
              if (last?.role === "assistant") return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
              return [...prev, { role: "assistant", content: assistantContent }];
            });
          }
        } catch { buffer = line + "\n" + buffer; break; }
      }
    }
    return assistantContent;
  };

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;
    if (!user) {
      toast.error("Please log in to use VAPT-Expert", { description: "Sign in to start a security assessment.", action: { label: "Log In", onClick: () => navigate("/auth") } });
      return;
    }
    const userMsg: Msg = { role: "user", content: text.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setIsLoading(true);
    try {
      let convoId = activeConvoId;
      if (!convoId) { convoId = await createConversation(text.trim()); if (!convoId) { setIsLoading(false); return; } setActiveConvoId(convoId); }
      await saveMessage(convoId, "user", text.trim());
      const aiContent = await streamChat(updated);
      if (aiContent) {
        await saveMessage(convoId, "assistant", aiContent);
        await supabase.from("vapt_conversations").update({ updated_at: new Date().toISOString() }).eq("id", convoId);
        await loadConversations();
      }
    } catch (e: any) { toast.error(e.message || "Failed to get response"); } finally { setIsLoading(false); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-destructive" /></div>;

  const filteredConversations = conversations.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20 pb-0 flex" style={{ height: "100vh" }}>
        {/* Sidebar */}
        <div className="hidden lg:flex w-80 border-r border-border flex-col bg-card/80 backdrop-blur-sm pt-20 fixed top-0 left-0 h-full z-40">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <Terminal className="w-3.5 h-3.5 text-destructive" />
                </div>
                <h2 className="font-semibold text-sm text-foreground">VAPT Sessions</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={startNewChat} className="h-8 w-8 hover:bg-destructive/10">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search sessions..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-8 h-8 text-xs bg-muted/30 border-0" />
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-2 space-y-0.5">
              {loadingConvos ? (
                <div className="flex justify-center p-4"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
              ) : filteredConversations.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center p-4">{searchQuery ? "No matches" : "Start a new session"}</p>
              ) : (
                filteredConversations.map((c) => (
                  <div
                    key={c.id}
                    className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                      activeConvoId === c.id ? "bg-destructive/10 text-destructive border border-destructive/20" : "hover:bg-muted/50 text-foreground border border-transparent"
                    }`}
                    onClick={() => loadMessages(c.id)}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 opacity-50" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate font-medium">{c.title}</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDistanceToNow(new Date(c.updated_at), { addSuffix: true })}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 shrink-0"
                      onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Main Chat */}
        <div className="flex-1 flex flex-col lg:ml-80">
          <div className="container mx-auto px-4 flex-1 flex flex-col max-w-5xl" style={{ height: "calc(100vh - 5rem)" }}>
            <div className="flex items-center justify-between py-3 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-destructive to-destructive/80 flex items-center justify-center shadow-sm">
                  <Shield className="w-5 h-5 text-destructive-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
                    VAPT-Expert-2026
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal border-destructive/50 text-destructive">
                      <Sparkles className="w-2.5 h-2.5 mr-0.5" /> Red Team
                    </Badge>
                  </h1>
                  <p className="text-xs text-muted-foreground">Ethical Hacking & Penetration Testing AI</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={startNewChat} className="text-xs h-8">
                <Plus className="w-3.5 h-3.5 mr-1" /> New Session
              </Button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
              <ScrollArea className="flex-1" ref={scrollRef}>
                <div className="py-6 space-y-6">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-6">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/5 flex items-center justify-center">
                          <Shield className="w-10 h-10 text-destructive" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-destructive flex items-center justify-center shadow-sm">
                          <Terminal className="w-3.5 h-3.5 text-destructive-foreground" />
                        </div>
                      </div>
                      <div className="text-center max-w-lg">
                        <h2 className="text-xl font-bold text-foreground mb-2">VAPT-Expert-2026</h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Elite ethical hacking co-pilot for vulnerability assessment and penetration testing simulations.
                          Powered by OWASP, PTES, MITRE ATT&CK, and NIST frameworks.
                        </p>
                      </div>

                      {!user && <LoginBanner variant="vapt" />}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl">
                        {QUICK_PROMPTS.map((qp) => (
                          <button
                            key={qp.label}
                            onClick={() => send(qp.prompt)}
                            className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:border-destructive/30 hover:shadow-md transition-all text-left group"
                          >
                            <qp.icon className={`w-5 h-5 shrink-0 mt-0.5 ${qp.color}`} />
                            <div>
                              <span className="font-medium text-sm text-foreground group-hover:text-destructive transition-colors">{qp.label}</span>
                              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{qp.prompt}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.role === "assistant" && (
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-destructive to-destructive/80 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                            <Bot className="w-4 h-4 text-destructive-foreground" />
                          </div>
                        )}
                        <Card className={`max-w-[85%] px-4 py-3 shadow-none ${
                          msg.role === "user" ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border"
                        }`}>
                          {msg.role === "assistant" ? (
                            <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-code:text-destructive prose-a:text-primary">
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                          ) : (
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          )}
                        </Card>
                        {msg.role === "user" && (
                          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0 mt-1">
                            <User className="w-4 h-4 text-accent" />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                  {isLoading && messages[messages.length - 1]?.role === "user" && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-destructive to-destructive/80 flex items-center justify-center shrink-0 shadow-sm">
                        <Bot className="w-4 h-4 text-destructive-foreground" />
                      </div>
                      <Card className="px-4 py-3 bg-card border-border shadow-none">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-destructive" />
                          <span className="text-xs text-muted-foreground">Scanning...</span>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="py-4 border-t border-border shrink-0">
                <div className="flex gap-2 items-end">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe the target system or ask about VAPT methodology..."
                    className="min-h-[48px] max-h-[120px] resize-none bg-card border-border/50 focus:border-destructive/50"
                    rows={1}
                    disabled={isLoading}
                  />
                  <Button onClick={() => send(input)} disabled={!input.trim() || isLoading} className="h-12 w-12 shrink-0 bg-destructive hover:bg-destructive/90 shadow-sm" size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2 text-center">
                  VAPT-Expert-2026 performs ethical, simulated assessments only. Real pentests require written authorization.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VAPT;
