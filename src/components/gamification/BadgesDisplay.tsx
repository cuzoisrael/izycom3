import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Award, Rocket, BookOpen, CheckCircle, Brain, MessageCircle, Heart, Trophy, Star } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  award: <Award className="w-6 h-6" />,
  rocket: <Rocket className="w-6 h-6" />,
  "book-open": <BookOpen className="w-6 h-6" />,
  "check-circle": <CheckCircle className="w-6 h-6" />,
  brain: <Brain className="w-6 h-6" />,
  "message-circle": <MessageCircle className="w-6 h-6" />,
  heart: <Heart className="w-6 h-6" />,
  trophy: <Trophy className="w-6 h-6" />,
  star: <Star className="w-6 h-6" />,
};

interface Badge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  points_reward: number;
}

const BadgesDisplay = () => {
  const { user } = useAuth();

  const { data: allBadges } = useQuery({
    queryKey: ["badges"],
    queryFn: async () => {
      const { data, error } = await supabase.from("badges").select("*");
      if (error) throw error;
      return data as Badge[];
    },
  });

  const { data: earnedBadgeIds } = useQuery({
    queryKey: ["user-badges", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_badges")
        .select("badge_id")
        .eq("user_id", user!.id);
      if (error) throw error;
      return new Set(data.map((b) => b.badge_id));
    },
    enabled: !!user?.id,
  });

  const { data: totalPoints } = useQuery({
    queryKey: ["user-total-points", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_points")
        .select("points")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data.reduce((sum, p) => sum + p.points, 0);
    },
    enabled: !!user?.id,
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-accent" />
            My Badges
          </CardTitle>
          <span className="text-sm font-bold text-primary">{totalPoints || 0} pts</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-3">
          {allBadges?.map((badge) => {
            const earned = earnedBadgeIds?.has(badge.id);
            return (
              <Tooltip key={badge.id}>
                <TooltipTrigger asChild>
                  <div
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all ${
                      earned
                        ? "bg-accent/10 border-accent/30 text-accent"
                        : "bg-muted/30 border-border text-muted-foreground opacity-50"
                    }`}
                  >
                    {iconMap[badge.icon] || <Award className="w-6 h-6" />}
                    <span className="text-[10px] font-medium text-center leading-tight">{badge.name}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-semibold">{badge.name}</p>
                  <p className="text-xs">{badge.description}</p>
                  <p className="text-xs text-accent">+{badge.points_reward} pts</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default BadgesDisplay;
