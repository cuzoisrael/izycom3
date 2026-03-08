import { useParams, Link } from "react-router-dom";
import { useEffect } from "react";
import { addRecentlyViewed } from "@/lib/recentlyViewed";
import { Star, Clock, Users, Globe, Award, ChevronRight, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/course/VideoPlayer";
import CurriculumSection from "@/components/course/CurriculumSection";
import LessonPlayer from "@/components/course/LessonPlayer";
import InstructorBio from "@/components/course/InstructorBio";
import ReviewsSection from "@/components/course/ReviewsSection";
import EnrollmentCard from "@/components/course/EnrollmentCard";
import DiscussionForum from "@/components/course/DiscussionForum";
import QuizSection from "@/components/course/QuizSection";
import CourseDocuments from "@/components/course/CourseDocuments";
import CourseRecommendations from "@/components/course/CourseRecommendations";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: courseContent, isLoading: contentLoading } = useQuery({
    queryKey: ["course-content", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_content")
        .select("*")
        .eq("course_id", id)
        .order("order_index");

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: enrollmentCount } = useQuery({
    queryKey: ["enrollment-count", id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("enrollments")
        .select("*", { count: "exact", head: true })
        .eq("course_id", id);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!id,
  });

  const { data: isEnrolled } = useQuery({
    queryKey: ["enrollment", id, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrollments")
        .select("id")
        .eq("course_id", id!)
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
    enabled: !!id && !!user,
  });

  // Track recently viewed
  useEffect(() => {
    if (id) addRecentlyViewed(id);
  }, [id]);

  if (courseLoading || contentLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <section className="bg-foreground pt-24 pb-12">
          <div className="container mx-auto px-4">
            <Skeleton className="h-6 w-48 mb-6" />
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-6" />
            <div className="flex gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </section>
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 space-y-12">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <Skeleton className="h-64 w-full rounded-xl" />
              </div>
              <div className="lg:w-96">
                <Skeleton className="h-96 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <section className="py-24">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">Course Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The course you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/" className="text-primary hover:underline">
              ← Back to Home
            </Link>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  // Calculate total duration from content
  const totalDuration = course.duration || "Self-paced";
  const students = enrollmentCount || 0;
  const lastUpdated = new Date(course.updated_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Default instructor data (could be enhanced with instructor table later)
  const instructor = {
    name: course.instructor_name || "Course Instructor",
    title: "Expert Instructor",
    avatar: course.instructor_avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
    bio: "An experienced instructor dedicated to helping students achieve their learning goals.",
    rating: 4.8,
    students: students,
    courses: 1,
  };

  // Default learning outcomes
  const learningOutcomes = [
    "Master the core concepts covered in this course",
    "Apply practical skills to real-world scenarios",
    "Build projects to reinforce your learning",
    "Gain confidence in your new abilities",
  ];

  // Default requirements
  const requirements = [
    "Basic understanding of the subject area",
    "A computer with internet connection",
    "Willingness to learn and practice",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="bg-foreground pt-24 pb-12">
        <div className="container mx-auto px-4">
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/" className="text-primary-foreground/70 hover:text-primary-foreground">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-primary-foreground/50" />
              <BreadcrumbItem>
                <BreadcrumbLink className="text-primary-foreground/70">{course.category || "Courses"}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-primary-foreground/50" />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-primary-foreground">{course.level || "All Levels"}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {course.title}
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-6">
              {course.description || "Learn valuable skills with this comprehensive course."}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-primary-foreground/80">
              <div className="flex items-center gap-1">
                <span className="text-accent font-bold">4.8</span>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < 4
                          ? "text-accent fill-accent"
                          : "text-primary-foreground/40"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm">(New course)</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span className="text-sm">{students.toLocaleString()} students</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-primary-foreground/70 text-sm">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>Last updated {lastUpdated}</span>
              </div>
              <div className="flex items-center gap-1">
                <Globe className="w-4 h-4" />
                <span>English</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="w-4 h-4" />
                <span>Certificate included</span>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <img
                src={instructor.avatar}
                alt={instructor.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-primary-foreground/70 text-sm">Created by</p>
                <p className="text-primary-foreground font-medium">{instructor.name}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column */}
            <div className="flex-1 space-y-12">
              {/* Video Player */}
              <VideoPlayer 
                thumbnail={course.thumbnail_url || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=450&fit=crop"} 
                title={course.title}
                previewVideoUrl={course.preview_video_url}
              />

              {/* What you'll learn */}
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">What you'll learn</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {learningOutcomes.map((outcome, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Requirements */}
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">Requirements</h2>
                <ul className="space-y-2">
                  {requirements.map((req, index) => (
                    <li key={index} className="flex items-center gap-3 text-muted-foreground">
                      <ChevronRight className="w-4 h-4 text-primary" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Curriculum */}
              {isEnrolled ? (
                <LessonPlayer
                  courseId={course.id}
                  courseName={course.title}
                  lessons={courseContent || []}
                  isEnrolled={true}
                />
              ) : (
                <CurriculumSection courseContent={courseContent || []} />
              )}

              {/* Quizzes */}
              <QuizSection courseId={course.id} />

              {/* Course Documents */}
              <CourseDocuments 
                courseId={course.id} 
                isInstructor={user?.id === course.instructor_id}
              />

              {/* Instructor */}
              <InstructorBio {...instructor} />

              {/* Discussion Forum */}
              <DiscussionForum courseId={course.id} />

              {/* Reviews */}
              <ReviewsSection courseId={course.id} />
            </div>

            {/* Right Column - Enrollment Card */}
            <div className="lg:w-96">
              <EnrollmentCard
                courseId={course.id}
                courseName={course.title}
                price={Number(course.price) || 0}
                originalPrice={course.original_price ? Number(course.original_price) : undefined}
                duration={totalDuration}
                students={students}
                lastUpdated={lastUpdated}
              />
            </div>
          </div>
        </div>
      </section>
      {/* AI Recommendations */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <CourseRecommendations
            excludeIds={id ? [id] : []}
            variant="grid"
            title="Similar Courses"
            maxItems={3}
          />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CourseDetail;
