import { useState } from "react";
import { Star, ThumbsUp, MessageSquare } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

interface ReviewsSectionProps {
  courseId: string;
}

const ReviewsSection = ({ courseId }: ReviewsSectionProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Fetch reviews for this course
  const { data: reviews = [] } = useQuery({
    queryKey: ["course-reviews", courseId],
    queryFn: async () => {
      const { data: reviewsData, error } = await supabase
        .from("course_reviews")
        .select("*")
        .eq("course_id", courseId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch profiles for each review
      const userIds = [...new Set(reviewsData.map((r) => r.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profilesMap = new Map(
        profilesData?.map((p) => [p.user_id, p]) || []
      );

      return reviewsData.map((review) => ({
        ...review,
        profile: profilesMap.get(review.user_id) || null,
      }));
    },
  });

  // Check if user can review (has completed the course)
  const { data: canReview } = useQuery({
    queryKey: ["can-review", courseId, user?.id],
    queryFn: async () => {
      if (!user) return false;
      
      // Check if already reviewed
      const { data: existingReview } = await supabase
        .from("course_reviews")
        .select("id")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (existingReview) return false;

      // Check if completed the course
      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("completed_at")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .maybeSingle();

      return enrollment?.completed_at !== null;
    },
    enabled: !!user,
  });

  // Submit review mutation
  const submitReview = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("course_reviews").insert({
        course_id: courseId,
        user_id: user!.id,
        rating,
        comment,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-reviews", courseId] });
      queryClient.invalidateQueries({ queryKey: ["can-review", courseId] });
      setComment("");
      setRating(5);
      setShowForm(false);
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Calculate rating stats
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    return {
      stars,
      percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0,
    };
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Student Reviews</h2>

      {/* Rating Overview */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="text-5xl font-bold text-foreground">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex items-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.floor(averageRating)
                      ? "text-accent fill-accent"
                      : "text-muted-foreground"
                  }`}
                />
              ))}
            </div>
            <p className="text-muted-foreground mt-1">Course Rating</p>
            <p className="text-sm text-muted-foreground">
              {totalReviews.toLocaleString()} {totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>

          <div className="flex-1 space-y-3">
            {ratingDistribution.map((item) => (
              <div key={item.stars} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-20">
                  {[...Array(item.stars)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-accent fill-accent" />
                  ))}
                </div>
                <Progress value={item.percentage} className="flex-1 h-2" />
                <span className="text-sm text-muted-foreground w-12">
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Write Review Button/Form */}
      {canReview && (
        <div className="bg-card border border-border rounded-xl p-6">
          {!showForm ? (
            <Button onClick={() => setShowForm(true)} className="w-full">
              Write a Review
            </Button>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Your Review</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 cursor-pointer transition-colors ${
                          star <= rating
                            ? "text-accent fill-accent"
                            : "text-muted-foreground hover:text-accent"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                placeholder="Share your experience with this course..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => submitReview.mutate()}
                  disabled={submitReview.isPending}
                >
                  {submitReview.isPending ? "Submitting..." : "Submit Review"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No reviews yet. Be the first to review this course!
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="bg-card border border-border rounded-xl p-6"
            >
              <div className="flex items-start gap-4">
                <img
                  src={
                    review.profile?.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      review.profile?.full_name || "User"
                    )}&background=random`
                  }
                  alt={review.profile?.full_name || "User"}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-foreground">
                        {review.profile?.full_name || "Anonymous"}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? "text-accent fill-accent"
                                  : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewsSection;
