import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import InstructorLayout from "@/components/instructor/InstructorLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Users, BookOpen, Star, CheckCircle } from "lucide-react";

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "#10b981", "#f59e0b", "#ef4444"];

const InstructorAnalytics = () => {
  const { user } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<string>("all");

  const { data: courses } = useQuery({
    queryKey: ["instructor-courses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id, title")
        .eq("instructor_id", user?.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const courseIds = courses?.length
    ? selectedCourse === "all"
      ? courses.map(c => c.id)
      : [selectedCourse]
    : [];

  const { data: enrollmentData } = useQuery({
    queryKey: ["instructor-analytics-enrollments", user?.id, selectedCourse],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select("enrolled_at, course_id, progress, completed_at")
        .in("course_id", courseIds)
        .order("enrolled_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: courseIds.length > 0,
  });

  const { data: quizData } = useQuery({
    queryKey: ["instructor-analytics-quizzes", user?.id, selectedCourse],
    queryFn: async () => {
      const { data: quizzes } = await supabase
        .from("quizzes")
        .select("id, title")
        .in("course_id", courseIds);
      if (!quizzes?.length) return [];
      const { data: attempts, error } = await supabase
        .from("quiz_attempts")
        .select("quiz_id, score, total_points, passed")
        .in("quiz_id", quizzes.map(q => q.id))
        .not("completed_at", "is", null);
      if (error) throw error;
      return quizzes.map(quiz => {
        const qa = attempts?.filter(a => a.quiz_id === quiz.id) || [];
        const avgScore = qa.length > 0
          ? Math.round(qa.reduce((s, a) => s + ((a.score || 0) / (a.total_points || 1) * 100), 0) / qa.length)
          : 0;
        return {
          name: quiz.title.length > 20 ? quiz.title.substring(0, 20) + "..." : quiz.title,
          attempts: qa.length,
          passed: qa.filter(a => a.passed).length,
          failed: qa.filter(a => !a.passed).length,
          avgScore,
        };
      });
    },
    enabled: courseIds.length > 0,
  });

  const { data: reviewData } = useQuery({
    queryKey: ["instructor-analytics-reviews", user?.id, selectedCourse],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_reviews")
        .select("rating, comment, course_id")
        .in("course_id", courseIds);
      if (error) throw error;
      return data;
    },
    enabled: courseIds.length > 0,
  });

  const { data: lessonData } = useQuery({
    queryKey: ["instructor-analytics-lessons", user?.id, selectedCourse],
    queryFn: async () => {
      const { data: content } = await supabase
        .from("course_content")
        .select("id, title, course_id")
        .in("course_id", courseIds)
        .order("order_index");
      if (!content?.length) return [];
      const { data: completions } = await supabase
        .from("lesson_completions")
        .select("content_id")
        .in("content_id", content.map(c => c.id));
      // total enrolled per course
      const enrolledCounts: Record<string, number> = {};
      enrollmentData?.forEach(e => {
        enrolledCounts[e.course_id] = (enrolledCounts[e.course_id] || 0) + 1;
      });
      return content.map(c => ({
        name: c.title.length > 18 ? c.title.substring(0, 18) + "..." : c.title,
        completions: completions?.filter(lc => lc.content_id === c.id).length || 0,
        rate: enrolledCounts[c.course_id]
          ? Math.round(((completions?.filter(lc => lc.content_id === c.id).length || 0) / enrolledCounts[c.course_id]) * 100)
          : 0,
      }));
    },
    enabled: courseIds.length > 0 && !!enrollmentData,
  });

  // Enrollment trend
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split("T")[0];
  });
  const dailyEnrollments = last30Days.map(date => ({
    date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    enrollments: enrollmentData?.filter(e => e.enrolled_at.split("T")[0] === date).length || 0,
  }));

  // Progress distribution
  const progressDistribution = [
    { name: "0-25%", value: enrollmentData?.filter(e => (e.progress || 0) <= 25).length || 0 },
    { name: "26-50%", value: enrollmentData?.filter(e => (e.progress || 0) > 25 && (e.progress || 0) <= 50).length || 0 },
    { name: "51-75%", value: enrollmentData?.filter(e => (e.progress || 0) > 50 && (e.progress || 0) <= 75).length || 0 },
    { name: "76-99%", value: enrollmentData?.filter(e => (e.progress || 0) > 75 && !e.completed_at).length || 0 },
    { name: "Completed", value: enrollmentData?.filter(e => e.completed_at).length || 0 },
  ];

  // Rating distribution
  const ratingDist = [5, 4, 3, 2, 1].map(r => ({
    name: `${r} ★`,
    count: reviewData?.filter(rv => rv.rating === r).length || 0,
  }));
  const avgRating = reviewData?.length
    ? (reviewData.reduce((s, r) => s + r.rating, 0) / reviewData.length).toFixed(1)
    : "—";

  const completionRate = enrollmentData?.length
    ? Math.round((enrollmentData.filter(e => e.completed_at).length / enrollmentData.length) * 100)
    : 0;

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground mt-1">Detailed insights into your course performance</p>
          </div>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {courses?.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{enrollmentData?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Total Enrollments</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completionRate}%</p>
                <p className="text-xs text-muted-foreground">Completion Rate</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{avgRating}</p>
                <p className="text-xs text-muted-foreground">Avg Rating ({reviewData?.length || 0})</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{quizData?.reduce((s, q) => s + q.attempts, 0) || 0}</p>
                <p className="text-xs text-muted-foreground">Quiz Attempts</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Enrollment Trend */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Enrollment Trend (30 Days)</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyEnrollments}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="enrollments" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Progress Distribution */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Student Progress Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={progressDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ""}>
                      {progressDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Rating Distribution */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Course Ratings</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingDist} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={50} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Lesson Completion Rates */}
          {lessonData && lessonData.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-lg">Lesson Completion Rates</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={lessonData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={60} />
                      <YAxis tick={{ fontSize: 12 }} unit="%" />
                      <Tooltip formatter={(value: number) => `${value}%`} />
                      <Bar dataKey="rate" name="Completion %" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quiz Performance */}
          {quizData && quizData.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-lg">Quiz Performance</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={quizData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="passed" name="Passed" fill="#10b981" stackId="a" />
                      <Bar dataKey="failed" name="Failed" fill="#ef4444" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Students by Course */}
          {selectedCourse === "all" && courses && courses.length > 1 && (
            <Card>
              <CardHeader><CardTitle className="text-lg">Students by Course</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={courses.map(c => ({
                      name: c.title.length > 20 ? c.title.substring(0, 20) + "..." : c.title,
                      students: enrollmentData?.filter(e => e.course_id === c.id).length || 0,
                    }))} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" tick={{ fontSize: 12 }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                      <Tooltip />
                      <Bar dataKey="students" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </InstructorLayout>
  );
};

export default InstructorAnalytics;
