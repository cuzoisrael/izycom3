import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import InstructorLayout from "@/components/instructor/InstructorLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Users, Search, BookOpen, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

const InstructorStudents = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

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

  const { data: students, isLoading } = useQuery({
    queryKey: ["instructor-students", user?.id, courses],
    queryFn: async () => {
      if (!courses?.length) return [];
      const courseIds = courses.map(c => c.id);
      
      const { data, error } = await supabase
        .from("enrollments")
        .select("id, progress, completed_at, enrolled_at, course_id, user_id")
        .in("course_id", courseIds)
        .order("enrolled_at", { ascending: false });
      
      if (error) throw error;

      // Get user profiles
      const userIds = [...new Set(data?.map(e => e.user_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url");

      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      profiles?.forEach(p => {
        profileMap[p.user_id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });
      
      return data?.map(enrollment => ({
        ...enrollment,
        created_at: enrollment.enrolled_at,
        profiles: profileMap[enrollment.user_id] || { full_name: null, avatar_url: null },
        course: courses.find(c => c.id === enrollment.course_id),
      }));
    },
    enabled: !!courses?.length,
  });

  const filteredStudents = students?.filter(s => {
    const name = (s.profiles as any)?.full_name?.toLowerCase() || "";
    const email = (s.profiles as any)?.email?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Students</h1>
          <p className="text-muted-foreground mt-1">
            View and manage students enrolled in your courses
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Badge variant="secondary" className="gap-1">
            <Users className="w-4 h-4" />
            {students?.length || 0} total
          </Badge>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredStudents?.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {searchQuery ? "No students match your search." : "No students enrolled yet."}
            </p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredStudents?.map((enrollment) => {
              const profile = enrollment.profiles as any;
              return (
                <Card key={enrollment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={profile?.avatar_url} />
                        <AvatarFallback>
                          {profile?.full_name?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-foreground">
                            {profile?.full_name || "Anonymous"}
                          </h3>
                          {enrollment.completed_at && (
                            <Badge className="gap-1 bg-green-500">
                              <CheckCircle2 className="w-3 h-3" />
                              Completed
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {profile?.email}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {enrollment.course?.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Enrolled {formatDistanceToNow(new Date(enrollment.created_at))} ago
                          </span>
                        </div>
                      </div>
                      <div className="w-32 text-right">
                        <p className="text-sm font-medium mb-1">
                          {enrollment.progress || 0}% complete
                        </p>
                        <Progress value={enrollment.progress || 0} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </InstructorLayout>
  );
};

export default InstructorStudents;
