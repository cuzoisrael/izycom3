import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Pin, CheckCircle2, ChevronDown, ChevronUp, Send, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface DiscussionForumProps {
  courseId: string;
}

interface Discussion {
  id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  user_id: string;
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  reply_count: number;
}

interface Reply {
  id: string;
  content: string;
  is_solution: boolean;
  created_at: string;
  user_id: string;
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

const DiscussionForum = ({ courseId }: DiscussionForumProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showNewDiscussion, setShowNewDiscussion] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [expandedDiscussion, setExpandedDiscussion] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const { data: discussions, isLoading } = useQuery({
    queryKey: ["discussions", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("discussions")
        .select("id, title, content, is_pinned, created_at, user_id")
        .eq("course_id", courseId)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get user profiles
      const userIds = [...new Set(data?.map(d => d.user_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      profiles?.forEach(p => {
        profileMap[p.user_id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });

      // Get reply counts
      const discussionIds = data?.map(d => d.id) || [];
      const { data: replyCounts } = await supabase
        .from("discussion_replies")
        .select("discussion_id")
        .in("discussion_id", discussionIds);

      const counts: Record<string, number> = {};
      replyCounts?.forEach(r => {
        counts[r.discussion_id] = (counts[r.discussion_id] || 0) + 1;
      });

      return data?.map(d => ({
        ...d,
        profiles: profileMap[d.user_id] || null,
        reply_count: counts[d.id] || 0
      })) as Discussion[];
    },
    enabled: !!courseId,
  });

  const { data: replies } = useQuery({
    queryKey: ["discussion-replies", expandedDiscussion],
    queryFn: async () => {
      if (!expandedDiscussion) return [];
      const { data, error } = await supabase
        .from("discussion_replies")
        .select("id, content, is_solution, created_at, user_id")
        .eq("discussion_id", expandedDiscussion)
        .order("is_solution", { ascending: false })
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Get user profiles
      const userIds = [...new Set(data?.map(r => r.user_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profileMap: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      profiles?.forEach(p => {
        profileMap[p.user_id] = { full_name: p.full_name, avatar_url: p.avatar_url };
      });

      return data?.map(r => ({
        ...r,
        profiles: profileMap[r.user_id] || null
      })) as Reply[];
    },
    enabled: !!expandedDiscussion,
  });

  const createDiscussion = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");
      const { error } = await supabase
        .from("discussions")
        .insert({
          course_id: courseId,
          user_id: user.id,
          title: newTitle.trim(),
          content: newContent.trim(),
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
      setNewTitle("");
      setNewContent("");
      setShowNewDiscussion(false);
      toast({ title: "Discussion created!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createReply = useMutation({
    mutationFn: async () => {
      if (!user || !expandedDiscussion) throw new Error("Must be logged in");
      const { error } = await supabase
        .from("discussion_replies")
        .insert({
          discussion_id: expandedDiscussion,
          user_id: user.id,
          content: replyContent.trim(),
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussion-replies", expandedDiscussion] });
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
      setReplyContent("");
      toast({ title: "Reply posted!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-32 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <MessageSquare className="w-6 h-6" />
          Discussion Forum
        </h2>
        {user && (
          <Button onClick={() => setShowNewDiscussion(!showNewDiscussion)}>
            <Plus className="w-4 h-4 mr-2" />
            New Discussion
          </Button>
        )}
      </div>

      {showNewDiscussion && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Start a Discussion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Discussion title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <Textarea
              placeholder="What would you like to discuss?"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={4}
            />
            <div className="flex gap-2">
              <Button
                onClick={() => createDiscussion.mutate()}
                disabled={!newTitle.trim() || !newContent.trim() || createDiscussion.isPending}
              >
                Post Discussion
              </Button>
              <Button variant="outline" onClick={() => setShowNewDiscussion(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {discussions?.length === 0 ? (
        <Card className="p-8 text-center">
          <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No discussions yet. Be the first to start one!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {discussions?.map((discussion) => (
            <Card key={discussion.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div 
                  className="cursor-pointer"
                  onClick={() => setExpandedDiscussion(
                    expandedDiscussion === discussion.id ? null : discussion.id
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={discussion.profiles?.avatar_url || undefined} />
                        <AvatarFallback>
                          {discussion.profiles?.full_name?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{discussion.title}</h3>
                          {discussion.is_pinned && (
                            <Badge variant="secondary" className="gap-1">
                              <Pin className="w-3 h-3" />
                              Pinned
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {discussion.content}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{discussion.profiles?.full_name || "Anonymous"}</span>
                          <span>•</span>
                          <span>{formatDistanceToNow(new Date(discussion.created_at))} ago</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            {discussion.reply_count} replies
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      {expandedDiscussion === discussion.id ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                </div>

                {expandedDiscussion === discussion.id && (
                  <div className="mt-4 pt-4 border-t border-border space-y-4">
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="text-foreground whitespace-pre-wrap">{discussion.content}</p>
                    </div>

                    {replies?.map((reply) => (
                      <div key={reply.id} className="flex gap-3 pl-4 border-l-2 border-border">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={reply.profiles?.avatar_url || undefined} />
                          <AvatarFallback>
                            {reply.profiles?.full_name?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">
                              {reply.profiles?.full_name || "Anonymous"}
                            </span>
                            {reply.is_solution && (
                              <Badge className="gap-1 bg-green-500">
                                <CheckCircle2 className="w-3 h-3" />
                                Solution
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(reply.created_at))} ago
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    ))}

                    {user && (
                      <div className="flex gap-2 pt-2">
                        <Textarea
                          placeholder="Write a reply..."
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          rows={2}
                          className="flex-1"
                        />
                        <Button
                          onClick={() => createReply.mutate()}
                          disabled={!replyContent.trim() || createReply.isPending}
                          size="icon"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscussionForum;
