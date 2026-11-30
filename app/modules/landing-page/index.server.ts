import { db } from "~/db";
import { getCatalogueStats, type Db } from "./lib/catalogue-stats";
import { getFeaturedCourses } from "./lib/featured-courses";

export type { CatalogueStats } from "./lib/catalogue-stats";
export type { FeaturedCourse } from "./lib/featured-courses";

/**
 * The figures the landing page shows, bound to a database. The app uses
 * `landingPage`, which reads the app database; tests build their own against
 * a test database.
 */
export function createLandingPage(database: Db) {
  return {
    /**
     * How big the public catalogue is: published courses, every category,
     * and the lessons inside published courses. Drafts and archived courses
     * never count, and neither do their lessons.
     */
    getCatalogueStats() {
      return getCatalogueStats(database);
    },
    /**
     * The newest published courses, newest first, each with its lesson count.
     */
    getFeaturedCourses(limit: number) {
      return getFeaturedCourses(database, limit);
    },
  };
}

// Pure so a route importing this only for its loader doesn't pull the
// database into the client bundle (see `~/db`).
export const landingPage = /* @__PURE__ */ createLandingPage(db);
