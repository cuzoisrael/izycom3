import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  total_points: number;
  badge_count: number;
}

const Leaderboard = () => {
  const { data: leaders, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_leaderboard", { limit_count: 10 });
      if (error) throw error;
      return data as LeaderboardEntry[];
    },
  });

  const rankIcons = [
    <Trophy className="w-5 h-5 text-yellow-500" />,
    <Medal className="w-5 h-5 text-gray-400" />,
    <Award className="w-5 h-5 text-amber-700" />,
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-accent" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : !leaders?.length ? (
          <p className="text-muted-foreground text-sm text-center py-6">
            No activity yet. Start learning to earn points!
          </p>
        ) : (
          <div className="space-y-2">
            {leaders.map((leader, index) => (
              <div
                key={leader.user_id}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  index === 0 ? "bg-accent/10 border border-accent/20" : "hover:bg-muted/50"
                }`}
              >
                <span className="w-8 flex justify-center">
                  {index < 3 ? rankIcons[index] : (
                    <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
                  )}
                </span>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={leader.avatar_url || undefined} />
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {(leader.full_name || "U")[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {leader.full_name || "Anonymous"}
                  </p>
                  <p className="text-xs text-muted-foreground">{leader.badge_count} badges</p>
                </div>
                <span className="text-sm font-bold text-primary">{leader.total_points} pts</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Leaderboard;
