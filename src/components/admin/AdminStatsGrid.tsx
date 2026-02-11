import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, UserPlus, Eye, Award, MessageCircle } from "lucide-react";

interface AdminStats {
  totalCourses: number;
  totalUsers: number;
  totalEnrollments: number;
  totalViews: number;
  totalBadgesEarned: number;
  totalDiscussions: number;
}

interface AdminStatsGridProps {
  stats: AdminStats;
  loading: boolean;
}

const AdminStatsGrid = ({ stats, loading }: AdminStatsGridProps) => {
  const statCards = [
    { title: "Total Courses", value: stats.totalCourses, icon: BookOpen, color: "text-primary", bgColor: "bg-primary/10" },
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "text-accent", bgColor: "bg-accent/10" },
    { title: "Enrollments", value: stats.totalEnrollments, icon: UserPlus, color: "text-green-600", bgColor: "bg-green-100" },
    { title: "Content Views", value: stats.totalViews, icon: Eye, color: "text-blue-600", bgColor: "bg-blue-100" },
    { title: "Badges Earned", value: stats.totalBadgesEarned, icon: Award, color: "text-amber-600", bgColor: "bg-amber-100" },
    { title: "Discussions", value: stats.totalDiscussions, icon: MessageCircle, color: "text-purple-600", bgColor: "bg-purple-100" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {statCards.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? <div className="h-8 w-16 bg-muted animate-pulse rounded" /> : stat.value.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AdminStatsGrid;
