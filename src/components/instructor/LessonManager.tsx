import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, GripVertical, Trash2, Video, FileText, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

interface LessonManagerProps {
  courseId: string;
}

const LessonManager = ({ courseId }: LessonManagerProps) => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content_type: "video",
    content_url: "",
    duration: "",
    is_preview: false,
  });

  const { data: lessons, isLoading } = useQuery({
    queryKey: ["course-content", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_content")
        .select("*")
        .eq("course_id", courseId)
        .order("order_index");
      if (error) throw error;
      return data;
    },
  });

  const addLesson = useMutation({
    mutationFn: async () => {
      const maxOrder = lessons?.length ? Math.max(...lessons.map(l => l.order_index || 0)) + 1 : 0;
      const { error } = await supabase
        .from("course_content")
        .insert({
          course_id: courseId,
          title: formData.title,
          content_type: formData.content_type,
          content_url: formData.content_url || null,
          duration: formData.duration || null,
          is_preview: formData.is_preview,
          order_index: maxOrder,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-content", courseId] });
      setIsOpen(false);
      setFormData({ title: "", content_type: "video", content_url: "", duration: "", is_preview: false });
      toast.success("Lesson added!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteLesson = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_content").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-content", courseId] });
      toast.success("Lesson removed");
    },
  });

  const togglePreview = useMutation({
    mutationFn: async ({ id, isPreview }: { id: string; isPreview: boolean }) => {
      const { error } = await supabase
        .from("course_content")
        .update({ is_preview: !isPreview })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["course-content", courseId] }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Lessons & Content</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-1" /> Add Lesson
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Lesson</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Lesson title" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={formData.content_type} onValueChange={v => setFormData({ ...formData, content_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="article">Article</SelectItem>
                      <SelectItem value="quiz">Quiz</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Duration</Label>
                  <Input value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} placeholder="e.g. 15 min" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Content URL</Label>
                <Input value={formData.content_url} onChange={e => setFormData({ ...formData, content_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={formData.is_preview} onChange={e => setFormData({ ...formData, is_preview: e.target.checked })} id="preview-check" className="rounded" />
                <Label htmlFor="preview-check">Free preview</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button onClick={() => addLesson.mutate()} disabled={!formData.title || addLesson.isPending}>
                  Add Lesson
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-14 bg-muted animate-pulse rounded" />)}</div>
      ) : lessons?.length === 0 ? (
        <p className="text-center text-muted-foreground py-8 text-sm">No lessons yet. Add your first lesson above.</p>
      ) : (
        <div className="space-y-2">
          {lessons?.map((lesson, idx) => (
            <Card key={lesson.id}>
              <CardContent className="p-3 flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium text-muted-foreground w-6">{idx + 1}</span>
                {lesson.content_type === "video" ? (
                  <Video className="w-4 h-4 text-primary flex-shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                )}
                <span className="flex-1 text-sm font-medium text-foreground truncate">{lesson.title}</span>
                {lesson.duration && <span className="text-xs text-muted-foreground">{lesson.duration}</span>}
                {lesson.is_preview && <Badge variant="outline" className="text-xs">Preview</Badge>}
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => togglePreview.mutate({ id: lesson.id, isPreview: !!lesson.is_preview })}>
                  {lesson.is_preview ? <Eye className="w-3.5 h-3.5 text-primary" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteLesson.mutate(lesson.id)}>
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LessonManager;
