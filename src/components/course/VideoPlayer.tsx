import { Play, Volume2, Maximize, Pause } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface VideoPlayerProps {
  thumbnail: string;
  title: string;
}

const VideoPlayer = ({ thumbnail, title }: VideoPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative aspect-video bg-foreground/10 rounded-xl overflow-hidden group">
      <img
        src={thumbnail}
        alt={title}
        className="w-full h-full object-cover"
      />
      
      {/* Play overlay */}
      <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center transition-opacity group-hover:bg-foreground/50">
        <Button
          size="xl"
          variant="hero"
          className="rounded-full w-20 h-20"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
        </Button>
      </div>

      {/* Video controls bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/80 to-transparent p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-1 bg-primary-foreground/30 rounded-full overflow-hidden">
            <div className="h-full w-1/3 bg-primary rounded-full" />
          </div>
          <span className="text-primary-foreground text-sm">2:45 / 8:30</span>
          <Button variant="ghost" size="icon" className="text-primary-foreground hover:text-primary-foreground/80">
            <Volume2 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-primary-foreground hover:text-primary-foreground/80">
            <Maximize className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
