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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Send, Bot, User, ShieldCheck, AlertTriangle, FileText, BarChart3, Loader2,
  Trash2, Plus, MessageSquare, Clock, Search, Share2, Copy, Check, Calendar,
  Globe, Sparkles, BookOpen, Scale
} from "lucide-react";
import LoginBanner from "@/components/LoginBanner";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";

type Msg = { role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; created_at: string; updated_at: string; is_public: boolean; share_token: string | null };

const GRC_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/grc-chat`;

const QUICK_PROMPTS = [
  { label: "Risk Assessment", icon: AlertTriangle, color: "text-amber-500", prompt: "Perform a comprehensive risk assessment for an Oil & Gas field operation including HSE, environmental, and compliance risks." },
  { label: "Compliance Audit", icon: ShieldCheck, color: "text-emerald-500", prompt: "Generate a compliance audit checklist for our ICT consulting division covering SOC 2, GDPR/NDPR, and ISO 27001 requirements." },
  { label: "Policy Draft", icon: FileText, color: "text-blue-500", prompt: "Draft an Anti-Bribery & Corruption policy aligned with FCPA and UK Bribery Act for our global operations." },
  { label: "ESG Report", icon: Globe, color: "text-green-500", prompt: "Create an ESG maturity assessment framework for our Agriculture sector clients covering sustainability, emissions, and supply chain risks." },
  { label: "Training Plan", icon: BookOpen, color: "text-purple-500", prompt: "Design a comprehensive GRC training program for field officers covering ISO 45001, environmental compliance, and anti-corruption." },
  { label: "Legal & Regulatory", icon: Scale, color: "text-cyan-500", prompt: "Summarize the latest NDPR, NESREA, and CBN regulatory changes affecting Oil & Gas operations in Nigeria for Q1 2025." },
];

const GRC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const loadConversations = useCallback(async () => {
    if (!user) { setLoadingConvos(false); return; }
    const { data } = await supabase
      .from("grc_conversations")
      .select("id, title, created_at, updated_at, is_public, share_token")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (data) setConversations(data);
    setLoadingConvos(false);
  }, [user]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const loadMessages = useCallback(async (convoId: string) => {
    const { data } = await supabase
      .from("grc_messages")
      .select("role, content")
      .eq("conversation_id", convoId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data.map(m => ({ role: m.role as "user" | "assistant", content: m.content })));
    setActiveConvoId(convoId);
  }, []);

  const saveMessage = async (convoId: string, role: string, content: string) => {
    await supabase.from("grc_messages").insert({ conversation_id: convoId, role, content });
  };

  const createConversation = async (firstMsg: string): Promise<string | null> => {
    if (!user) return null;
    const title = firstMsg.slice(0, 80) + (firstMsg.length > 80 ? "..." : "");
    const { data, error } = await supabase
      .from("grc_conversations")
      .insert({ user_id: user.id, title })
      .select("id")
      .single();
    if (error || !data) { toast.error("Failed to create conversation"); return null; }
    await loadConversations();
    return data.id;
  };

  const startNewChat = () => { setActiveConvoId(null); setMessages([]); setInput(""); };

  const deleteConversation = async (convoId: string) => {
    await supabase.from("grc_conversations").delete().eq("id", convoId);
    if (activeConvoId === convoId) startNewChat();
    await loadConversations();
  };

  const toggleShare = async (convoId: string) => {
    const convo = conversations.find(c => c.id === convoId);
    if (!convo) return;
    if (convo.is_public) {
      await supabase.from("grc_conversations").update({ is_public: false, share_token: null }).eq("id", convoId);
    } else {
      const token = crypto.randomUUID();
      await supabase.from("grc_conversations").update({ is_public: true, share_token: token }).eq("id", convoId);
    }
    await loadConversations();
  };

  const copyShareLink = (token: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/grc/shared/${token}`);
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const streamChat = async (allMessages: Msg[]) => {
    const resp = await fetch(GRC_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
      body: JSON.stringify({ messages: allMessages }),
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: "Request failed" }));
      if (resp.status === 429) throw new Error("Rate limit exceeded. Please wait a moment.");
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
      toast.error("Please log in to use IZY-GRC-AI", { description: "Sign in to start a GRC consultation.", action: { label: "Log In", onClick: () => navigate("/auth") } });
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
        await supabase.from("grc_conversations").update({ updated_at: new Date().toISOString() }).eq("id", convoId);
        await loadConversations();
      }
    } catch (e: any) { toast.error(e.message || "Failed to get response"); } finally { setIsLoading(false); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const filteredConversations = conversations.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const activeConvo = conversations.find(c => c.id === activeConvoId);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20 pb-0 flex" style={{ height: "100vh" }}>
        {/* Sidebar */}
        <div className={`hidden lg:flex w-80 border-r border-border flex-col bg-card/80 backdrop-blur-sm pt-20 fixed top-0 left-0 h-full z-40 transition-all`}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5 text-primary" />
                </div>
                <h2 className="font-semibold text-sm text-foreground">Conversations</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={startNewChat} className="h-8 w-8 hover:bg-primary/10">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-8 h-8 text-xs bg-muted/30 border-0" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="p-3 border-b border-border space-y-1">
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs h-8" asChild>
              <Link to="/grc-dashboard"><BarChart3 className="w-3.5 h-3.5 mr-2 text-accent" /> Analytics Dashboard</Link>
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs h-8" asChild>
              <Link to="/compliance-calendar"><Calendar className="w-3.5 h-3.5 mr-2 text-primary" /> Compliance Calendar</Link>
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-2 space-y-0.5">
              {loadingConvos ? (
                <div className="flex justify-center p-4"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
              ) : filteredConversations.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center p-4">{searchQuery ? "No matches" : "Start a new conversation"}</p>
              ) : (
                filteredConversations.map((c) => (
                  <div
                    key={c.id}
                    className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                      activeConvoId === c.id ? "bg-primary/10 text-primary border border-primary/20" : "hover:bg-muted/50 text-foreground border border-transparent"
                    }`}
                    onClick={() => loadMessages(c.id)}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 opacity-50" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate font-medium">{c.title}</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDistanceToNow(new Date(c.updated_at), { addSuffix: true })}
                        {c.is_public && <Share2 className="w-2.5 h-2.5 text-accent ml-1" />}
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

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col lg:ml-80">
          <div className="container mx-auto px-4 flex-1 flex flex-col max-w-5xl" style={{ height: "calc(100vh - 5rem)" }}>
            {/* Header Bar */}
            <div className="flex items-center justify-between py-3 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
                    IZY-GRC-AI
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal border-accent/50 text-accent">
                      <Sparkles className="w-2.5 h-2.5 mr-0.5" /> AI
                    </Badge>
                  </h1>
                  <p className="text-xs text-muted-foreground">Governance, Risk & Compliance Co-Pilot</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {activeConvo && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-xs h-8">
                        <Share2 className="w-3.5 h-3.5 mr-1" /> Share
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Share Conversation</DialogTitle></DialogHeader>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          {activeConvo.is_public ? "Anyone with the link can view this conversation." : "Make this conversation public to share it."}
                        </p>
                        <Button onClick={() => toggleShare(activeConvo.id)} variant={activeConvo.is_public ? "destructive" : "default"} size="sm">
                          {activeConvo.is_public ? "Disable Sharing" : "Enable Sharing"}
                        </Button>
                        {activeConvo.is_public && activeConvo.share_token && (
                          <div className="flex gap-2">
                            <Input readOnly value={`${window.location.origin}/grc/shared/${activeConvo.share_token}`} className="text-xs" />
                            <Button size="icon" variant="outline" onClick={() => copyShareLink(activeConvo.share_token!)}>
                              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </Button>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                <Button variant="ghost" size="sm" onClick={startNewChat} className="text-xs h-8">
                  <Plus className="w-3.5 h-3.5 mr-1" /> New
                </Button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
              <ScrollArea className="flex-1" ref={scrollRef}>
                <div className="py-6 space-y-6">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-6">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center">
                          <ShieldCheck className="w-10 h-10 text-primary" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-accent flex items-center justify-center shadow-sm">
                          <Sparkles className="w-3.5 h-3.5 text-accent-foreground" />
                        </div>
                      </div>
                      <div className="text-center max-w-lg">
                        <h2 className="text-xl font-bold text-foreground mb-2">Welcome to IZY-GRC-AI</h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Your intelligent GRC co-pilot for Oil & Gas, Real Estate, ICT, and Agriculture sectors.
                          Get expert guidance on risk assessments, compliance audits, policy drafting, and more.
                        </p>
                      </div>

                      {!user && <LoginBanner variant="grc" />}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl">
                        {QUICK_PROMPTS.map((qp) => (
                          <button
                            key={qp.label}
                            onClick={() => send(qp.prompt)}
                            className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all text-left group"
                          >
                            <qp.icon className={`w-5 h-5 shrink-0 mt-0.5 ${qp.color}`} />
                            <div>
                              <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{qp.label}</span>
                              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{qp.prompt}</p>
                            </div>
                          </button>
                        ))}
                      </div>

                      {/* Quick links */}
                      <div className="flex gap-3 flex-wrap justify-center">
                        <Button variant="outline" size="sm" asChild className="text-xs">
                          <Link to="/compliance-calendar"><Calendar className="w-3.5 h-3.5 mr-1" /> Compliance Calendar</Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild className="text-xs">
                          <Link to="/grc-dashboard"><BarChart3 className="w-3.5 h-3.5 mr-1" /> Analytics</Link>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.role === "assistant" && (
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                            <Bot className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                        <Card className={`max-w-[85%] px-4 py-3 shadow-none ${
                          msg.role === "user" ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border"
                        }`}>
                          {msg.role === "assistant" ? (
                            <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-code:text-accent prose-a:text-primary">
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
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 shadow-sm">
                        <Bot className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <Card className="px-4 py-3 bg-card border-border shadow-none">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          <span className="text-xs text-muted-foreground">Analyzing...</span>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Input */}
              <div className="py-4 border-t border-border shrink-0">
                <div className="flex gap-2 items-end">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about risk assessments, compliance, policies, audits..."
                    className="min-h-[48px] max-h-[120px] resize-none bg-card border-border/50 focus:border-primary/50"
                    rows={1}
                    disabled={isLoading}
                  />
                  <Button onClick={() => send(input)} disabled={!input.trim() || isLoading} className="h-12 w-12 shrink-0 shadow-sm" size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2 text-center">
                  IZY-GRC-AI provides guidance only — consult qualified legal counsel for binding interpretations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GRC;
