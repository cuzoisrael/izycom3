import { Play, Volume2, Maximize, Pause } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";

interface VideoPlayerProps {
  thumbnail: string;
  title: string;
  previewVideoUrl?: string | null;
}

// Extract video ID from YouTube or Vimeo URLs
const parseVideoUrl = (url: string): { type: "youtube" | "vimeo" | null; id: string | null } => {
  // YouTube patterns
  const youtubePatterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of youtubePatterns) {
    const match = url.match(pattern);
    if (match) {
      return { type: "youtube", id: match[1] };
    }
  }

  // Vimeo patterns
  const vimeoPatterns = [
    /vimeo\.com\/(\d+)/,
    /player\.vimeo\.com\/video\/(\d+)/,
  ];

  for (const pattern of vimeoPatterns) {
    const match = url.match(pattern);
    if (match) {
      return { type: "vimeo", id: match[1] };
    }
  }

  return { type: null, id: null };
};

const VideoPlayer = ({ thumbnail, title, previewVideoUrl }: VideoPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const videoInfo = previewVideoUrl ? parseVideoUrl(previewVideoUrl) : { type: null, id: null };
  const hasEmbed = videoInfo.type !== null && videoInfo.id !== null;

  const getEmbedUrl = () => {
    if (videoInfo.type === "youtube") {
      return `https://www.youtube.com/embed/${videoInfo.id}?autoplay=1&rel=0`;
    }
    if (videoInfo.type === "vimeo") {
      return `https://player.vimeo.com/video/${videoInfo.id}?autoplay=1`;
    }
    return null;
  };

  if (isPlaying && hasEmbed) {
    return (
      <div className="relative rounded-xl overflow-hidden bg-foreground/10">
        <AspectRatio ratio={16 / 9}>
          <iframe
            src={getEmbedUrl()!}
            title={title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </AspectRatio>
        <Button
          size="sm"
          variant="secondary"
          className="absolute top-4 right-4 z-10"
          onClick={() => setIsPlaying(false)}
        >
          Close Preview
        </Button>
      </div>
    );
  }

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
          onClick={() => setIsPlaying(true)}
        >
          <Play className="w-8 h-8 ml-1" />
        </Button>
      </div>

      {/* Badge for video type */}
      {hasEmbed && (
        <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
          {videoInfo.type === "youtube" ? "YouTube" : "Vimeo"} Preview
        </div>
      )}

      {/* Video controls bar (visual only for thumbnail state) */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/80 to-transparent p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-1 bg-primary-foreground/30 rounded-full overflow-hidden">
            <div className="h-full w-0 bg-primary rounded-full" />
          </div>
          <span className="text-primary-foreground text-sm">
            {hasEmbed ? "Click to play" : "Preview"}
          </span>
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
