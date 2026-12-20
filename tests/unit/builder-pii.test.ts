import { describe, expect, it } from "vitest";
import { scanBuilderInputForPii } from "@/lib/security/pii";

describe("scanBuilderInputForPii", () => {
  const roster = ["Maya", "Leo", "Zoe", "Noah", "Ava", "Kai"];

  it("allows seasonal, regional, and historical proper nouns", () => {
    const safeInputs = [
      "Black History Month: Katherine Johnson & Edna Lewis",
      "Alabama Heritage & Rocket City — Huntsville Saturn V and Muscle Shoals",
      "Total Solar Eclipse over Mobile Bay",
      "Gee's Bend Geometric Quilts & Charles Henry Turner",
    ];

    for (const text of safeInputs) {
      expect(scanBuilderInputForPii(text, roster)).toEqual({ verdict: "pass" });
    }
  });

  it("blocks emails, SSNs, phone numbers, salutations, and roster/gradebook terms", () => {
    expect(scanBuilderInputForPii("Contact teacher@school.edu", roster)).toMatchObject({
      verdict: "block",
      ruleId: "email_address",
    });
    expect(scanBuilderInputForPii("Call 555-234-5678", roster)).toMatchObject({
      verdict: "block",
      ruleId: "phone_number",
    });
    expect(scanBuilderInputForPii("SSN 123-45-6789", roster)).toMatchObject({
      verdict: "block",
      ruleId: "ssn",
    });
    expect(scanBuilderInputForPii("For IEP seating chart only", roster)).toMatchObject({
      verdict: "block",
      ruleId: "roster_language",
    });
    expect(scanBuilderInputForPii("Scored 85% on quiz", roster)).toMatchObject({
      verdict: "block",
      ruleId: "gradebook_language",
    });
    expect(scanBuilderInputForPii("Ask Mr. Henderson", roster)).toMatchObject({
      verdict: "block",
      ruleId: "salutation_name",
    });
  });

  it("blocks roster student full names (<FirstName> <LastName>)", () => {
    const res = scanBuilderInputForPii("Special note for Maya Lopez today", roster);
    expect(res).toMatchObject({
      verdict: "block",
      ruleId: "student_full_name",
      excerpt: "Maya Lopez",
    });
  });
});
