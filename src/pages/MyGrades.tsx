import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, Search, ArrowUpDown, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GradeRow {
  quizTitle: string;
  courseTitle: string;
  score: number;
  totalPoints: number;
  percentage: number;
  passed: boolean;
  completedAt: string;
}

const MyGrades = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [courseFilter, setCourseFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<"date" | "score" | "quiz">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  const { data: grades, isLoading } = useQuery({
    queryKey: ["my-grades", user?.id],
    queryFn: async () => {
      const { data: attempts, error } = await supabase
        .from("quiz_attempts")
        .select(`
          score,
          total_points,
          passed,
          completed_at,
          quizzes (
            title,
            courses (
              id,
              title
            )
          )
        `)
        .eq("user_id", user!.id)
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: false });

      if (error) throw error;

      return (attempts || []).map((a: any) => ({
        quizTitle: a.quizzes?.title || "Quiz",
        courseTitle: a.quizzes?.courses?.title || "Course",
        courseId: a.quizzes?.courses?.id || "",
        score: a.score || 0,
        totalPoints: a.total_points || 1,
        percentage: Math.round(((a.score || 0) / (a.total_points || 1)) * 100),
        passed: !!a.passed,
        completedAt: a.completed_at,
      }));
    },
    enabled: !!user?.id,
  });

  const courseNames = [...new Set(grades?.map(g => g.courseTitle) || [])];

  const filtered = (grades || [])
    .filter(g => courseFilter === "all" || g.courseTitle === courseFilter)
    .filter(g => !searchTerm || g.quizTitle.toLowerCase().includes(searchTerm.toLowerCase()) || g.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortField === "date") return dir * (new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
      if (sortField === "score") return dir * (a.percentage - b.percentage);
      return dir * a.quizTitle.localeCompare(b.quizTitle);
    });

  const avgScore = filtered.length
    ? Math.round(filtered.reduce((s, g) => s + g.percentage, 0) / filtered.length)
    : 0;
  const passRate = filtered.length
    ? Math.round((filtered.filter(g => g.passed).length / filtered.length) * 100)
    : 0;

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  );
  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="pt-28 pb-8 bg-gradient-to-br from-primary via-primary/95 to-primary/90">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-primary-foreground mb-1">My Grades</h1>
          <p className="text-primary-foreground/70">Track your quiz results across all courses</p>
        </div>
      </section>

      <section className="py-8">
        <div className="container mx-auto px-4 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{filtered.length}</p>
                <p className="text-xs text-muted-foreground">Quizzes Taken</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{avgScore}%</p>
                <p className="text-xs text-muted-foreground">Average Score</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{passRate}%</p>
                <p className="text-xs text-muted-foreground">Pass Rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search quizzes..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courseNames.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-12 text-center">
                  <Award className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <h3 className="text-lg font-semibold mb-1">No grades yet</h3>
                  <p className="text-muted-foreground text-sm">Complete quizzes in your courses to see grades here.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="gap-1 -ml-3" onClick={() => toggleSort("quiz")}>
                          Quiz <ArrowUpDown className="w-3 h-3" />
                        </Button>
                      </TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="gap-1 -ml-3" onClick={() => toggleSort("score")}>
                          Score <ArrowUpDown className="w-3 h-3" />
                        </Button>
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="gap-1 -ml-3" onClick={() => toggleSort("date")}>
                          Date <ArrowUpDown className="w-3 h-3" />
                        </Button>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((g, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{g.quizTitle}</TableCell>
                        <TableCell className="text-muted-foreground">{g.courseTitle}</TableCell>
                        <TableCell>
                          <span className="font-semibold">{g.score}/{g.totalPoints}</span>
                          <span className="text-muted-foreground ml-1 text-xs">({g.percentage}%)</span>
                        </TableCell>
                        <TableCell>
                          {g.passed ? (
                            <Badge className="bg-green-500/10 text-green-700 border-green-200 gap-1">
                              <CheckCircle className="w-3 h-3" /> Passed
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="w-3 h-3" /> Failed
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(g.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyGrades;
