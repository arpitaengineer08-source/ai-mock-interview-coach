import test from "node:test";
import assert from "node:assert/strict";
import { fallbackQuestion, fallbackEvaluation } from "../server/lib/fallback.js";

const analyticsSetup = {
  role: "Data Analyst",
  experience: "Fresher",
  focus: ["SQL", "Python & Pandas", "Power BI", "Statistics", "EDA"],
  difficulty: "Medium"
};

test("Data Analyst setup selects an analytics question", () => {
  const result = fallbackQuestion(analyticsSetup);
  assert.match(result.category, /Data Analytics/);
  assert.equal(result.mode, "fallback");
  assert.ok(result.question.length > 0);
});

test("analytics question selection rotates without repeating recent questions", () => {
  const first = fallbackQuestion(analyticsSetup);
  const second = fallbackQuestion({
    ...analyticsSetup,
    previousQuestions: [first.question]
  });
  assert.notEqual(second.question, first.question);
  assert.match(second.category, /Data Analytics/);
});

test("SQL analyst answers are evaluated against SQL-specific concepts", () => {
  const question = "Given an orders table, write a SQL query to find the top 3 products by revenue in each category. Explain how you would handle ties and NULL values.";
  const answer = [
    "I join order items to products and categories using product_id and category_id.",
    "I calculate revenue as SUM(quantity * unit_price), then GROUP BY category and product.",
    "I use DENSE_RANK() OVER (PARTITION BY category_id ORDER BY revenue DESC) to rank products.",
    "DENSE_RANK keeps ties at the same rank. I would explicitly handle NULL prices with a documented business rule.",
    "I would validate totals against the source and inspect the query plan and indexes."
  ].join(" ");
  const result = fallbackEvaluation({ question, answer, role: "Data Analyst" });
  assert.ok(result.technicalScore >= 7, JSON.stringify(result));
  assert.ok(result.strengths.some((x) => /revenue|aggregation|window|ranking|join/i.test(x)));
});

test("Power BI questions expose dashboard-specific evaluation guidance", () => {
  const question = "How would you design an executive Power BI dashboard for sales performance? Which KPIs, data model and visualisations would you choose?";
  const result = fallbackEvaluation({
    question,
    answer: "I would clarify the executive decisions and define revenue, profit, margin and target variance. I would build a star schema with a sales fact table and date, product, customer and region dimensions. I would create DAX measures using CALCULATE and time intelligence. KPI cards show headline metrics, line charts show trends and bar charts compare products. Slicers and drill-through support exploration. I would reconcile totals with finance and monitor refresh performance."
  });
  assert.ok(result.betterAnswerOutline.some((x) => /star schema/i.test(x)));
  assert.ok(result.technicalScore > 0);
});

test("analytics questions remain available for a Business Analyst role", () => {
  const result = fallbackQuestion({
    ...analyticsSetup,
    role: "Business Analyst",
    focus: ["EDA", "Statistics"],
    previousQuestions: []
  });
  assert.match(result.category, /Data Analytics/);
});
