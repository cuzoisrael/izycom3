import { ChevronDown, Play, Lock, CheckCircle2, Clock } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  duration: string;
  isCompleted?: boolean;
  isLocked?: boolean;
  isPreview?: boolean;
}

interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

const curriculumData: Section[] = [
  {
    id: "1",
    title: "Getting Started",
    lessons: [
      { id: "1-1", title: "Welcome to the Course", duration: "3:45", isCompleted: true, isPreview: true },
      { id: "1-2", title: "Course Overview & Objectives", duration: "5:20", isCompleted: true },
      { id: "1-3", title: "Setting Up Your Environment", duration: "12:30", isPreview: true },
    ],
  },
  {
    id: "2",
    title: "Core Fundamentals",
    lessons: [
      { id: "2-1", title: "Understanding the Basics", duration: "18:45" },
      { id: "2-2", title: "Key Concepts & Terminology", duration: "22:10" },
      { id: "2-3", title: "Practical Applications", duration: "28:30" },
      { id: "2-4", title: "Hands-on Exercise", duration: "35:00" },
    ],
  },
  {
    id: "3",
    title: "Advanced Techniques",
    lessons: [
      { id: "3-1", title: "Advanced Strategies", duration: "25:00", isLocked: true },
      { id: "3-2", title: "Real-world Case Studies", duration: "32:15", isLocked: true },
      { id: "3-3", title: "Best Practices", duration: "18:40", isLocked: true },
    ],
  },
  {
    id: "4",
    title: "Final Project & Certification",
    lessons: [
      { id: "4-1", title: "Project Guidelines", duration: "10:00", isLocked: true },
      { id: "4-2", title: "Building Your Project", duration: "45:00", isLocked: true },
      { id: "4-3", title: "Course Wrap-up & Next Steps", duration: "8:30", isLocked: true },
    ],
  },
];

const CurriculumSection = () => {
  const [expandedSections, setExpandedSections] = useState<string[]>(["1"]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const totalLessons = curriculumData.reduce((acc, section) => acc + section.lessons.length, 0);
  const totalDuration = "4h 32m";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Course Curriculum</h2>
        <span className="text-muted-foreground">
          {curriculumData.length} sections • {totalLessons} lessons • {totalDuration}
        </span>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        {curriculumData.map((section, index) => (
          <div key={section.id} className={cn(index !== 0 && "border-t border-border")}>
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between p-4 bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <ChevronDown
                  className={cn(
                    "w-5 h-5 text-muted-foreground transition-transform",
                    expandedSections.includes(section.id) && "rotate-180"
                  )}
                />
                <span className="font-semibold text-foreground">{section.title}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {section.lessons.length} lessons
              </span>
            </button>

            {expandedSections.includes(section.id) && (
              <div className="bg-card">
                {section.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-4 border-t border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {lesson.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : lesson.isLocked ? (
                        <Lock className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <Play className="w-5 h-5 text-primary" />
                      )}
                      <span className={cn(
                        "text-foreground",
                        lesson.isLocked && "text-muted-foreground"
                      )}>
                        {lesson.title}
                      </span>
                      {lesson.isPreview && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          Preview
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {lesson.duration}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CurriculumSection;
