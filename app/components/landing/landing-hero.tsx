import { Link } from "react-router";
import { ArrowRight, BookOpen, User } from "lucide-react";
import { Button } from "~/components/ui/button";
import { CourseImage } from "~/components/course-image";
import type { CatalogueStats } from "~/modules/landing-page/index.server";

type PreviewCourse = {
  id: number;
  title: string;
  slug: string;
  coverImageUrl: string | null;
  instructorName: string | null;
  categoryName: string | null;
  lessonCount: number;
};

export function LandingHero({
  stats,
  previewCourses,
  signedIn,
}: {
  stats: CatalogueStats;
  previewCourses: PreviewCourse[];
  signedIn: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-primary/5 to-transparent"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div>
          <HeroCopy />
          <HeroActions signedIn={signedIn} />
          <dl className="mt-14 grid max-w-lg grid-cols-3 divide-x divide-border border-t border-border pt-6">
            <Stat value={stats.publishedCourses} label="Courses" />
            <Stat value={stats.publishedLessons} label="Lessons" />
            <Stat value={stats.categories} label="Categories" />
          </dl>
        </div>
        <CoursePreviewStack courses={previewCourses} />
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="pl-6 first:pl-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-3xl font-bold tracking-tight">{value}</dd>
    </div>
  );
}

function CoursePreviewStack({ courses }: { courses: PreviewCourse[] }) {
  const [front, ...behind] = courses;
  if (!front) return null;

  return (
    <div className="relative mx-auto hidden w-full max-w-md lg:block">
      {behind.slice(0, 2).map((course, index) => (
        <div
          key={course.id}
          aria-hidden
          className={`absolute inset-x-0 top-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm ${
            index === 0
              ? "translate-x-10 -translate-y-8 rotate-3 opacity-80"
              : "-translate-x-8 -translate-y-4 -rotate-3 opacity-60"
          }`}
        >
          <CourseImage
            src={course.coverImageUrl}
            alt=""
            className="aspect-video w-full object-cover"
          />
        </div>
      ))}
      <PreviewCard course={front} />
    </div>
  );
}

function HeroCopy() {
  return (
    <>
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <span className="size-1.5 rounded-full bg-primary" />
        Courses for developers
      </p>
      <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
        Learn to code,
        <br />
        <span className="text-muted-foreground">at your own pace.</span>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Structured courses built by experienced instructors. Track your
        progress, take quizzes, and build real-world skills.
      </p>
    </>
  );
}

function HeroActions({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <Button asChild size="lg">
        <Link to="/courses">
          Browse Courses
          <ArrowRight className="ml-2 size-4" />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        {signedIn ? (
          <Link to="/dashboard">Go to your dashboard</Link>
        ) : (
          <Link to="/signup">Create an account</Link>
        )}
      </Button>
    </div>
  );
}

function PreviewCard({ course }: { course: PreviewCourse }) {
  return (
    <Link
      to={`/courses/${course.slug}`}
      className="group relative block overflow-hidden rounded-xl border border-border bg-card shadow-xl transition-shadow hover:shadow-2xl"
    >
      <CourseImage
        src={course.coverImageUrl}
        alt={course.title}
        className="aspect-video w-full object-cover"
      />
      <div className="p-5">
        {course.categoryName && (
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            {course.categoryName}
          </p>
        )}
        <p className="mt-1 font-semibold leading-snug group-hover:text-primary">
          {course.title}
        </p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="size-3" />
            {course.instructorName ?? "Instructor"}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="size-3" />
            {course.lessonCount} lessons
          </span>
        </div>
      </div>
    </Link>
  );
}
