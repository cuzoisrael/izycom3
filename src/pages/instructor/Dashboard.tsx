import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import InstructorLayout from "@/components/instructor/InstructorLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, Star, TrendingUp, DollarSign, Clock } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const InstructorDashboard = () => {
  const { user } = useAuth();

  const { data: courses } = useQuery({
    queryKey: ["instructor-courses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("instructor_id", user?.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: enrollmentStats } = useQuery({
    queryKey: ["instructor-enrollments", user?.id],
    queryFn: async () => {
      if (!courses?.length) return { total: 0, recent: [] };
      
      const courseIds = courses.map(c => c.id);
      const { data, error } = await supabase
        .from("enrollments")
        .select("id, enrolled_at, course_id")
        .in("course_id", courseIds)
        .order("enrolled_at", { ascending: false });
      
      if (error) throw error;
      
      // Group by date for chart
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        return date.toISOString().split("T")[0];
      });
      
      const dailyCounts: Record<string, number> = {};
      data?.forEach(e => {
        const date = e.enrolled_at.split("T")[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      });
      
      const chartData = last30Days.map(date => ({
        date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        enrollments: dailyCounts[date] || 0,
      }));
      
      return { total: data?.length || 0, recent: chartData };
    },
    enabled: !!courses?.length,
  });

  const { data: reviewStats } = useQuery({
    queryKey: ["instructor-reviews", user?.id],
    queryFn: async () => {
      if (!courses?.length) return { average: 0, total: 0, distribution: [] };
      
      const courseIds = courses.map(c => c.id);
      const { data, error } = await supabase
        .from("course_reviews")
        .select("rating")
        .in("course_id", courseIds);
      
      if (error) throw error;
      
      const total = data?.length || 0;
      const average = total > 0 
        ? data.reduce((sum, r) => sum + r.rating, 0) / total 
        : 0;
      
      // Rating distribution
      const distribution = [5, 4, 3, 2, 1].map(rating => ({
        rating: `${rating}★`,
        count: data?.filter(r => r.rating === rating).length || 0,
      }));
      
      return { average: Math.round(average * 10) / 10, total, distribution };
    },
    enabled: !!courses?.length,
  });

  const { data: completionStats } = useQuery({
    queryKey: ["instructor-completions", user?.id],
    queryFn: async () => {
      if (!courses?.length) return { completed: 0, inProgress: 0 };
      
      const courseIds = courses.map(c => c.id);
      const { data, error } = await supabase
        .from("enrollments")
        .select("completed_at, progress")
        .in("course_id", courseIds);
      
      if (error) throw error;
      
      return {
        completed: data?.filter(e => e.completed_at).length || 0,
        inProgress: data?.filter(e => !e.completed_at && (e.progress || 0) > 0).length || 0,
      };
    },
    enabled: !!courses?.length,
  });

  const totalRevenue = courses?.reduce((sum, c) => {
    const enrollments = enrollmentStats?.total || 0;
    return sum + (Number(c.price) || 0);
  }, 0) || 0;

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Instructor Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of your courses and student engagement
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Courses
              </CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{courses?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {courses?.filter(c => c.is_published).length || 0} published
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Students
              </CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{enrollmentStats?.total || 0}</div>
              <p className="text-xs text-muted-foreground">
                {completionStats?.completed || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Rating
              </CardTitle>
              <Star className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reviewStats?.average || "N/A"}</div>
              <p className="text-xs text-muted-foreground">
                from {reviewStats?.total || 0} reviews
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Completion Rate
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {enrollmentStats?.total 
                  ? Math.round((completionStats?.completed || 0) / enrollmentStats.total * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {completionStats?.inProgress || 0} in progress
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Enrollment Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={enrollmentStats?.recent || []}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      className="text-muted-foreground"
                    />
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
              <CardTitle className="text-lg">Rating Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reviewStats?.distribution || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis 
                      type="category" 
                      dataKey="rating" 
                      tick={{ fontSize: 12 }}
                      width={40}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="hsl(var(--primary))"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Courses */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courses?.slice(0, 5).map((course) => (
                <div key={course.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  <img
                    src={course.thumbnail_url || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=100&h=60&fit=crop"}
                    alt={course.title}
                    className="w-20 h-12 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{course.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Students
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.duration || "Self-paced"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">₦{Number(course.price || 0).toLocaleString()}</p>
                    <span className={`text-xs ${course.is_published ? "text-green-500" : "text-muted-foreground"}`}>
                      {course.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                </div>
              ))}
              {(!courses || courses.length === 0) && (
                <p className="text-center text-muted-foreground py-8">
                  You haven't created any courses yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </InstructorLayout>
  );
};

export default InstructorDashboard;
