import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Calendar, TrendingUp, ShieldCheck, AlertTriangle, FileText, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { format, subDays, startOfDay } from "date-fns";

const TOPIC_KEYWORDS: Record<string, string[]> = {
  "Risk Assessment": ["risk", "threat", "vulnerability", "hazard", "impact", "likelihood", "mitigation"],
  "Compliance": ["compliance", "audit", "regulation", "standard", "iso", "gdpr", "ndpr", "soc", "pci"],
  "Policy": ["policy", "procedure", "guideline", "framework", "governance", "code of conduct"],
  "ESG": ["esg", "sustainability", "emission", "carbon", "environmental", "social", "governance"],
  "Cybersecurity": ["cyber", "security", "firewall", "breach", "incident", "nist", "penetration"],
  "Training": ["training", "awareness", "certification", "learning", "competency"],
};

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(142, 76%, 36%)", "hsl(38, 92%, 50%)", "hsl(280, 65%, 60%)", "hsl(0, 72%, 51%)"];

const GRCDashboard = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalConvos: 0, totalMessages: 0, thisWeek: 0 });
  const [topicData, setTopicData] = useState<{ name: string; value: number }[]>([]);
  const [activityData, setActivityData] = useState<{ date: string; count: number }[]>([]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [convos, msgs] = await Promise.all([
        supabase.from("grc_conversations").select("id, title, created_at").eq("user_id", user.id),
        supabase.from("grc_messages").select("content, created_at, conversation_id, role").order("created_at", { ascending: true }),
      ]);

      const convoList = convos.data || [];
      const msgList = (msgs.data || []).filter(m => {
        const convoIds = new Set(convoList.map(c => c.id));
        return convoIds.has(m.conversation_id);
      });

      const weekAgo = subDays(new Date(), 7);
      const thisWeek = convoList.filter(c => new Date(c.created_at) >= weekAgo).length;

      setStats({ totalConvos: convoList.length, totalMessages: msgList.length, thisWeek });

      // Topic classification
      const topics: Record<string, number> = {};
      for (const convo of convoList) {
        const convoMsgs = msgList.filter(m => m.conversation_id === convo.id && m.role === "user");
        const allText = (convo.title + " " + convoMsgs.map(m => m.content).join(" ")).toLowerCase();
        let matched = false;
        for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
          if (keywords.some(k => allText.includes(k))) {
            topics[topic] = (topics[topic] || 0) + 1;
            matched = true;
            break;
          }
        }
        if (!matched) topics["Other"] = (topics["Other"] || 0) + 1;
      }
      setTopicData(Object.entries(topics).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value));

      // Activity over last 14 days
      const activity: Record<string, number> = {};
      for (let i = 13; i >= 0; i--) {
        const d = format(subDays(new Date(), i), "MMM dd");
        activity[d] = 0;
      }
      for (const c of convoList) {
        const d = format(new Date(c.created_at), "MMM dd");
        if (d in activity) activity[d]++;
      }
      setActivityData(Object.entries(activity).map(([date, count]) => ({ date, count })));

      setLoading(false);
    };
    load();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12 container mx-auto px-4 max-w-6xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">GRC Analytics Dashboard</h1>
            <p className="text-sm text-muted-foreground">Conversation insights and compliance patterns</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalConvos}</p>
                  <p className="text-xs text-muted-foreground">Total Conversations</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-accent" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.thisWeek}</p>
                  <p className="text-xs text-muted-foreground">This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalMessages}</p>
                  <p className="text-xs text-muted-foreground">Total Messages</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activity Chart */}
          <Card>
            <CardHeader><CardTitle className="text-base">Conversation Activity (14 days)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Topics Pie */}
          <Card>
            <CardHeader><CardTitle className="text-base">Topics Distribution</CardTitle></CardHeader>
            <CardContent>
              {topicData.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-12">No conversations yet</p>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="60%" height={220}>
                    <PieChart>
                      <Pie data={topicData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                        {topicData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {topicData.map((t, i) => (
                      <div key={t.name} className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-foreground">{t.name}</span>
                        <Badge variant="secondary" className="text-xs">{t.value}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default GRCDashboard;
