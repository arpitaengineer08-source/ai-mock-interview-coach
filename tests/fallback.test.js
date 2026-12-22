import test from "node:test";
import assert from "node:assert/strict";

import { fallbackEvaluation, fallbackQuestion } from "../server/lib/fallback.js";

test("empty answers receive zero scores and actionable guidance", () => {
  const result = fallbackEvaluation({ question: "Explain a hash map.", answer: "" });

  assert.equal(result.overallScore, 0);
  assert.equal(result.technicalScore, 0);
  assert.equal(result.problemSolvingScore, 0);
  assert.ok(result.improvements.length > 0);
  assert.ok(result.betterAnswerOutline.length > 0);
});

test("explicit non-answers receive the low-confidence score", () => {
  const result = fallbackEvaluation({
    question: "Explain a hash map.",
    answer: "I don't know"
  });

  assert.equal(result.overallScore, 1);
  assert.equal(result.source, "rules-engine");
  assert.match(result.mentorNote, /Not knowing is fine/i);
});

test("a reasoned Two Sum answer scores higher than a vague answer", () => {
  const question =
    "Given an array of integers and a target, return the indices of the two numbers that add up to the target. Explain your approach and its complexity.";

  const weak = fallbackEvaluation({
    question,
    answer: "I would use a loop and check the numbers. Then return the answer."
  });

  const strong = fallbackEvaluation({
    question,
    answer: [
      "First, the brute-force approach checks every pair, which takes O(n^2) time.",
      "I would optimise it with a hash map that stores each number and its index.",
      "For each number x, I calculate target - x and check whether that complement is already in the map.",
      "This is a single pass, so the time complexity is O(n) and the space complexity is O(n).",
      "For example, with [2, 7, 11, 15] and target 9, when I reach 7 the map contains 2, so I return indices 0 and 1.",
      "I would also test duplicates, negative values, an empty array and the no-solution case."
    ].join(" ")
  });

  assert.ok(strong.technicalScore > weak.technicalScore);
  assert.ok(strong.problemSolvingScore > weak.problemSolvingScore);
  assert.ok(strong.strengths.length > 0);
  assert.ok(strong.missedPoints.length > 0);
});

test("unknown questions still receive a complete generic evaluation", () => {
  const result = fallbackEvaluation({
    question: "How would you design a notification service?",
    answer: "I would use an API and a queue. The database stores user preferences. I would add retries for failures, rate limits for security, and monitoring to measure delivery latency. A queue improves reliability but adds operational complexity."
  });

  for (const key of [
    "overallScore",
    "technicalScore",
    "problemSolvingScore",
    "communicationScore",
    "strengths",
    "improvements",
    "missedPoints",
    "betterAnswerOutline",
    "followUpQuestion",
    "mentorNote"
  ]) {
    assert.ok(Object.hasOwn(result, key), `missing evaluation field: ${key}`);
  }

  assert.ok(Number.isFinite(result.overallScore));
  assert.ok(result.overallScore >= 0 && result.overallScore <= 10);
});

test("fallback question selection returns the documented response shape", () => {
  const result = fallbackQuestion({
    role: "Data Analyst",
    experience: "Fresher",
    focus: ["SQL", "Python"],
    difficulty: "Easy",
    previousQuestions: []
  });

  assert.equal(typeof result.question, "string");
  assert.ok(result.question.length > 0);
  assert.equal(typeof result.category, "string");
  assert.equal(result.mode, "fallback");
  assert.equal(result.source, "rules-engine");
});
