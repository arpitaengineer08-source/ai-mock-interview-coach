import test from "node:test";
import assert from "node:assert/strict";
import { fallbackQuestion, fallbackEvaluation } from "../lib/fallback.js";
import { QUESTIONS } from "../lib/questions.js";

test("Data Analyst fallback selects an analytics question", () => {
  const question = fallbackQuestion({ role: "Data Analyst", experience: "Fresher", focus: ["SQL", "Python", "Power BI"], difficulty: "Medium", previousQuestions: [] });
  assert.match(question.category, /Data Analytics/);
  assert.ok(QUESTIONS.some((item) => item.question === question.question && item.tags.includes("analytics")));
});

test("Business Analyst fallback selects an analytics question", () => {
  const question = fallbackQuestion({ role: "Business Analyst", experience: "Fresher", focus: ["Business Cases", "Statistics"], difficulty: "Medium", previousQuestions: [] });
  assert.match(question.category, /Data Analytics/);
});

test("analytics evaluation returns valid structured scores and an answer outline", () => {
  const question = QUESTIONS.find((item) => item.category === "Data Analytics / Business Case");
  const result = fallbackEvaluation({
    role: "Data Analyst", experience: "Fresher", focus: ["SQL", "EDA"],
    question: question.question,
    answer: "I would define the KPI and compare revenue trends by customer segment. I would validate missing values and duplicates, calculate average order value, then recommend investigating premium product mix because it may explain higher revenue despite fewer orders."
  });
  for (const score of [result.overallScore, result.technicalScore, result.problemSolvingScore, result.communicationScore]) assert.ok(Number.isInteger(score) && score >= 0 && score <= 10);
  assert.ok(result.betterAnswerOutline.length > 0);
});
