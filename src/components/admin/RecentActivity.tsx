import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserPlus, BookOpen, MessageCircle, Award } from "lucide-react";

const RecentActivity = () => {
  const { data: recentEnrollments } = useQuery({
    queryKey: ["admin-recent-enrollments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select("id, enrolled_at, user_id, course_id, courses(title), progress")
        .order("enrolled_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return data;
    },
  });

  const { data: recentDiscussions } = useQuery({
    queryKey: ["admin-recent-discussions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("discussions")
        .select("id, title, created_at, course_id, courses(title)")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

  const activities = [
    ...(recentEnrollments?.map((e) => ({
      id: e.id,
      type: "enrollment" as const,
      text: `New enrollment in "${(e.courses as any)?.title || "a course"}"`,
      time: e.enrolled_at,
      icon: <UserPlus className="w-4 h-4" />,
      color: "bg-green-100 text-green-600",
    })) || []),
    ...(recentDiscussions?.map((d) => ({
      id: d.id,
      type: "discussion" as const,
      text: `"${d.title}" in ${(d.courses as any)?.title || "a course"}`,
      time: d.created_at,
      icon: <MessageCircle className="w-4 h-4" />,
      color: "bg-purple-100 text-purple-600",
    })) || []),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-muted-foreground text-sm">No recent activity yet.</p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className={`p-1.5 rounded-full ${activity.color}`}>{activity.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{activity.text}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(activity.time).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs capitalize shrink-0">{activity.type}</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
