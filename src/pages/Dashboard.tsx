import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { generateCertificatePDF } from "@/lib/generateCertificate";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProfileEditor from "@/components/profile/ProfileEditor";
import BadgesDisplay from "@/components/gamification/BadgesDisplay";
import Leaderboard from "@/components/gamification/Leaderboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  BookOpen, 
  Award, 
  Clock, 
  TrendingUp,
  Play,
  CheckCircle,
  Calendar,
  Download,
  Trophy,
  Target,
  Flame,
  ArrowRight
} from "lucide-react";

interface EnrolledCourse {
  id: string;
  course_id: string;
  progress: number;
  enrolled_at: string;
  completed_at: string | null;
  courses: {
    id: string;
    title: string;
    thumbnail_url: string | null;
    instructor_name: string | null;
    duration: string | null;
    category: string | null;
    level: string | null;
  };
}

const Dashboard = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["user-enrollments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select(`
          id,
          course_id,
          progress,
          enrolled_at,
          completed_at,
          courses (
            id,
            title,
            thumbnail_url,
            instructor_name,
            duration,
            category,
            level
          )
        `)
        .eq("user_id", user?.id)
        .order("enrolled_at", { ascending: false });

      if (error) throw error;
      return data as EnrolledCourse[];
    },
    enabled: !!user?.id,
  });

  const { data: profile } = useQuery({
    queryKey: ["user-profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user?.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return null;

  const inProgressCourses = enrollments?.filter(e => e.progress < 100 && !e.completed_at) || [];
  const completedCourses = enrollments?.filter(e => e.progress === 100 || e.completed_at) || [];
  const totalCourses = enrollments?.length || 0;
  const averageProgress = enrollments?.length 
    ? Math.round(enrollments.reduce((acc, e) => acc + (e.progress || 0), 0) / enrollments.length)
    : 0;

  // Calculate learning streak (mock - would need actual data)
  const learningStreak = 7;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-28 pb-12 bg-gradient-to-br from-primary via-primary/95 to-primary/90">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-primary-foreground/70 mb-2">Welcome back,</p>
              <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
                {profile?.full_name || user.email?.split('@')[0] || "Learner"}
              </h1>
              <p className="text-primary-foreground/70">
                Continue your learning journey with IZYCOM
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ProfileEditor />
              <Button variant="accent" size="lg" asChild>
                <Link to="/#courses">
                  Browse Courses
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-8 -mt-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{totalCourses}</p>
                    <p className="text-sm text-muted-foreground">Enrolled Courses</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{completedCourses.length}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <Target className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{averageProgress}%</p>
                    <p className="text-sm text-muted-foreground">Avg. Progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Flame className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{learningStreak} days</p>
                    <p className="text-sm text-muted-foreground">Learning Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="in-progress" className="w-full">
            <TabsList className="mb-8 bg-muted/50">
              <TabsTrigger value="in-progress" className="gap-2">
                <Play className="w-4 h-4" />
                In Progress ({inProgressCourses.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Completed ({completedCourses.length})
              </TabsTrigger>
              <TabsTrigger value="certificates" className="gap-2">
                <Award className="w-4 h-4" />
                Certificates
              </TabsTrigger>
              <TabsTrigger value="grades" className="gap-2" asChild>
                <Link to="/grades">
                  <TrendingUp className="w-4 h-4" />
                  My Grades
                </Link>
              </TabsTrigger>
            </TabsList>

            {/* In Progress Tab */}
            <TabsContent value="in-progress">
              {enrollmentsLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-video" />
                      <CardContent className="p-5">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2 mb-4" />
                        <Skeleton className="h-2 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : inProgressCourses.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No courses in progress</h3>
                  <p className="text-muted-foreground mb-6">Start your learning journey today!</p>
                  <Button variant="hero" asChild>
                    <Link to="/#courses">Browse Courses</Link>
                  </Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {inProgressCourses.map((enrollment) => (
                    <Card key={enrollment.id} className="overflow-hidden group hover:shadow-card-hover transition-all duration-300">
                      <div className="aspect-video relative overflow-hidden bg-muted">
                        {enrollment.courses.thumbnail_url ? (
                          <img 
                            src={enrollment.courses.thumbnail_url} 
                            alt={enrollment.courses.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
                            {enrollment.courses.category || "Course"}
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-foreground text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {enrollment.courses.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {enrollment.courses.instructor_name || "IZYCOM Instructor"}
                        </p>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold text-primary">{enrollment.progress || 0}%</span>
                          </div>
                          <Progress value={enrollment.progress || 0} className="h-2" />
                        </div>
                        
                        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {enrollment.courses.duration || "Self-paced"}
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {enrollment.courses.level || "All Levels"}
                          </div>
                        </div>
                        
                        <Button variant="hero" className="w-full mt-4" asChild>
                          <Link to={`/course/${enrollment.course_id}`}>
                            Continue Learning
                            <Play className="w-4 h-4" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Completed Tab */}
            <TabsContent value="completed">
              {completedCourses.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Trophy className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No completed courses yet</h3>
                  <p className="text-muted-foreground mb-6">Complete your first course to earn a certificate!</p>
                  <Button variant="hero" asChild>
                    <Link to="/#courses">Start Learning</Link>
                  </Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedCourses.map((enrollment) => (
                    <Card key={enrollment.id} className="overflow-hidden hover:shadow-card-hover transition-all duration-300">
                      <div className="aspect-video relative overflow-hidden bg-muted">
                        {enrollment.courses.thumbnail_url ? (
                          <img 
                            src={enrollment.courses.thumbnail_url} 
                            alt={enrollment.courses.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-primary/80 flex items-center justify-center">
                          <div className="text-center text-primary-foreground">
                            <CheckCircle className="w-12 h-12 mx-auto mb-2" />
                            <span className="font-semibold">Completed!</span>
                          </div>
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-foreground text-xl mb-2">
                          {enrollment.courses.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {enrollment.courses.instructor_name || "IZYCOM Instructor"}
                        </p>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Calendar className="w-4 h-4" />
                          Completed on {enrollment.completed_at 
                            ? new Date(enrollment.completed_at).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })
                            : "Recently"
                          }
                        </div>
                        
                        <Button variant="outline" className="w-full" asChild>
                          <Link to={`/course/${enrollment.course_id}`}>
                            Review Course
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Certificates Tab */}
            <TabsContent value="certificates">
              {completedCourses.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <Award className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No certificates earned yet</h3>
                  <p className="text-muted-foreground mb-6">Complete courses to earn your IZYCOM certificates!</p>
                  <Button variant="hero" asChild>
                    <Link to="/#courses">Browse Courses</Link>
                  </Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {completedCourses.map((enrollment) => (
                    <Card key={enrollment.id} className="overflow-hidden hover:shadow-card-hover transition-all duration-300">
                      <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">Certificate of Completion</CardTitle>
                            <CardDescription className="text-primary-foreground/70">
                              IZYCOM Consults Ltd
                            </CardDescription>
                          </div>
                          <Award className="w-10 h-10 text-accent" />
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        <h3 className="font-semibold text-foreground text-xl mb-4">
                          {enrollment.courses.title}
                        </h3>
                        
                        <div className="space-y-2 text-sm text-muted-foreground mb-6">
                          <p>Awarded to: <span className="text-foreground font-medium">{profile?.full_name || user.email}</span></p>
                          <p>Date: <span className="text-foreground font-medium">
                            {enrollment.completed_at 
                              ? new Date(enrollment.completed_at).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })
                              : "Recently"
                            }
                          </span></p>
                          <p>Certificate ID: <span className="text-foreground font-mono text-xs">{enrollment.id.slice(0, 8).toUpperCase()}</span></p>
                        </div>
                        
                        <Button 
                          variant="accent" 
                          className="w-full gap-2"
                          onClick={() => {
                            try {
                              generateCertificatePDF({
                                recipientName: profile?.full_name || user?.email || "Learner",
                                courseName: enrollment.courses.title,
                                completionDate: enrollment.completed_at 
                                  ? new Date(enrollment.completed_at).toLocaleDateString('en-US', { 
                                      year: 'numeric', 
                                      month: 'long', 
                                      day: 'numeric' 
                                    })
                                  : new Date().toLocaleDateString('en-US', { 
                                      year: 'numeric', 
                                      month: 'long', 
                                      day: 'numeric' 
                                    }),
                                certificateId: enrollment.id.slice(0, 8),
                                instructorName: enrollment.courses.instructor_name || undefined
                              });
                              toast.success("Certificate downloaded successfully!");
                            } catch (error) {
                              toast.error("Failed to generate certificate");
                            }
                          }}
                        >
                          <Download className="w-4 h-4" />
                          Download Certificate
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
           </Tabs>

          {/* Gamification Section */}
          <div className="grid gap-6 lg:grid-cols-2 mt-8">
            <BadgesDisplay />
            <Leaderboard />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Dashboard;
