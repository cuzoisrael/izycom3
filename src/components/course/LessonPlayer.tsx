import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Play, Lock, FileText, Video, File } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  content_type: string | null;
  duration: string | null;
  is_preview: boolean | null;
  order_index: number | null;
}

interface LessonPlayerProps {
  courseId: string;
  courseName: string;
  lessons: Lesson[];
  isEnrolled: boolean;
}

const LessonPlayer = ({ courseId, courseName, lessons, isEnrolled }: LessonPlayerProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(
    lessons[0] || null
  );

  // Fetch completed lessons for this user
  const { data: completedLessons = [] } = useQuery({
    queryKey: ["lesson-completions", courseId, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_completions")
        .select("content_id")
        .eq("user_id", user!.id);

      if (error) throw error;
      return data.map((lc) => lc.content_id);
    },
    enabled: !!user && isEnrolled,
  });

  // Mark lesson as complete
  const markComplete = useMutation({
    mutationFn: async (contentId: string) => {
      const { error } = await supabase.from("lesson_completions").insert({
        user_id: user!.id,
        content_id: contentId,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lesson-completions", courseId],
      });
      queryClient.invalidateQueries({
        queryKey: ["user-enrollments", user?.id],
      });
      toast({
        title: "Lesson completed!",
        description: "Your progress has been updated.",
      });

      // Check if this was the last lesson — send completion email
      const newCompletedCount = completedLessons.length + 1;
      if (newCompletedCount >= lessons.length && user) {
        supabase.functions.invoke("send-enrollment-email", {
          body: {
            type: "completion",
            courseId,
            courseName,
            userEmail: user.email,
            userName: user.user_metadata?.full_name || user.email?.split("@")[0],
          },
        }).catch(() => {/* non-critical */});
      }
    },
    onError: (error: any) => {
      // Handle duplicate entry (already completed)
      if (error.code === "23505") {
        toast({
          title: "Already completed",
          description: "You've already completed this lesson.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to mark lesson as complete.",
          variant: "destructive",
        });
      }
    },
  });

  // Mark lesson as incomplete
  const markIncomplete = useMutation({
    mutationFn: async (contentId: string) => {
      const { error } = await supabase
        .from("lesson_completions")
        .delete()
        .eq("user_id", user!.id)
        .eq("content_id", contentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lesson-completions", courseId],
      });
      queryClient.invalidateQueries({
        queryKey: ["user-enrollments", user?.id],
      });
    },
  });

  const progress =
    lessons.length > 0
      ? Math.round((completedLessons.length / lessons.length) * 100)
      : 0;

  const getContentIcon = (type: string | null) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4" />;
      case "document":
      case "pdf":
        return <FileText className="w-4 h-4" />;
      default:
        return <File className="w-4 h-4" />;
    }
  };

  const isLessonAccessible = (lesson: Lesson) => {
    return isEnrolled || lesson.is_preview;
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      {isEnrolled && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Course Progress
            </span>
            <span className="text-sm text-primary font-semibold">
              {progress}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {completedLessons.length} of {lessons.length} lessons completed
          </p>
        </div>
      )}

      {/* Lessons List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Course Content</h3>
        </div>
        <div className="divide-y divide-border">
          {lessons.map((lesson, index) => {
            const isCompleted = completedLessons.includes(lesson.id);
            const isAccessible = isLessonAccessible(lesson);
            const isSelected = selectedLesson?.id === lesson.id;

            return (
              <div
                key={lesson.id}
                className={cn(
                  "flex items-center gap-4 p-4 transition-colors",
                  isAccessible
                    ? "cursor-pointer hover:bg-muted/50"
                    : "opacity-60",
                  isSelected && "bg-muted/50"
                )}
                onClick={() => isAccessible && setSelectedLesson(lesson)}
              >
                {/* Completion Status */}
                <div className="shrink-0">
                  {isEnrolled ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isCompleted) {
                          markIncomplete.mutate(lesson.id);
                        } else {
                          markComplete.mutate(lesson.id);
                        }
                      }}
                      disabled={
                        markComplete.isPending || markIncomplete.isPending
                      }
                      className="focus:outline-none"
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6 text-green-500 fill-green-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" />
                      )}
                    </button>
                  ) : isAccessible ? (
                    <Play className="w-5 h-5 text-primary" />
                  ) : (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>

                {/* Lesson Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {index + 1}.
                    </span>
                    <h4
                      className={cn(
                        "font-medium truncate",
                        isCompleted
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      )}
                    >
                      {lesson.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    {getContentIcon(lesson.content_type)}
                    <span>{lesson.duration || "5 min"}</span>
                    {lesson.is_preview && (
                      <span className="text-primary font-medium">Preview</span>
                    )}
                  </div>
                </div>

                {/* Complete Button */}
                {isEnrolled && !isCompleted && isAccessible && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      markComplete.mutate(lesson.id);
                    }}
                    disabled={markComplete.isPending}
                  >
                    {markComplete.isPending ? "Saving..." : "Mark Complete"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LessonPlayer;
