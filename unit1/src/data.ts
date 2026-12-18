/**
 * Facade over the ACTIVE lesson (chosen by the URL: ?lesson=kings).
 * Each lesson's content lives in src/lessons/<id>.ts
 */
import { ACTIVE } from "./lessons";
export type { MCQ, Station, Block, Lesson } from "./lessons/types";
export { LESSONS, ACTIVE, lessonUrl, lsKey } from "./lessons";

export const LESSON = ACTIVE.meta;
export const TOTAL_POINTS = ACTIVE.totalPoints;
export const STATIONS = ACTIVE.stations;
export const FINAL_QUIZ = ACTIVE.finalQuiz;
export const STRATEGIES = ACTIVE.strategies;
export const BOOK_PAGES = ACTIVE.bookPages;
export const HOME = ACTIVE.home;
export const PLAN = ACTIVE.plan;
export const LessonArt = ACTIVE.Art;
