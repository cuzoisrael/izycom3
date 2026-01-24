import { ChevronDown, Play, Lock, CheckCircle2, Clock, FileText, Video } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface CourseContentItem {
  id: string;
  title: string;
  duration: string | null;
  is_preview: boolean | null;
  content_type: string | null;
  order_index: number | null;
}

interface CurriculumSectionProps {
  courseContent: CourseContentItem[];
}

const CurriculumSection = ({ courseContent }: CurriculumSectionProps) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(["main"]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const totalLessons = courseContent.length;
  
  // Calculate total duration
  const calculateTotalDuration = () => {
    let totalMinutes = 0;
    courseContent.forEach((item) => {
      if (item.duration) {
        const parts = item.duration.split(":");
        if (parts.length === 2) {
          totalMinutes += parseInt(parts[0]) * 60 + parseInt(parts[1]);
        } else if (parts.length === 1) {
          totalMinutes += parseInt(parts[0]);
        }
      }
    });
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const totalDuration = calculateTotalDuration();

  const getContentIcon = (contentType: string | null, isPreview: boolean | null) => {
    if (contentType === "document" || contentType === "pdf") {
      return <FileText className="w-5 h-5 text-primary" />;
    }
    return isPreview ? (
      <Play className="w-5 h-5 text-primary" />
    ) : (
      <Lock className="w-5 h-5 text-muted-foreground" />
    );
  };

  if (courseContent.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Course Curriculum</h2>
        <div className="border border-border rounded-xl p-8 text-center">
          <p className="text-muted-foreground">
            Course content is being prepared. Check back soon!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Course Curriculum</h2>
        <span className="text-muted-foreground">
          {totalLessons} lessons • {totalDuration}
        </span>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        <div>
          <button
            onClick={() => toggleSection("main")}
            className="w-full flex items-center justify-between p-4 bg-muted/50 hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <ChevronDown
                className={cn(
                  "w-5 h-5 text-muted-foreground transition-transform",
                  expandedSections.includes("main") && "rotate-180"
                )}
              />
              <span className="font-semibold text-foreground">Course Content</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {totalLessons} lessons
            </span>
          </button>

          {expandedSections.includes("main") && (
            <div className="bg-card">
              {courseContent.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between p-4 border-t border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {getContentIcon(lesson.content_type, lesson.is_preview)}
                    <span className={cn(
                      "text-foreground",
                      !lesson.is_preview && "text-muted-foreground"
                    )}>
                      {lesson.title}
                    </span>
                    {lesson.is_preview && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        Preview
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {lesson.duration || "TBD"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurriculumSection;
