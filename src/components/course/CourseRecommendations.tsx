import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRecentlyViewed } from "@/lib/recentlyViewed";

interface CourseRecommendationsProps {
  /** Pass pre-fetched courses to avoid duplicate queries, or omit to self-fetch */
  courses?: any[];
  /** Exclude these course IDs (e.g. the current course) */
  excludeIds?: string[];
  variant?: "horizontal" | "grid";
  title?: string;
  maxItems?: number;
}

const CourseRecommendations = ({
  courses: propCourses,
  excludeIds = [],
  variant = "horizontal",
  title = "Recommended for You",
  maxItems = 6,
}: CourseRecommendationsProps) => {
  const { user } = useAuth();

  // Self-fetch courses if not provided
  const { data: fetchedCourses } = useQuery({
    queryKey: ["all-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true);
      if (error) throw error;
      return data;
    },
    enabled: !propCourses,
  });

  const courses = propCourses || fetchedCourses;

  const { data: enrollments } = useQuery({
    queryKey: ["user-enrolled-courses-rec", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id, courses(title, category, level)")
        .eq("user_id", user.id);
      if (error) throw error;
      return data?.map((e: any) => ({
        id: e.course_id,
        title: e.courses?.title,
        category: e.courses?.category,
        level: e.courses?.level,
      })) || [];
    },
    enabled: !!user,
  });

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["ai-recommendations", user?.id, courses?.length, excludeIds.join(",")],
    queryFn: async () => {
      if (!courses?.length) return [];

      const recentIds = getRecentlyViewed().map((r) => r.id);
      const recentCourses = recentIds
        .map((id) => courses.find((c) => c.id === id))
        .filter(Boolean)
        .map((c: any) => ({ title: c.title, category: c.category }));

      const enrolledIds = new Set([
        ...(enrollments?.map((e) => e.id) || []),
        ...excludeIds,
      ]);
      const availableCourses = courses
        .filter((c) => !enrolledIds.has(c.id))
        .map((c) => ({ id: c.id, title: c.title, category: c.category, level: c.level }));

      if (availableCourses.length === 0) return [];

      const { data, error } = await supabase.functions.invoke("recommend-courses", {
        body: {
          enrolledCourses: enrollments || [],
          recentlyViewed: recentCourses,
          allCourses: availableCourses,
        },
      });

      if (error) {
        console.error("Recommendation error:", error);
        return [];
      }

      const recs = data?.recommendations || [];
      return recs
        .slice(0, maxItems)
        .map((r: any) => ({
          ...courses.find((c) => c.id === r.course_id),
          reason: r.reason,
        }))
        .filter((r: any) => r?.id);
    },
    enabled: !!user && !!courses?.length && enrollments !== undefined,
    staleTime: 1000 * 60 * 10,
  });

  if (!user || isLoading) {
    if (!user) return null;
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          {title}
        </h2>
        <div className={variant === "horizontal" ? "flex gap-4 overflow-x-auto pb-2" : "grid md:grid-cols-2 xl:grid-cols-3 gap-4"}>
          {[1, 2, 3].map((i) => (
            <div key={i} className={variant === "horizontal" ? "shrink-0 w-64" : ""}>
              <Skeleton className="aspect-video rounded-lg mb-2" />
              <Skeleton className="h-4 w-3/4 mb-1" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations?.length) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" />
        {title}
      </h2>
      <div className={variant === "horizontal" ? "flex gap-4 overflow-x-auto pb-2" : "grid md:grid-cols-2 xl:grid-cols-3 gap-4"}>
        {recommendations.map((course: any) => (
          <Link
            key={course.id}
            to={`/course/${course.id}`}
            className={`group ${variant === "horizontal" ? "shrink-0 w-64" : ""}`}
          >
            <Card className="overflow-hidden hover:shadow-card-hover transition-all duration-300 h-full">
              <div className="aspect-video relative overflow-hidden bg-muted">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                {course.category && (
                  <Badge className="absolute top-2 left-2 bg-primary/90">{course.category}</Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-medium text-foreground text-sm line-clamp-2 group-hover:text-primary transition-colors mb-1">
                  {course.title}
                </h3>
                {course.reason && (
                  <p className="text-xs text-muted-foreground line-clamp-2 italic">
                    {course.reason}
                  </p>
                )}
                <div className="flex items-center justify-between mt-3">
                  <span className="text-sm font-semibold text-primary">
                    {Number(course.price) === 0 ? "Free" : `₦${Number(course.price).toLocaleString()}`}
                  </span>
                  <Button variant="ghost" size="sm" className="text-xs">
                    View →
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CourseRecommendations;
