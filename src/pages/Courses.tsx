import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search, Filter, X, Clock, Users, Star, BookOpen } from "lucide-react";

const CATEGORIES = [
  "All Categories",
  "Computer Science",
  "Data Science",
  "Web Development",
  "Business",
  "Finance",
  "Economics",
  "Marketing",
  "Cybersecurity",
  "Psychology",
  "Personal Development",
];

const LEVELS = ["All Levels", "Beginner", "Intermediate", "Advanced"];

const DURATIONS = [
  { label: "Any Duration", value: "all" },
  { label: "Under 2 hours", value: "short" },
  { label: "2-5 hours", value: "medium" },
  { label: "5-10 hours", value: "long" },
  { label: "10+ hours", value: "extended" },
];

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedLevel, setSelectedLevel] = useState("All Levels");
  const [selectedDuration, setSelectedDuration] = useState("all");
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [showFilters, setShowFilters] = useState(true);

  const { data: courses, isLoading } = useQuery({
    queryKey: ["all-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Parse duration string to hours for filtering
  const parseDuration = (duration: string | null): number => {
    if (!duration) return 0;
    const match = duration.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
  };

  const filteredCourses = useMemo(() => {
    if (!courses) return [];

    return courses.filter((course) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor_name?.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory =
        selectedCategory === "All Categories" ||
        course.category === selectedCategory;

      // Level filter
      const matchesLevel =
        selectedLevel === "All Levels" || course.level === selectedLevel;

      // Price filter
      const price = Number(course.price) || 0;
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];

      // Duration filter
      const hours = parseDuration(course.duration);
      let matchesDuration = true;
      if (selectedDuration === "short") matchesDuration = hours < 2;
      else if (selectedDuration === "medium")
        matchesDuration = hours >= 2 && hours < 5;
      else if (selectedDuration === "long")
        matchesDuration = hours >= 5 && hours < 10;
      else if (selectedDuration === "extended") matchesDuration = hours >= 10;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLevel &&
        matchesPrice &&
        matchesDuration
      );
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel, priceRange, selectedDuration]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setSelectedLevel("All Levels");
    setSelectedDuration("all");
    setPriceRange([0, 1000]);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedCategory !== "All Categories" ||
    selectedLevel !== "All Levels" ||
    selectedDuration !== "all" ||
    priceRange[0] !== 0 ||
    priceRange[1] !== 1000;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="pt-28 pb-12 bg-gradient-to-br from-primary via-primary/95 to-primary/90">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Course Catalog
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl">
            Explore our comprehensive library of professional courses designed
            to enhance your skills and advance your career.
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search courses by title, description, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg bg-background border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <div className="lg:w-72 shrink-0">
              <div className="sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-foreground flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </h2>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-muted-foreground"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Clear
                    </Button>
                  )}
                </div>

                <Card>
                  <CardContent className="p-4 space-y-6">
                    <Accordion
                      type="multiple"
                      defaultValue={["category", "level", "price", "duration"]}
                    >
                      {/* Category Filter */}
                      <AccordionItem value="category">
                        <AccordionTrigger className="text-sm font-medium">
                          Category
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-2">
                            {CATEGORIES.map((category) => (
                              <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                  selectedCategory === category
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                              >
                                {category}
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Level Filter */}
                      <AccordionItem value="level">
                        <AccordionTrigger className="text-sm font-medium">
                          Level
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-2">
                            {LEVELS.map((level) => (
                              <button
                                key={level}
                                onClick={() => setSelectedLevel(level)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                  selectedLevel === level
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                              >
                                {level}
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Price Filter */}
                      <AccordionItem value="price">
                        <AccordionTrigger className="text-sm font-medium">
                          Price Range
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="pt-4 px-2">
                            <Slider
                              value={priceRange}
                              onValueChange={setPriceRange}
                              max={1000}
                              min={0}
                              step={10}
                              className="mb-4"
                            />
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <span>${priceRange[0]}</span>
                              <span>${priceRange[1]}</span>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Duration Filter */}
                      <AccordionItem value="duration">
                        <AccordionTrigger className="text-sm font-medium">
                          Duration
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-2">
                            {DURATIONS.map((duration) => (
                              <button
                                key={duration.value}
                                onClick={() => setSelectedDuration(duration.value)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                  selectedDuration === duration.value
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                              >
                                {duration.label}
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Course Grid */}
            <div className="flex-1">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">
                  {isLoading ? (
                    <Skeleton className="h-5 w-32" />
                  ) : (
                    `${filteredCourses.length} courses found`
                  )}
                </p>
                <Select defaultValue="newest">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="popular">Most Popular</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Course Cards */}
              {isLoading ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-video" />
                      <CardContent className="p-5">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2 mb-4" />
                        <Skeleton className="h-4 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No courses found</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your filters or search query
                  </p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCourses.map((course) => (
                    <Card
                      key={course.id}
                      className="overflow-hidden group hover:shadow-card-hover transition-all duration-300"
                    >
                      <div className="aspect-video relative overflow-hidden bg-muted">
                        {course.thumbnail_url ? (
                          <img
                            src={course.thumbnail_url}
                            alt={`${course.title} - ${course.category || 'Professional'} course`}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex gap-2">
                          {course.category && (
                            <Badge className="bg-primary/90 hover:bg-primary">
                              {course.category}
                            </Badge>
                          )}
                        </div>
                        {course.level && (
                          <Badge
                            variant="secondary"
                            className="absolute top-3 right-3"
                          >
                            {course.level}
                          </Badge>
                        )}
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-foreground text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {course.instructor_name || "IZYCOM Instructor"}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {course.duration || "Self-paced"}
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-accent fill-accent" />
                            4.8
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-border">
                          <div className="font-bold text-lg text-primary">
                            {Number(course.price) === 0 ? (
                              "Free"
                            ) : (
                              <>
                                ${Number(course.price).toFixed(2)}
                                {course.original_price && (
                                  <span className="text-sm text-muted-foreground line-through ml-2">
                                    ${Number(course.original_price).toFixed(2)}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                          <Button variant="hero" size="sm" asChild>
                            <Link to={`/course/${course.id}`}>View Course</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Courses;
