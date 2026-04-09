import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import InstructorLayout from "@/components/instructor/InstructorLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Users, Star, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import LessonManager from "@/components/instructor/LessonManager";

const InstructorCourses = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    level: "Beginner",
    price: "",
    original_price: "",
    duration: "",
    thumbnail_url: "",
    preview_video_url: "",
  });

  const { data: courses, isLoading } = useQuery({
    queryKey: ["instructor-courses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("instructor_id", user?.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: enrollmentCounts } = useQuery({
    queryKey: ["instructor-enrollment-counts", user?.id],
    queryFn: async () => {
      if (!courses?.length) return {};
      const courseIds = courses.map(c => c.id);
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id")
        .in("course_id", courseIds);
      if (error) throw error;
      
      const counts: Record<string, number> = {};
      data?.forEach(e => {
        counts[e.course_id] = (counts[e.course_id] || 0) + 1;
      });
      return counts;
    },
    enabled: !!courses?.length,
  });

  const saveCourse = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");
      
      const courseData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        level: formData.level,
        price: parseFloat(formData.price) || 0,
        original_price: formData.original_price ? parseFloat(formData.original_price) : null,
        duration: formData.duration,
        thumbnail_url: formData.thumbnail_url,
        preview_video_url: formData.preview_video_url || null,
        instructor_id: user.id,
      };

      if (editingCourse) {
        const { error } = await supabase
          .from("courses")
          .update(courseData)
          .eq("id", editingCourse);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("courses")
          .insert(courseData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      setIsDialogOpen(false);
      setEditingCourse(null);
      setFormData({
        title: "",
        description: "",
        category: "",
        level: "Beginner",
        price: "",
        original_price: "",
        duration: "",
        thumbnail_url: "",
        preview_video_url: "",
      });
      toast({ title: editingCourse ? "Course updated!" : "Course created!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const togglePublish = useMutation({
    mutationFn: async ({ courseId, isPublished }: { courseId: string; isPublished: boolean }) => {
      const { error } = await supabase
        .from("courses")
        .update({ is_published: !isPublished })
        .eq("id", courseId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      toast({ title: "Course visibility updated!" });
    },
  });

  const handleEdit = (course: any) => {
    setEditingCourse(course.id);
    setFormData({
      title: course.title || "",
      description: course.description || "",
      category: course.category || "",
      level: course.level || "Beginner",
      price: course.price?.toString() || "",
      original_price: course.original_price?.toString() || "",
      duration: course.duration || "",
      thumbnail_url: course.thumbnail_url || "",
      preview_video_url: course.preview_video_url || "",
    });
    setIsDialogOpen(true);
  };

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Courses</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your courses
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingCourse(null);
                setFormData({
                  title: "",
                  description: "",
                  category: "",
                  level: "Beginner",
                  price: "",
                  original_price: "",
                  duration: "",
                  thumbnail_url: "",
                  preview_video_url: "",
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Create Course
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCourse ? "Edit Course" : "Create New Course"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Course title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Course description"
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., Development"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Level</Label>
                    <Select
                      value={formData.level}
                      onValueChange={(value) => setFormData({ ...formData, level: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Price (₦)</Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00 (0 = free)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Original Price (₦)</Label>
                    <Input
                      type="number"
                      value={formData.original_price}
                      onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                      placeholder="Optional - shows discount"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Input
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 10 hours"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Preview Video URL</Label>
                    <Input
                      value={formData.preview_video_url}
                      onChange={(e) => setFormData({ ...formData, preview_video_url: e.target.value })}
                      placeholder="YouTube or Vimeo URL"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Thumbnail URL</Label>
                  <Input
                    value={formData.thumbnail_url}
                    onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => saveCourse.mutate()}
                    disabled={!formData.title || saveCourse.isPending}
                  >
                    {editingCourse ? "Update Course" : "Create Course"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : courses?.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">
              You haven't created any courses yet.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Course
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {courses?.map((course) => (
              <Card key={course.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={course.thumbnail_url || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=150&h=100&fit=crop"}
                      alt={course.title}
                      className="w-40 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {course.description}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => togglePublish.mutate({
                              courseId: course.id,
                              isPublished: course.is_published
                            })}
                          >
                            {course.is_published ? (
                              <Eye className="w-4 h-4 text-green-500" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(course)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-3">
                        <Badge variant={course.is_published ? "default" : "secondary"}>
                          {course.is_published ? "Published" : "Draft"}
                        </Badge>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {enrollmentCounts?.[course.id] || 0} students
                        </span>
                        <span className="text-sm font-medium">
                          ₦{Number(course.price || 0).toLocaleString()}
                        </span>
                        {course.level && (
                          <Badge variant="outline">{course.level}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Lesson Manager */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <LessonManager courseId={course.id} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </InstructorLayout>
  );
};

export default InstructorCourses;
