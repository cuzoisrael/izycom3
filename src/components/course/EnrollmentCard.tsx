import { Clock, Users, Award, PlayCircle, FileText, Download, Infinity, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface EnrollmentCardProps {
  price: number;
  originalPrice?: number;
  duration: string;
  students: number;
  lastUpdated: string;
}

const EnrollmentCard = ({
  price,
  originalPrice,
  duration,
  students,
  lastUpdated,
}: EnrollmentCardProps) => {
  const [isEnrolled, setIsEnrolled] = useState(false);

  const features = [
    { icon: PlayCircle, text: "4.5 hours on-demand video" },
    { icon: FileText, text: "25 articles and resources" },
    { icon: Download, text: "15 downloadable resources" },
    { icon: Infinity, text: "Full lifetime access" },
    { icon: Award, text: "Certificate of completion" },
  ];

  const discount = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg sticky top-24">
      <div className="space-y-6">
        {/* Price */}
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-bold text-foreground">${price}</span>
          {originalPrice && (
            <>
              <span className="text-xl text-muted-foreground line-through">${originalPrice}</span>
              <span className="bg-accent/10 text-accent px-2 py-1 rounded-full text-sm font-semibold">
                {discount}% off
              </span>
            </>
          )}
        </div>

        {/* Urgency */}
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-3">
          <p className="text-accent font-medium text-sm text-center">
            🔥 Sale ends in 2 days! Limited time offer
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="space-y-3">
          {isEnrolled ? (
            <Button variant="hero" size="xl" className="w-full">
              <PlayCircle className="w-5 h-5 mr-2" />
              Continue Learning
            </Button>
          ) : (
            <>
              <Button variant="hero" size="xl" className="w-full" onClick={() => setIsEnrolled(true)}>
                Enroll Now
              </Button>
              <Button variant="outline" size="lg" className="w-full">
                Add to Wishlist
              </Button>
            </>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          30-Day Money-Back Guarantee
        </p>

        {/* Course includes */}
        <div className="space-y-4 pt-4 border-t border-border">
          <h4 className="font-semibold text-foreground">This course includes:</h4>
          <ul className="space-y-3">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-3 text-muted-foreground">
                <feature.icon className="w-5 h-5 text-primary" />
                <span>{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Course stats */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium text-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {duration}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Students</span>
            <span className="font-medium text-foreground flex items-center gap-1">
              <Users className="w-4 h-4" />
              {students.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last updated</span>
            <span className="font-medium text-foreground">{lastUpdated}</span>
          </div>
        </div>

        {/* Share */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-border">
          <Button variant="ghost" size="sm">Share</Button>
          <Button variant="ghost" size="sm">Gift this course</Button>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentCard;
