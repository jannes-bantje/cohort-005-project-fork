import { describe, it, expect, beforeEach } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { CourseStatus } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createLandingPage } from "../index.server";

let db: TestDb;
let instructorId: number;
let categoryId: number;
let publishedCourseId: number;

beforeEach(() => {
  db = createTestDb();
  const base = seedBaseData(db);
  instructorId = base.instructor.id;
  categoryId = base.category.id;
  publishedCourseId = base.course.id;
});

// ─── Fixtures ───
// This module only reads the catalogue; nothing in it writes courses,
// modules or lessons, so rows go in directly. Kept in one place so a schema
// change touches only this block.

let slugCounter = 0;

function addCourse(status: CourseStatus, createdAt?: string) {
  slugCounter += 1;
  return db
    .insert(schema.courses)
    .values({
      title: `Course ${slugCounter}`,
      slug: `landing-course-${slugCounter}`,
      description: "A course",
      salesCopy: markdown("Sales copy"),
      instructorId,
      categoryId,
      status,
      createdAt,
    })
    .returning()
    .get().id;
}

function addCategory(slug: string) {
  db.insert(schema.categories).values({ name: slug, slug }).run();
}

function addLessons(courseId: number, howMany: number) {
  const moduleId = db
    .insert(schema.modules)
    .values({ courseId, title: "Module", position: 1 })
    .returning()
    .get().id;
  for (let position = 1; position <= howMany; position++) {
    db.insert(schema.lessons)
      .values({ moduleId, title: `Lesson ${position}`, position })
      .run();
  }
}

function stats() {
  return createLandingPage(db).getCatalogueStats();
}

describe("getCatalogueStats", () => {
  it("counts zero lessons when no course has any", () => {
    expect(stats()).toEqual({
      publishedCourses: 1,
      categories: 1,
      publishedLessons: 0,
    });
  });

  it("counts only published courses", () => {
    addCourse(CourseStatus.Published);
    addCourse(CourseStatus.Draft);
    addCourse(CourseStatus.Archived);

    expect(stats().publishedCourses).toBe(2);
  });

  it("counts every category, used or not", () => {
    addCategory("design");
    addCategory("data");

    expect(stats().categories).toBe(3);
  });

  it("counts lessons across every module of every published course", () => {
    addLessons(publishedCourseId, 3);
    addLessons(publishedCourseId, 2);
    addLessons(addCourse(CourseStatus.Published), 4);

    expect(stats().publishedLessons).toBe(9);
  });

  it("leaves out lessons in draft and archived courses", () => {
    addLessons(publishedCourseId, 2);
    addLessons(addCourse(CourseStatus.Draft), 5);
    addLessons(addCourse(CourseStatus.Archived), 7);

    expect(stats().publishedLessons).toBe(2);
  });

  it("counts more than fifty published courses", () => {
    for (let i = 0; i < 55; i++) addCourse(CourseStatus.Published);

    expect(stats().publishedCourses).toBe(56);
  });
});

function featured(limit: number) {
  return createLandingPage(db).getFeaturedCourses(limit);
}

describe("getFeaturedCourses", () => {
  it("lists only published courses", () => {
    addCourse(CourseStatus.Draft);
    addCourse(CourseStatus.Archived);

    expect(featured(3).map((course) => course.id)).toEqual([publishedCourseId]);
  });

  it("lists the newest first, up to the limit", () => {
    addCourse(CourseStatus.Published, "2028-01-01 00:00:00");
    const newest = addCourse(CourseStatus.Published, "2030-01-01 00:00:00");
    const next = addCourse(CourseStatus.Published, "2029-01-01 00:00:00");

    expect(featured(2).map((course) => course.id)).toEqual([newest, next]);
  });

  it("counts lessons across every module of each course", () => {
    addLessons(publishedCourseId, 3);
    addLessons(publishedCourseId, 2);
    const empty = addCourse(CourseStatus.Published);

    const counts = Object.fromEntries(
      featured(3).map((course) => [course.id, course.lessonCount])
    );
    expect(counts).toEqual({ [publishedCourseId]: 5, [empty]: 0 });
  });

  it("names each course's instructor and category", () => {
    const [course] = featured(1);

    expect(course).toMatchObject({
      instructorName: "Test Instructor",
      categoryName: "Programming",
    });
  });
});
