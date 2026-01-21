import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Users, BookOpen, Eye, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";

interface ChartData {
  name: string;
  value: number;
}

const Analytics = () => {
  const [timeRange, setTimeRange] = useState("30");
  const [loading, setLoading] = useState(true);
  const [enrollmentData, setEnrollmentData] = useState<ChartData[]>([]);
  const [viewsData, setViewsData] = useState<ChartData[]>([]);
  const [courseDistribution, setCourseDistribution] = useState<ChartData[]>([]);
  const [stats, setStats] = useState({
    totalEnrollments: 0,
    totalViews: 0,
    avgCompletion: 0,
    activeUsers: 0,
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);

      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(timeRange));

      // Fetch enrollments
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("enrolled_at, course_id, progress")
        .gte("enrolled_at", daysAgo.toISOString());

      // Fetch content views
      const { data: views } = await supabase
        .from("content_views")
        .select("viewed_at")
        .gte("viewed_at", daysAgo.toISOString());

      // Fetch courses for distribution
      const { data: courses } = await supabase
        .from("courses")
        .select("id, title");

      // Process enrollment data by day
      const enrollmentByDay: Record<string, number> = {};
      const viewsByDay: Record<string, number> = {};
      const courseEnrollments: Record<string, number> = {};

      enrollments?.forEach((e) => {
        const day = new Date(e.enrolled_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        enrollmentByDay[day] = (enrollmentByDay[day] || 0) + 1;
        courseEnrollments[e.course_id] = (courseEnrollments[e.course_id] || 0) + 1;
      });

      views?.forEach((v) => {
        const day = new Date(v.viewed_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        viewsByDay[day] = (viewsByDay[day] || 0) + 1;
      });

      // Generate last N days
      const days: string[] = [];
      for (let i = parseInt(timeRange) - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
      }

      setEnrollmentData(days.slice(-7).map((day) => ({ name: day, value: enrollmentByDay[day] || 0 })));
      setViewsData(days.slice(-7).map((day) => ({ name: day, value: viewsByDay[day] || 0 })));

      // Course distribution
      const courseData = courses?.map((course) => ({
        name: course.title.length > 20 ? course.title.substring(0, 20) + "..." : course.title,
        value: courseEnrollments[course.id] || 0,
      })).filter((c) => c.value > 0).slice(0, 5) || [];
      
      setCourseDistribution(courseData);

      // Calculate stats
      const avgProgress = enrollments?.length 
        ? enrollments.reduce((acc, e) => acc + (e.progress || 0), 0) / enrollments.length 
        : 0;

      setStats({
        totalEnrollments: enrollments?.length || 0,
        totalViews: views?.length || 0,
        avgCompletion: Math.round(avgProgress),
        activeUsers: new Set(enrollments?.map((e) => e.course_id)).size,
      });

      setLoading(false);
    };

    fetchAnalytics();
  }, [timeRange]);

  const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "#10B981", "#6366F1", "#F59E0B"];

  const statCards = [
    { title: "New Enrollments", value: stats.totalEnrollments, icon: Users, color: "text-primary" },
    { title: "Content Views", value: stats.totalViews, icon: Eye, color: "text-accent" },
    { title: "Avg Completion", value: `${stats.avgCompletion}%`, icon: TrendingUp, color: "text-green-600" },
    { title: "Active Courses", value: stats.activeUsers, icon: BookOpen, color: "text-blue-600" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">Track course performance and user engagement</p>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? (
                    <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                  ) : (
                    stat.value
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Enrollments Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={enrollmentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px" 
                      }} 
                    />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Views</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={viewsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px" 
                      }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(var(--accent))" 
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--accent))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Top Courses by Enrollment</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : courseDistribution.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No enrollment data available yet
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={courseDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {courseDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          background: "hsl(var(--card))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px" 
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Analytics;
