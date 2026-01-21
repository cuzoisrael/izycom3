import { useParams, Link } from "react-router-dom";
import { Star, Clock, Users, Globe, Award, ChevronRight, CheckCircle2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/course/VideoPlayer";
import CurriculumSection from "@/components/course/CurriculumSection";
import InstructorBio from "@/components/course/InstructorBio";
import ReviewsSection from "@/components/course/ReviewsSection";
import EnrollmentCard from "@/components/course/EnrollmentCard";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

// Sample course data
const courseData = {
  id: "1",
  title: "Complete Project Management Professional (PMP) Certification",
  subtitle: "Master the skills and knowledge needed to pass the PMP exam and excel in project management roles",
  category: "Business",
  subcategory: "Project Management",
  rating: 4.8,
  reviewCount: 2847,
  students: 15420,
  duration: "4.5 hours",
  lastUpdated: "January 2024",
  language: "English",
  thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=450&fit=crop",
  instructor: {
    name: "Dr. James Anderson",
    title: "PMP Certified Expert & Business Consultant",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
    bio: "Dr. James Anderson is a certified PMP professional with over 15 years of experience in project management across Fortune 500 companies. He has successfully led over 200 projects worth more than $500 million and has trained thousands of professionals worldwide.",
    rating: 4.9,
    students: 45000,
    courses: 12,
  },
  price: 89,
  originalPrice: 199,
  learningOutcomes: [
    "Master all 10 knowledge areas of the PMBOK Guide",
    "Develop comprehensive project plans and schedules",
    "Learn risk management and quality control techniques",
    "Understand stakeholder engagement strategies",
    "Practice with real-world case studies and scenarios",
    "Pass the PMP certification exam with confidence",
  ],
  requirements: [
    "Basic understanding of project concepts",
    "No prior certification required",
    "Access to a computer with internet connection",
  ],
};

const CourseDetail = () => {
  const { id } = useParams();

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
                <BreadcrumbLink className="text-primary-foreground/70">{courseData.category}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-primary-foreground/50" />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-primary-foreground">{courseData.subcategory}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {courseData.title}
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-6">
              {courseData.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-primary-foreground/80">
              <div className="flex items-center gap-1">
                <span className="text-accent font-bold">{courseData.rating}</span>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(courseData.rating)
                          ? "text-accent fill-accent"
                          : "text-primary-foreground/40"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm">({courseData.reviewCount.toLocaleString()} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span className="text-sm">{courseData.students.toLocaleString()} students</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-primary-foreground/70 text-sm">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>Last updated {courseData.lastUpdated}</span>
              </div>
              <div className="flex items-center gap-1">
                <Globe className="w-4 h-4" />
                <span>{courseData.language}</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="w-4 h-4" />
                <span>Certificate included</span>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <img
                src={courseData.instructor.avatar}
                alt={courseData.instructor.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-primary-foreground/70 text-sm">Created by</p>
                <p className="text-primary-foreground font-medium">{courseData.instructor.name}</p>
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
              <VideoPlayer thumbnail={courseData.thumbnail} title={courseData.title} />

              {/* What you'll learn */}
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">What you'll learn</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {courseData.learningOutcomes.map((outcome, index) => (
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
                  {courseData.requirements.map((req, index) => (
                    <li key={index} className="flex items-center gap-3 text-muted-foreground">
                      <ChevronRight className="w-4 h-4 text-primary" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Curriculum */}
              <CurriculumSection />

              {/* Instructor */}
              <InstructorBio {...courseData.instructor} />

              {/* Reviews */}
              <ReviewsSection />
            </div>

            {/* Right Column - Enrollment Card */}
            <div className="lg:w-96">
              <EnrollmentCard
                price={courseData.price}
                originalPrice={courseData.originalPrice}
                duration={courseData.duration}
                students={courseData.students}
                lastUpdated={courseData.lastUpdated}
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CourseDetail;
