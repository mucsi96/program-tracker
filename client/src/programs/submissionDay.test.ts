import { describe, expect, test } from "vitest"
import { submissionDay } from "./submissionDay"

// The tests run in Europe/Berlin (vite.config.ts).
const day = (submittedAt: string, now: string) =>
  submissionDay(new Date(submittedAt), new Date(now))

describe("submissionDay", () => {
  test.each([
    [0, "today"],
    [1, "yesterday"],
    [2, "2 days ago"],
    [6, "6 days ago"],
    [7, "last week"],
    [13, "last week"],
    [14, "2 weeks ago"],
    [15, "2 weeks ago"],
    [20, "2 weeks ago"],
    [21, "3 weeks ago"],
    [28, "4 weeks ago"],
    [29, "4 weeks ago"],
    [30, "last month"],
    [59, "last month"],
    [60, "2 months ago"],
    [90, "3 months ago"],
    [359, "11 months ago"],
    [360, "12 months ago"],
    [364, "12 months ago"],
    [365, "last year"],
    [729, "last year"],
    [730, "2 years ago"],
  ])("%i calendar days ago is %s", (days, expected) => {
    const now = new Date("2026-12-27T12:00:00+01:00")
    const submittedAt = new Date(now)
    submittedAt.setDate(now.getDate() - days)

    expect(submissionDay(submittedAt, now)).toBe(expected)
  })

  test.each([
    // Late yesterday: twenty minutes apart, but across midnight.
    ["2026-12-26T23:50:00+01:00", "2026-12-27T00:10:00+01:00", "yesterday"],
    ["2026-12-26T23:59:59+01:00", "2026-12-27T00:00:00+01:00", "yesterday"],
    ["2026-12-27T00:00:00+01:00", "2026-12-27T23:59:59+01:00", "today"],
    // Almost two days apart, but only one midnight between them.
    ["2026-12-26T00:00:00+01:00", "2026-12-27T23:59:59+01:00", "yesterday"],
    // The same day in UTC, but not in the browser's time zone.
    ["2026-12-26T22:30:00Z", "2026-12-26T23:30:00Z", "yesterday"],
    ["2025-12-31T23:50:00+01:00", "2026-01-01T00:10:00+01:00", "yesterday"],
  ])("counts midnights: %s seen at %s is %s", (submittedAt, now, expected) => {
    expect(day(submittedAt, now)).toBe(expected)
  })

  test.each([
    // The clocks went forward on 29 March 2026 (a day of 23 hours) and back
    // on 25 October (25 hours).
    ["2026-03-29T00:00:00+01:00", "2026-03-30T00:00:00+02:00", "yesterday"],
    ["2026-03-28T12:00:00+01:00", "2026-04-04T00:30:00+02:00", "last week"],
    ["2026-10-25T00:00:00+02:00", "2026-10-25T23:30:00+01:00", "today"],
    ["2026-10-24T23:30:00+02:00", "2026-10-26T00:10:00+01:00", "2 days ago"],
  ])(
    "is not misled by daylight saving time: %s seen at %s is %s",
    (submittedAt, now, expected) => {
      expect(day(submittedAt, now)).toBe(expected)
    }
  )

  test("is today when the browser's clock is behind the server's", () => {
    expect(day("2026-12-27T00:01:00+01:00", "2026-12-26T23:59:00+01:00")).toBe(
      "today"
    )
  })
})
