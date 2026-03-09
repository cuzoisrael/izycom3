import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ClipboardList, Clock, CheckCircle2, XCircle, Trophy, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuizSectionProps {
  courseId: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  passing_score: number;
  time_limit_minutes: number | null;
  is_published: boolean;
}

interface Question {
  id: string;
  question: string;
  explanation: string | null;
  points: number;
  options: Option[];
}

interface Option {
  id: string;
  option_text: string;
}

interface QuizAttempt {
  id: string;
  score: number | null;
  total_points: number | null;
  passed: boolean | null;
  completed_at: string | null;
}

const QuizSection = ({ courseId }: QuizSectionProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [currentAttemptId, setCurrentAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{
    score: number;
    total: number;
    passed: boolean;
    correctAnswers: Record<string, string>;
  } | null>(null);

  const { data: quizzes, isLoading: quizzesLoading } = useQuery({
    queryKey: ["quizzes", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("course_id", courseId)
        .eq("is_published", true)
        .order("order_index");
      if (error) throw error;
      return data as Quiz[];
    },
    enabled: !!courseId,
  });

  const { data: questions } = useQuery({
    queryKey: ["quiz-questions", activeQuiz],
    queryFn: async () => {
      if (!activeQuiz) return [];
      const { data: questionsData, error: questionsError } = await supabase
        .from("quiz_questions")
        .select("id, question, explanation, points")
        .eq("quiz_id", activeQuiz)
        .order("order_index");

      if (questionsError) throw questionsError;

      // Fetch options for each question
      const questionIds = questionsData.map(q => q.id);
      const { data: optionsData, error: optionsError } = await supabase
        .from("quiz_options_safe")
        .select("id, question_id, option_text")
        .in("question_id", questionIds)
        .order("order_index");

      if (optionsError) throw optionsError;

      return questionsData.map(q => ({
        ...q,
        options: optionsData.filter(o => o.question_id === q.id),
      })) as Question[];
    },
    enabled: !!activeQuiz,
  });

  const { data: previousAttempts } = useQuery({
    queryKey: ["quiz-attempts", activeQuiz, user?.id],
    queryFn: async () => {
      if (!activeQuiz || !user) return [];
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("quiz_id", activeQuiz)
        .eq("user_id", user.id)
        .order("started_at", { ascending: false });
      if (error) throw error;
      return data as QuizAttempt[];
    },
    enabled: !!activeQuiz && !!user,
  });

  const startQuiz = useMutation({
    mutationFn: async (quizId: string) => {
      if (!user) throw new Error("Must be logged in");
      const { data, error } = await supabase
        .from("quiz_attempts")
        .insert({
          quiz_id: quizId,
          user_id: user.id,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setCurrentAttemptId(data.id);
      setAnswers({});
      setShowResults(false);
      setResults(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const submitQuiz = useMutation({
    mutationFn: async () => {
      if (!currentAttemptId || !questions || !activeQuiz) throw new Error("No active attempt");

      // Fetch correct answers server-side at submission time
      const questionIds = questions.map(q => q.id);
      const { data: correctOptions, error: correctError } = await supabase
        .from("quiz_options")
        .select("id, question_id, is_correct")
        .in("question_id", questionIds)
        .eq("is_correct", true);

      if (correctError) throw correctError;

      const correctMap: Record<string, string> = {};
      for (const opt of correctOptions || []) {
        if (opt.question_id) correctMap[opt.question_id] = opt.id;
      }

      // Calculate score
      let score = 0;
      let totalPoints = 0;
      const correctAnswers: Record<string, string> = {};

      for (const question of questions) {
        totalPoints += question.points;
        const selectedOptionId = answers[question.id];
        const correctOptionId = correctMap[question.id];
        
        if (correctOptionId) {
          correctAnswers[question.id] = correctOptionId;
          if (selectedOptionId === correctOptionId) {
            score += question.points;
          }
        }

        // Save answer
        if (selectedOptionId) {
          await supabase.from("quiz_answers").insert({
            attempt_id: currentAttemptId,
            question_id: question.id,
            selected_option_id: selectedOptionId,
            is_correct: selectedOptionId === correctOptionId,
          });
        }
      }

      const quiz = quizzes?.find(q => q.id === activeQuiz);
      const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
      const passed = percentage >= (quiz?.passing_score || 70);

      // Update attempt
      await supabase
        .from("quiz_attempts")
        .update({
          score,
          total_points: totalPoints,
          passed,
          completed_at: new Date().toISOString(),
        })
        .eq("id", currentAttemptId);

      return { score, total: totalPoints, passed, correctAnswers };
    },
    onSuccess: (data) => {
      setResults(data);
      setShowResults(true);
      setCurrentAttemptId(null);
      queryClient.invalidateQueries({ queryKey: ["quiz-attempts", activeQuiz] });
      toast({ 
        title: data.passed ? "Congratulations!" : "Quiz Completed",
        description: data.passed 
          ? `You passed with ${data.score}/${data.total} points!`
          : `You scored ${data.score}/${data.total}. Try again to pass!`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const activeQuizData = quizzes?.find(q => q.id === activeQuiz);
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions?.length || 0;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  if (quizzesLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-32 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }

  if (!quizzes?.length) {
    return null;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <ClipboardList className="w-6 h-6" />
        Quizzes & Assessments
      </h2>

      {!activeQuiz ? (
        <div className="grid gap-4">
          {quizzes.map((quiz) => (
            <Card key={quiz.id} className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{quiz.title}</CardTitle>
                    {quiz.description && (
                      <CardDescription className="mt-1">{quiz.description}</CardDescription>
                    )}
                  </div>
                  <Badge variant="secondary">
                    Pass: {quiz.passing_score}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    {quiz.time_limit_minutes && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {quiz.time_limit_minutes} min
                      </span>
                    )}
                  </div>
                  <Button onClick={() => setActiveQuiz(quiz.id)}>
                    Start Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : showResults && results ? (
        <Card>
          <CardHeader className="text-center">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
              results.passed ? "bg-green-500/20" : "bg-destructive/20"
            }`}>
              {results.passed ? (
                <Trophy className="w-10 h-10 text-green-500" />
              ) : (
                <XCircle className="w-10 h-10 text-destructive" />
              )}
            </div>
            <CardTitle className="text-2xl">
              {results.passed ? "Congratulations!" : "Quiz Completed"}
            </CardTitle>
            <CardDescription>
              You scored {results.score} out of {results.total} points
              ({Math.round((results.score / results.total) * 100)}%)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {questions?.map((question, index) => {
                const selectedId = answers[question.id];
                const correctId = results.correctAnswers[question.id];
                const isCorrect = selectedId === correctId;

                return (
                  <div key={question.id} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-start gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium">
                          {index + 1}. {question.question}
                        </p>
                        <div className="mt-2 space-y-1 text-sm">
                          {question.options.map((option) => (
                            <div
                              key={option.id}
                              className={`p-2 rounded ${
                                option.id === correctId
                                  ? "bg-green-500/20 text-green-700 dark:text-green-300"
                                  : option.id === selectedId && !isCorrect
                                  ? "bg-destructive/20 text-destructive"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {option.option_text}
                              {option.id === correctId && " ✓"}
                            </div>
                          ))}
                        </div>
                        {question.explanation && (
                          <p className="mt-2 text-sm text-muted-foreground italic">
                            {question.explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => {
                setActiveQuiz(null);
                setShowResults(false);
                setResults(null);
                setAnswers({});
              }}>
                Back to Quizzes
              </Button>
              {!results.passed && (
                <Button onClick={() => {
                  startQuiz.mutate(activeQuiz);
                }}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{activeQuizData?.title}</CardTitle>
                <CardDescription>
                  Answer all questions to complete the quiz
                </CardDescription>
              </div>
              <Badge variant="outline">
                {answeredCount}/{totalQuestions} answered
              </Badge>
            </div>
            <Progress value={progress} className="mt-4" />
          </CardHeader>
          <CardContent className="space-y-8">
            {!currentAttemptId ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  This quiz has {questions?.length || 0} questions.
                  {activeQuizData?.passing_score && (
                    <> You need {activeQuizData.passing_score}% to pass.</>
                  )}
                </p>
                {previousAttempts && previousAttempts.length > 0 && (
                  <div className="mb-4 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium mb-2">Previous Attempts:</p>
                    {previousAttempts.slice(0, 3).map((attempt) => (
                      <div key={attempt.id} className="flex items-center justify-between text-sm">
                        <span>
                          Score: {attempt.score}/{attempt.total_points}
                        </span>
                        <Badge variant={attempt.passed ? "default" : "secondary"}>
                          {attempt.passed ? "Passed" : "Not Passed"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
                <Button onClick={() => startQuiz.mutate(activeQuiz)}>
                  {previousAttempts?.some(a => a.passed) ? "Retake Quiz" : "Begin Quiz"}
                </Button>
              </div>
            ) : (
              <>
                {questions?.map((question, index) => (
                  <div key={question.id} className="space-y-4">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{question.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {question.points} point{question.points !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <RadioGroup
                      value={answers[question.id] || ""}
                      onValueChange={(value) => setAnswers(prev => ({
                        ...prev,
                        [question.id]: value
                      }))}
                      className="pl-11 space-y-2"
                    >
                      {question.options.map((option) => (
                        <div key={option.id} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.id} id={option.id} />
                          <Label htmlFor={option.id} className="cursor-pointer flex-1">
                            {option.option_text}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}

                <div className="flex gap-2 justify-end pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setActiveQuiz(null);
                      setCurrentAttemptId(null);
                      setAnswers({});
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => submitQuiz.mutate()}
                    disabled={answeredCount < totalQuestions || submitQuiz.isPending}
                  >
                    Submit Quiz
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QuizSection;
