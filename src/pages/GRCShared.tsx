import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Header from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, ShieldCheck, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

const GRCShared = () => {
  const { token } = useParams<{ token: string }>();
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      const { data: convo } = await supabase
        .from("grc_conversations")
        .select("id, title, is_public")
        .eq("share_token", token)
        .eq("is_public", true)
        .maybeSingle();

      if (!convo) { setError("Conversation not found or is no longer shared."); setLoading(false); return; }
      setTitle(convo.title);

      const { data: msgs } = await supabase
        .from("grc_messages")
        .select("role, content")
        .eq("conversation_id", convo.id)
        .order("created_at", { ascending: true });

      if (msgs) setMessages(msgs);
      setLoading(false);
    };
    load();
  }, [token]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12 container mx-auto px-4 max-w-4xl">
        {error ? (
          <Card className="p-12 text-center">
            <ShieldCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">{title}</h1>
                <Badge variant="outline" className="text-xs">Shared GRC Conversation</Badge>
              </div>
            </div>
            <ScrollArea className="h-[calc(100vh-14rem)]">
              <div className="space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 mt-1">
                        <Bot className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                    <Card className={`max-w-[85%] px-4 py-3 shadow-none ${msg.role === "user" ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border"}`}>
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
                ))}
              </div>
            </ScrollArea>
          </>
        )}
      </main>
    </div>
  );
};

export default GRCShared;
