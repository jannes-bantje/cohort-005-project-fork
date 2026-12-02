import { count, countDistinct, eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "~/db/schema";
import {
  categories,
  courses,
  CourseStatus,
  lessons,
  modules,
} from "~/db/schema";

export type Db = BetterSQLite3Database<typeof schema>;

export type CatalogueStats = {
  publishedCourses: number;
  categories: number;
  publishedLessons: number;
};

export function getCatalogueStats(db: Db): CatalogueStats {
  const published = eq(courses.status, CourseStatus.Published);

  const courseRow = db
    .select({ total: count() })
    .from(courses)
    .where(published)
    .get();

  const categoryRow = db.select({ total: count() }).from(categories).get();

  const lessonRow = db
    .select({ total: countDistinct(lessons.id) })
    .from(lessons)
    .innerJoin(modules, eq(lessons.moduleId, modules.id))
    .innerJoin(courses, eq(modules.courseId, courses.id))
    .where(published)
    .get();

  return {
    publishedCourses: totalOf(courseRow),
    categories: totalOf(categoryRow),
    publishedLessons: totalOf(lessonRow),
  };
}

// An aggregate with no GROUP BY returns exactly one row, even over no rows.
function totalOf(row: { total: number } | undefined) {
  if (!row) throw new Error("A count query returned no row");
  return row.total;
}
