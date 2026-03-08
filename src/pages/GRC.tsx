import { useState, useRef, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, ShieldCheck, AlertTriangle, FileText, BarChart3, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const GRC_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/grc-chat`;

const QUICK_PROMPTS = [
  { label: "Risk Assessment", icon: AlertTriangle, prompt: "Perform a comprehensive risk assessment for an Oil & Gas field operation including HSE, environmental, and compliance risks." },
  { label: "Compliance Audit", icon: ShieldCheck, prompt: "Generate a compliance audit checklist for our ICT consulting division covering SOC 2, GDPR/NDPR, and ISO 27001 requirements." },
  { label: "Policy Draft", icon: FileText, prompt: "Draft an Anti-Bribery & Corruption policy aligned with FCPA and UK Bribery Act for our global operations." },
  { label: "ESG Report", icon: BarChart3, prompt: "Create an ESG maturity assessment framework for our Agriculture sector clients covering sustainability, emissions, and supply chain risks." },
];

const GRC = () => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const streamChat = async (allMessages: Msg[]) => {
    const resp = await fetch(GRC_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ messages: allMessages }),
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: "Request failed" }));
      if (resp.status === 429) throw new Error("Rate limit exceeded. Please wait a moment.");
      if (resp.status === 402) throw new Error("AI credits exhausted. Please contact admin.");
      throw new Error(err.error || "Request failed");
    }

    if (!resp.body) throw new Error("No response stream");

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let assistantContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let newlineIdx: number;
      while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, newlineIdx);
        buffer = buffer.slice(newlineIdx + 1);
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
              if (last?.role === "assistant") {
                return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
              }
              return [...prev, { role: "assistant", content: assistantContent }];
            });
          }
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }
  };

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Msg = { role: "user", content: text.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setIsLoading(true);

    try {
      await streamChat(updated);
    } catch (e: any) {
      toast.error(e.message || "Failed to get response");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20 pb-0 flex flex-col">
        <div className="container mx-auto px-4 flex-1 flex flex-col max-w-5xl" style={{ height: "calc(100vh - 5rem)" }}>
          {/* Header Bar */}
          <div className="flex items-center justify-between py-4 border-b border-border shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">IZY-GRC-AI</h1>
                <p className="text-xs text-muted-foreground">Governance, Risk & Compliance Co-Pilot</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs border-accent text-accent">AI-Powered</Badge>
              {messages.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setMessages([])} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <ScrollArea className="flex-1" ref={scrollRef}>
              <div className="py-6 space-y-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <ShieldCheck className="w-10 h-10 text-primary" />
                    </div>
                    <div className="text-center max-w-lg">
                      <h2 className="text-xl font-bold text-foreground mb-2">Welcome to IZY-GRC-AI</h2>
                      <p className="text-muted-foreground text-sm">
                        Your intelligent GRC co-pilot for Oil & Gas, Real Estate, ICT, and Agriculture sectors. 
                        Ask about risk assessments, compliance audits, policy drafts, regulatory intelligence, and more.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                      {QUICK_PROMPTS.map((qp) => (
                        <button
                          key={qp.label}
                          onClick={() => send(qp.prompt)}
                          className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-sm transition-all text-left group"
                        >
                          <qp.icon className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                          <div>
                            <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{qp.label}</span>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{qp.prompt}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      {msg.role === "assistant" && (
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 mt-1">
                          <Bot className="w-4 h-4 text-primary-foreground" />
                        </div>
                      )}
                      <Card className={`max-w-[85%] px-4 py-3 shadow-none ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border"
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
                        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0 mt-1">
                          <User className="w-4 h-4 text-accent-foreground" />
                        </div>
                      )}
                    </div>
                  ))
                )}
                {isLoading && messages[messages.length - 1]?.role === "user" && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <Card className="px-4 py-3 bg-card border-border shadow-none">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </Card>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="py-4 border-t border-border shrink-0">
              <div className="flex gap-2 items-end">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about risk assessments, compliance, policies, audits..."
                  className="min-h-[48px] max-h-[120px] resize-none bg-card"
                  rows={1}
                  disabled={isLoading}
                />
                <Button
                  onClick={() => send(input)}
                  disabled={!input.trim() || isLoading}
                  className="h-12 w-12 shrink-0"
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                IZY-GRC-AI provides guidance only — recommend consulting qualified legal counsel for binding interpretations.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GRC;
