import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function useBookmarks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: bookmarkedIds = new Set<string>(), isLoading } = useQuery({
    queryKey: ["bookmarks", user?.id],
    queryFn: async () => {
      if (!user) return new Set<string>();
      const { data, error } = await supabase
        .from("course_bookmarks")
        .select("course_id")
        .eq("user_id", user.id);
      if (error) throw error;
      return new Set(data.map((b) => b.course_id));
    },
    enabled: !!user,
  });

  const toggleBookmark = useMutation({
    mutationFn: async (courseId: string) => {
      if (!user) throw new Error("Must be logged in");
      const isBookmarked = bookmarkedIds.has(courseId);
      if (isBookmarked) {
        const { error } = await supabase
          .from("course_bookmarks")
          .delete()
          .eq("user_id", user.id)
          .eq("course_id", courseId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("course_bookmarks")
          .insert({ user_id: user.id, course_id: courseId });
        if (error) throw error;
      }
      return { courseId, wasBookmarked: isBookmarked };
    },
    onSuccess: ({ wasBookmarked }) => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success(wasBookmarked ? "Removed from wishlist" : "Added to wishlist");
    },
    onError: () => {
      toast.error("Failed to update wishlist");
    },
  });

  return { bookmarkedIds, isLoading, toggleBookmark: toggleBookmark.mutate };
}
