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

  const { data: enrollmentData } = useQuery({
    queryKey: ["instructor-analytics-enrollments", user?.id, selectedCourse],
    queryFn: async () => {
      if (!courses?.length) return [];
      const courseIds = selectedCourse === "all" 
        ? courses.map(c => c.id) 
        : [selectedCourse];
      
      const { data, error } = await supabase
        .from("enrollments")
        .select("enrolled_at, course_id, progress, completed_at")
        .in("course_id", courseIds)
        .order("enrolled_at", { ascending: true });
      
      if (error) throw error;
      return data;
    },
    enabled: !!courses?.length,
  });

  const { data: quizData } = useQuery({
    queryKey: ["instructor-analytics-quizzes", user?.id, selectedCourse],
    queryFn: async () => {
      if (!courses?.length) return [];
      const courseIds = selectedCourse === "all" 
        ? courses.map(c => c.id) 
        : [selectedCourse];
      
      const { data: quizzes } = await supabase
        .from("quizzes")
        .select("id, title")
        .in("course_id", courseIds);
      
      if (!quizzes?.length) return [];
      
      const quizIds = quizzes.map(q => q.id);
      const { data: attempts, error } = await supabase
        .from("quiz_attempts")
        .select("quiz_id, score, total_points, passed")
        .in("quiz_id", quizIds)
        .not("completed_at", "is", null);
      
      if (error) throw error;
      
      return quizzes.map(quiz => {
        const quizAttempts = attempts?.filter(a => a.quiz_id === quiz.id) || [];
        const passed = quizAttempts.filter(a => a.passed).length;
        const failed = quizAttempts.filter(a => !a.passed).length;
        const avgScore = quizAttempts.length > 0
          ? quizAttempts.reduce((sum, a) => sum + ((a.score || 0) / (a.total_points || 1) * 100), 0) / quizAttempts.length
          : 0;
        
        return {
          name: quiz.title,
          attempts: quizAttempts.length,
          passed,
          failed,
          avgScore: Math.round(avgScore),
        };
      });
    },
    enabled: !!courses?.length,
  });

  // Process enrollment data for charts
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toISOString().split("T")[0];
  });

  const dailyEnrollments = last30Days.map(date => {
    const count = enrollmentData?.filter(e => e.enrolled_at.split("T")[0] === date).length || 0;
    return {
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      enrollments: count,
    };
  });

  // Progress distribution
  const progressDistribution = [
    { name: "0-25%", value: enrollmentData?.filter(e => (e.progress || 0) <= 25).length || 0 },
    { name: "26-50%", value: enrollmentData?.filter(e => (e.progress || 0) > 25 && (e.progress || 0) <= 50).length || 0 },
    { name: "51-75%", value: enrollmentData?.filter(e => (e.progress || 0) > 50 && (e.progress || 0) <= 75).length || 0 },
    { name: "76-99%", value: enrollmentData?.filter(e => (e.progress || 0) > 75 && !e.completed_at).length || 0 },
    { name: "Completed", value: enrollmentData?.filter(e => e.completed_at).length || 0 },
  ];

  // Course distribution
  const courseDistribution = courses?.map(course => ({
    name: course.title.length > 20 ? course.title.substring(0, 20) + "..." : course.title,
    students: enrollmentData?.filter(e => e.course_id === course.id).length || 0,
  })) || [];

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground mt-1">
              Detailed insights into your course performance
            </p>
          </div>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {courses?.map(course => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Enrollment Trend (30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyEnrollments}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="enrollments"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary) / 0.2)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Student Progress Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={progressDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ""}
                    >
                      {progressDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {selectedCourse === "all" && courses && courses.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Students by Course</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={courseDistribution} layout="vertical">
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

          {quizData && quizData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quiz Performance</CardTitle>
              </CardHeader>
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
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{enrollmentData?.length || 0}</p>
              <p className="text-sm text-muted-foreground">Total Enrollments</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">
                {enrollmentData?.filter(e => e.completed_at).length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Completions</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">
                {enrollmentData?.length 
                  ? Math.round(enrollmentData.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollmentData.length)
                  : 0}%
              </p>
              <p className="text-sm text-muted-foreground">Avg Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">
                {quizData?.reduce((sum, q) => sum + q.attempts, 0) || 0}
              </p>
              <p className="text-sm text-muted-foreground">Quiz Attempts</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </InstructorLayout>
  );
};

export default InstructorAnalytics;
