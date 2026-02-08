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
import { Switch } from "@/components/ui/switch";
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
import { Plus, Edit, Trash2, FileQuestion, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id?: string;
  question: string;
  explanation: string;
  points: number;
  options: { text: string; isCorrect: boolean }[];
}

const InstructorQuizzes = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course_id: "",
    passing_score: 70,
    time_limit_minutes: 30,
  });
  const [questions, setQuestions] = useState<Question[]>([]);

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

  const { data: quizzes, isLoading } = useQuery({
    queryKey: ["instructor-quizzes", user?.id],
    queryFn: async () => {
      if (!courses?.length) return [];
      const courseIds = courses.map(c => c.id);
      const { data, error } = await supabase
        .from("quizzes")
        .select("*, quiz_questions(count)")
        .in("course_id", courseIds)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data?.map(q => ({
        ...q,
        course: courses.find(c => c.id === q.course_id),
        question_count: q.quiz_questions?.[0]?.count || 0,
      }));
    },
    enabled: !!courses?.length,
  });

  const saveQuiz = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");

      let quizId = editingQuiz;

      if (editingQuiz) {
        const { error } = await supabase
          .from("quizzes")
          .update({
            title: formData.title,
            description: formData.description,
            passing_score: formData.passing_score,
            time_limit_minutes: formData.time_limit_minutes,
          })
          .eq("id", editingQuiz);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("quizzes")
          .insert({
            title: formData.title,
            description: formData.description,
            course_id: formData.course_id,
            passing_score: formData.passing_score,
            time_limit_minutes: formData.time_limit_minutes,
          })
          .select("id")
          .single();
        if (error) throw error;
        quizId = data.id;
      }

      // Save questions
      if (quizId && questions.length > 0) {
        // Delete existing questions if editing
        if (editingQuiz) {
          await supabase.from("quiz_questions").delete().eq("quiz_id", quizId);
        }

        for (let i = 0; i < questions.length; i++) {
          const q = questions[i];
          const { data: questionData, error: questionError } = await supabase
            .from("quiz_questions")
            .insert({
              quiz_id: quizId,
              question: q.question,
              explanation: q.explanation,
              points: q.points,
              order_index: i,
            })
            .select("id")
            .single();
          
          if (questionError) throw questionError;

          // Add options
          const optionsToInsert = q.options.map((opt, idx) => ({
            question_id: questionData.id,
            option_text: opt.text,
            is_correct: opt.isCorrect,
            order_index: idx,
          }));

          const { error: optionsError } = await supabase
            .from("quiz_options")
            .insert(optionsToInsert);
          
          if (optionsError) throw optionsError;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-quizzes"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: editingQuiz ? "Quiz updated!" : "Quiz created!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const togglePublish = useMutation({
    mutationFn: async ({ quizId, isPublished }: { quizId: string; isPublished: boolean }) => {
      const { error } = await supabase
        .from("quizzes")
        .update({ is_published: !isPublished })
        .eq("id", quizId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-quizzes"] });
    },
  });

  const deleteQuiz = useMutation({
    mutationFn: async (quizId: string) => {
      const { error } = await supabase.from("quizzes").delete().eq("id", quizId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-quizzes"] });
      toast({ title: "Quiz deleted!" });
    },
  });

  const resetForm = () => {
    setEditingQuiz(null);
    setFormData({
      title: "",
      description: "",
      course_id: "",
      passing_score: 70,
      time_limit_minutes: 30,
    });
    setQuestions([]);
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      question: "",
      explanation: "",
      points: 1,
      options: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    }]);
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, field: "text" | "isCorrect", value: any) => {
    const updated = [...questions];
    if (field === "isCorrect" && value) {
      // Only one correct answer
      updated[qIndex].options = updated[qIndex].options.map((o, i) => ({
        ...o,
        isCorrect: i === oIndex,
      }));
    } else {
      updated[qIndex].options[oIndex] = { ...updated[qIndex].options[oIndex], [field]: value };
    }
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Quizzes</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage quizzes for your courses
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Quiz
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingQuiz ? "Edit Quiz" : "Create New Quiz"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Quiz title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Course</Label>
                    <Select
                      value={formData.course_id}
                      onValueChange={(value) => setFormData({ ...formData, course_id: value })}
                      disabled={!!editingQuiz}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select course" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses?.map(course => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Quiz description"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Passing Score (%)</Label>
                    <Input
                      type="number"
                      value={formData.passing_score}
                      onChange={(e) => setFormData({ ...formData, passing_score: parseInt(e.target.value) || 70 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Time Limit (minutes)</Label>
                    <Input
                      type="number"
                      value={formData.time_limit_minutes}
                      onChange={(e) => setFormData({ ...formData, time_limit_minutes: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Questions</h3>
                    <Button variant="outline" size="sm" onClick={addQuestion}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add Question
                    </Button>
                  </div>

                  {questions.map((q, qIndex) => (
                    <Card key={qIndex} className="mb-4">
                      <CardContent className="p-4 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <Label>Question {qIndex + 1}</Label>
                            <Textarea
                              value={q.question}
                              onChange={(e) => updateQuestion(qIndex, "question", e.target.value)}
                              placeholder="Enter question..."
                              rows={2}
                            />
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeQuestion(qIndex)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Points</Label>
                            <Input
                              type="number"
                              value={q.points}
                              onChange={(e) => updateQuestion(qIndex, "points", parseInt(e.target.value) || 1)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Explanation (shown after answer)</Label>
                            <Input
                              value={q.explanation}
                              onChange={(e) => updateQuestion(qIndex, "explanation", e.target.value)}
                              placeholder="Optional explanation..."
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Options (select correct answer)</Label>
                          {q.options.map((opt, oIndex) => (
                            <div key={oIndex} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateOption(qIndex, oIndex, "isCorrect", true)}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                  opt.isCorrect
                                    ? "border-green-500 bg-green-500 text-white"
                                    : "border-muted-foreground"
                                }`}
                              >
                                {opt.isCorrect && <CheckCircle2 className="w-4 h-4" />}
                              </button>
                              <Input
                                value={opt.text}
                                onChange={(e) => updateOption(qIndex, oIndex, "text", e.target.value)}
                                placeholder={`Option ${oIndex + 1}`}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {questions.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No questions added yet. Click "Add Question" to start.
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => saveQuiz.mutate()}
                    disabled={!formData.title || (!editingQuiz && !formData.course_id) || saveQuiz.isPending}
                  >
                    {editingQuiz ? "Update Quiz" : "Create Quiz"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : quizzes?.length === 0 ? (
          <Card className="p-12 text-center">
            <FileQuestion className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              You haven't created any quizzes yet.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Quiz
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {quizzes?.map((quiz) => (
              <Card key={quiz.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{quiz.title}</h3>
                        <Badge variant={quiz.is_published ? "default" : "secondary"}>
                          {quiz.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {quiz.course?.title} • {quiz.question_count} questions • Pass: {quiz.passing_score}%
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={quiz.is_published}
                        onCheckedChange={() => togglePublish.mutate({
                          quizId: quiz.id,
                          isPublished: quiz.is_published,
                        })}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteQuiz.mutate(quiz.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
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

export default InstructorQuizzes;
