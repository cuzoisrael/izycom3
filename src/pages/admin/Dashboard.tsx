import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminStatsGrid from "@/components/admin/AdminStatsGrid";
import RecentActivity from "@/components/admin/RecentActivity";
import Leaderboard from "@/components/gamification/Leaderboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Stats {
  totalCourses: number;
  totalUsers: number;
  totalEnrollments: number;
  totalViews: number;
  totalBadgesEarned: number;
  totalDiscussions: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0, totalUsers: 0, totalEnrollments: 0,
    totalViews: 0, totalBadgesEarned: 0, totalDiscussions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [enrollmentChart, setEnrollmentChart] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [courses, profiles, enrollments, views, badges, discussions] = await Promise.all([
          supabase.from("courses").select("id", { count: "exact", head: true }),
          supabase.from("profiles").select("id", { count: "exact", head: true }),
          supabase.from("enrollments").select("id", { count: "exact", head: true }),
          supabase.from("content_views").select("id", { count: "exact", head: true }),
          supabase.from("user_badges").select("id", { count: "exact", head: true }),
          supabase.from("discussions").select("id", { count: "exact", head: true }),
        ]);

        setStats({
          totalCourses: courses.count || 0,
          totalUsers: profiles.count || 0,
          totalEnrollments: enrollments.count || 0,
          totalViews: views.count || 0,
          totalBadgesEarned: badges.count || 0,
          totalDiscussions: discussions.count || 0,
        });

        // Enrollment trend (last 7 days)
        const daysAgo = new Date();
        daysAgo.setDate(daysAgo.getDate() - 7);
        const { data: recentEnrollments } = await supabase
          .from("enrollments")
          .select("enrolled_at")
          .gte("enrolled_at", daysAgo.toISOString());

        const byDay: Record<string, number> = {};
        recentEnrollments?.forEach((e) => {
          const day = new Date(e.enrolled_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
          byDay[day] = (byDay[day] || 0) + 1;
        });

        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          days.push({ name: label, value: byDay[label] || 0 });
        }
        setEnrollmentChart(days);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to the IZYCOM LMS admin panel</p>
        </div>

        <AdminStatsGrid stats={stats} loading={loading} />

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Enrollments (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[250px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={enrollmentChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          <Leaderboard />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RecentActivity />
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-muted-foreground text-sm">
                Use the sidebar to manage courses, users, content, and analytics.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
