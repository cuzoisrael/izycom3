import { Star, Users, BookOpen, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstructorBioProps {
  name: string;
  title: string;
  avatar: string;
  bio: string;
  rating: number;
  students: number;
  courses: number;
}

const InstructorBio = ({
  name,
  title,
  avatar,
  bio,
  rating,
  students,
  courses,
}: InstructorBioProps) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Your Instructor</h2>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <img
              src={avatar}
              alt={name}
              className="w-32 h-32 rounded-xl object-cover"
            />
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">{name}</h3>
              <p className="text-primary font-medium">{title}</p>
            </div>

            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-accent fill-accent" />
                <span className="font-semibold text-foreground">{rating}</span>
                <span className="text-muted-foreground">Instructor Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">{students.toLocaleString()}</span>
                <span className="text-muted-foreground">Students</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">{courses}</span>
                <span className="text-muted-foreground">Courses</span>
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed">{bio}</p>

            <div className="flex items-center gap-3 pt-2">
              <Award className="w-5 h-5 text-accent" />
              <span className="text-sm text-muted-foreground">
                Certified Professional with 10+ years of industry experience
              </span>
            </div>

            <Button variant="outline" className="mt-4">
              View Full Profile
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorBio;
