import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Calendar, CheckCircle2, Clock, Globe, AlertTriangle, Shield, FileText,
  ChevronLeft, ChevronRight, Loader2, BarChart3, Target, BookOpen, Download
} from "lucide-react";
import { exportComplianceCSV, exportCompliancePDF } from "@/lib/complianceExport";
import { toast } from "sonner";
import LoginBanner from "@/components/LoginBanner";
import {
  COMPLIANCE_TASKS, COUNTRIES, MONTH_NAMES, FRAMEWORK_COLORS,
  REGULATORY_DEADLINES, getTasksForCountry, getDeadlinesForCountry,
  type ComplianceTask, type ComplianceFrequency
} from "@/lib/complianceData";

const FREQUENCY_LABELS: Record<ComplianceFrequency, { label: string; icon: typeof Calendar }> = {
  annual: { label: "Annual", icon: Calendar },
  quarterly: { label: "Quarterly", icon: Target },
  monthly: { label: "Monthly", icon: Clock },
  ongoing: { label: "Ongoing", icon: Shield },
};

const CATEGORY_ICONS: Record<string, typeof Shield> = {
  Audit: FileText,
  Security: Shield,
  Training: BookOpen,
  Risk: AlertTriangle,
  Default: CheckCircle2,
};

const ComplianceCalendar = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth(); // 0-indexed

  const [selectedCountry, setSelectedCountry] = useState("US");
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [completions, setCompletions] = useState<Set<string>>(new Set());
  const [loadingCompletions, setLoadingCompletions] = useState(true);
  const [activeTab, setActiveTab] = useState("calendar");
  const [frameworkFilter, setFrameworkFilter] = useState("ALL");

  // Load user preferences
  useEffect(() => {
    if (!user) { setLoadingCompletions(false); return; }
    const load = async () => {
      const [prefRes, compRes] = await Promise.all([
        supabase.from("user_preferences").select("country_code").eq("user_id", user.id).maybeSingle(),
        supabase.from("compliance_task_completions").select("task_key, month, quarter, year").eq("year", selectedYear),
      ]);
      if (prefRes.data?.country_code) setSelectedCountry(prefRes.data.country_code);
      if (compRes.data) {
        const keys = new Set(compRes.data.map(c => `${c.task_key}-${c.year}-${c.month ?? ""}-${c.quarter ?? ""}`));
        setCompletions(keys);
      }
      setLoadingCompletions(false);
    };
    load();
  }, [user, selectedYear]);

  const saveCountryPreference = async (code: string) => {
    setSelectedCountry(code);
    if (!user) return;
    await supabase.from("user_preferences").upsert(
      { user_id: user.id, country_code: code, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  };

  const tasks = useMemo(() => getTasksForCountry(selectedCountry), [selectedCountry]);
  const deadlines = useMemo(() => getDeadlinesForCountry(selectedCountry), [selectedCountry]);

  const monthTasks = useMemo(() => tasks.filter(t => t.month === selectedMonth + 1), [tasks, selectedMonth]);
  const quarterlyTasks = useMemo(() => tasks.filter(t => t.frequency === "quarterly"), [tasks]);
  const monthlyTasks = useMemo(() => tasks.filter(t => t.frequency === "monthly"), [tasks]);
  const ongoingTasks = useMemo(() => tasks.filter(t => t.frequency === "ongoing"), [tasks]);

  const availableFrameworks = useMemo(() => {
    const fws = new Set<string>();
    tasks.forEach(t => t.frameworks.forEach(f => fws.add(f)));
    return Array.from(fws).sort();
  }, [tasks]);

  const filterByFramework = (taskList: ComplianceTask[]) => {
    if (frameworkFilter === "ALL") return taskList;
    return taskList.filter(t => t.frameworks.includes(frameworkFilter));
  };

  const getCompletionKey = (task: ComplianceTask): string => {
    if (task.frequency === "annual" && task.month) return `${task.key}-${selectedYear}-${task.month}-`;
    if (task.frequency === "quarterly") {
      const q = Math.ceil((selectedMonth + 1) / 3);
      return `${task.key}-${selectedYear}--${q}`;
    }
    if (task.frequency === "monthly") return `${task.key}-${selectedYear}-${selectedMonth + 1}-`;
    return `${task.key}-${selectedYear}--`;
  };

  const isCompleted = (task: ComplianceTask) => completions.has(getCompletionKey(task));

  const toggleCompletion = async (task: ComplianceTask) => {
    if (!user) {
      toast.error("Please log in to track compliance tasks", { action: { label: "Log In", onClick: () => navigate("/auth") } });
      return;
    }
    const key = getCompletionKey(task);
    const newSet = new Set(completions);

    if (newSet.has(key)) {
      newSet.delete(key);
      await supabase.from("compliance_task_completions").delete()
        .eq("task_key", task.key).eq("year", selectedYear).eq("country_code", selectedCountry);
      toast.success("Task unchecked");
    } else {
      newSet.add(key);
      const q = task.frequency === "quarterly" ? Math.ceil((selectedMonth + 1) / 3) : null;
      const m = task.month || (task.frequency === "monthly" ? selectedMonth + 1 : null);
      await supabase.from("compliance_task_completions").insert({
        task_key: task.key, user_id: user.id, year: selectedYear,
        month: m, quarter: q, country_code: selectedCountry,
        completed_by_name: user.email,
      });
      toast.success("Task completed!");
    }
    setCompletions(newSet);
  };

  // Stats
  const allMonthTasks = [...filterByFramework(monthTasks), ...filterByFramework(quarterlyTasks), ...filterByFramework(monthlyTasks)];
  const completedCount = allMonthTasks.filter(isCompleted).length;
  const totalCount = allMonthTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Full year overview
  const yearOverview = MONTH_NAMES.map((name, idx) => {
    const mTasks = tasks.filter(t => t.month === idx + 1);
    const done = mTasks.filter(t => completions.has(`${t.key}-${selectedYear}-${idx + 1}-`)).length;
    return { name: name.slice(0, 3), total: mTasks.length, done, idx };
  });

  const country = COUNTRIES.find(c => c.code === selectedCountry);

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const TaskItem = ({ task }: { task: ComplianceTask }) => {
    const completed = isCompleted(task);
    const IconComp = CATEGORY_ICONS[task.category] || CATEGORY_ICONS.Default;
    return (
      <div className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${completed ? "bg-primary/5 border-primary/20" : "bg-card border-border hover:border-primary/30"}`}>
        <Checkbox checked={completed} onCheckedChange={() => toggleCompletion(task)} className="mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <IconComp className={`w-3.5 h-3.5 shrink-0 ${completed ? "text-primary" : "text-muted-foreground"}`} />
            <span className={`text-sm font-medium ${completed ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {task.frameworks.map(f => (
              <span key={f} className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${FRAMEWORK_COLORS[f] || "bg-muted text-muted-foreground"}`}>{f}</span>
            ))}
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{task.category}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12 container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Calendar className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">GRC Compliance Calendar</h1>
              <p className="text-sm text-muted-foreground">IZYCOM Consults Ltd — {selectedYear}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={selectedCountry} onValueChange={saveCountryPreference}>
              <SelectTrigger className="w-[200px]">
                <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map(c => (
                  <SelectItem key={c.code} value={c.code}>
                    <span className="mr-2">{c.flag}</span> {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={frameworkFilter} onValueChange={setFrameworkFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Frameworks" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Frameworks</SelectItem>
                {availableFrameworks.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => exportCompliancePDF(tasks, deadlines, selectedCountry, selectedYear, completions)}>
                <Download className="w-4 h-4 mr-1" /> PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportComplianceCSV(tasks, deadlines, selectedCountry, selectedYear, completions)}>
                <Download className="w-4 h-4 mr-1" /> CSV
              </Button>
            </div>
          </div>
        </div>

        {!user && <div className="mb-6"><LoginBanner variant="grc" /></div>}

        {/* Country frameworks banner */}
        {country && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="py-3 flex flex-wrap items-center gap-2">
              <span className="text-lg mr-1">{country.flag}</span>
              <span className="text-sm font-medium text-foreground mr-2">{country.name} Frameworks:</span>
              {country.frameworks.map(f => (
                <Badge key={f} variant="secondary" className="text-xs cursor-pointer" onClick={() => setFrameworkFilter(f === frameworkFilter ? "ALL" : f)}>
                  {f}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="text-2xl font-bold text-foreground">{completedCount}/{totalCount}</div>
              <p className="text-xs text-muted-foreground">This Month</p>
              <Progress value={progressPercent} className="mt-2 h-1.5" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="text-2xl font-bold text-foreground">{progressPercent}%</div>
              <p className="text-xs text-muted-foreground">Compliance Rate</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="text-2xl font-bold text-foreground">{tasks.filter(t => t.frequency === "annual").length}</div>
              <p className="text-xs text-muted-foreground">Annual Tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="text-2xl font-bold text-foreground">{deadlines.length}</div>
              <p className="text-xs text-muted-foreground">Reg. Deadlines</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="calendar"><Calendar className="w-4 h-4 mr-1" /> Calendar</TabsTrigger>
            <TabsTrigger value="overview"><BarChart3 className="w-4 h-4 mr-1" /> Year Overview</TabsTrigger>
            <TabsTrigger value="deadlines"><AlertTriangle className="w-4 h-4 mr-1" /> Deadlines</TabsTrigger>
            <TabsTrigger value="recurring"><Clock className="w-4 h-4 mr-1" /> Recurring</TabsTrigger>
          </TabsList>

          {/* CALENDAR TAB */}
          <TabsContent value="calendar">
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-4">
              <Button variant="outline" size="sm" onClick={() => {
                if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
                else setSelectedMonth(m => m - 1);
              }}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </Button>
              <h2 className="text-lg font-bold text-foreground">{MONTH_NAMES[selectedMonth]} {selectedYear}</h2>
              <Button variant="outline" size="sm" onClick={() => {
                if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
                else setSelectedMonth(m => m + 1);
              }}>
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div className="space-y-3">
              {filterByFramework(monthTasks).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No tasks for this month with selected filters.</p>
              )}
              {filterByFramework(monthTasks).map(task => <TaskItem key={task.key} task={task} />)}
            </div>

            {/* Quarterly tasks for current quarter */}
            {filterByFramework(quarterlyTasks).length > 0 && (
              <>
                <Separator className="my-6" />
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                  Quarterly Tasks — Q{Math.ceil((selectedMonth + 1) / 3)}
                </h3>
                <div className="space-y-3">
                  {filterByFramework(quarterlyTasks).map(task => <TaskItem key={task.key} task={task} />)}
                </div>
              </>
            )}

            {/* Monthly recurring */}
            {filterByFramework(monthlyTasks).length > 0 && (
              <>
                <Separator className="my-6" />
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Monthly Tasks</h3>
                <div className="space-y-3">
                  {filterByFramework(monthlyTasks).map(task => <TaskItem key={task.key} task={task} />)}
                </div>
              </>
            )}
          </TabsContent>

          {/* YEAR OVERVIEW TAB */}
          <TabsContent value="overview">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {yearOverview.map(m => (
                <Card
                  key={m.idx}
                  className={`cursor-pointer transition-all hover:shadow-md ${m.idx === currentMonth ? "border-primary ring-1 ring-primary/20" : ""}`}
                  onClick={() => { setSelectedMonth(m.idx); setActiveTab("calendar"); }}
                >
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-foreground">{m.name}</span>
                      {m.idx === currentMonth && <Badge variant="default" className="text-[10px] px-1.5">Now</Badge>}
                    </div>
                    <div className="text-xs text-muted-foreground">{m.done}/{m.total} tasks</div>
                    <Progress value={m.total > 0 ? (m.done / m.total) * 100 : 0} className="mt-2 h-1.5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* DEADLINES TAB */}
          <TabsContent value="deadlines">
            <div className="space-y-4">
              {(() => {
                const grouped: Record<string, typeof deadlines> = {};
                deadlines.forEach(d => {
                  if (!grouped[d.framework]) grouped[d.framework] = [];
                  grouped[d.framework].push(d);
                });
                return Object.entries(grouped).map(([fw, items]) => (
                  <Card key={fw}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${FRAMEWORK_COLORS[fw] || "bg-muted text-muted-foreground"}`}>{fw}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {items.map((d, i) => (
                          <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                            <span className="text-sm text-foreground">{d.requirement}</span>
                            <Badge variant="outline" className="text-xs shrink-0 ml-2">{d.deadline}</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ));
              })()}
            </div>
          </TabsContent>

          {/* RECURRING TAB */}
          <TabsContent value="recurring">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterByFramework(ongoingTasks).length > 0 && (
                <Card>
                  <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Ongoing Activities</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {filterByFramework(ongoingTasks).map(t => (
                      <div key={t.key} className="flex items-center gap-2 text-sm py-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-foreground">{t.title}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
              {filterByFramework(monthlyTasks).length > 0 && (
                <Card>
                  <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-accent" /> Monthly Activities</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {filterByFramework(monthlyTasks).map(t => (
                      <div key={t.key} className="flex items-center gap-2 text-sm py-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-foreground">{t.title}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
              {filterByFramework(quarterlyTasks).length > 0 && (
                <Card className="md:col-span-2">
                  <CardHeader><CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" /> Quarterly Activities</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {filterByFramework(quarterlyTasks).map(t => (
                        <div key={t.key} className="flex items-center gap-2 text-sm py-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <span className="text-foreground">{t.title}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default ComplianceCalendar;
