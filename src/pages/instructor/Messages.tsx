import InstructorLayout from "@/components/instructor/InstructorLayout";
import AnnouncementManager from "@/components/instructor/AnnouncementManager";

const InstructorMessages = () => {
  return (
    <InstructorLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Student Communication</h1>
          <p className="text-muted-foreground mt-1">
            Send announcements and updates to your students
          </p>
        </div>
        <AnnouncementManager />
      </div>
    </InstructorLayout>
  );
};

export default InstructorMessages;
