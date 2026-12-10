import { describe, expect, it } from "vitest";
import { ALERT_TAG as CORE_ALERT_TAG, EMAIL_MAX, TRADE_LABEL, alertEmails, atomFeed, cityTag as coreCityTag, feedName, stampSeen, tagFilter, tradeTag as coreTradeTag } from "../../scripts/alerts-core.mjs";
import { ALERT_TAG, LEAD_TRADES, alertTags, buttondownAction, cityTag, feedPath, looksLikeEmail, tradeTag } from "./signup";
import { LEAD_CITIES } from "./leadCities";

const job = (id: string, over: Record<string, unknown> = {}) => ({
  id, addr: `${id} Main Street`, region: "Brooklyn", area: "Park Slope", zip: "11217", cost: 100000,
  type: "Alteration", status: "Approved", filed: "2026-12-08", approved: "", desc: "Re-roof <the> building", bldg: "", trades: ["roofing"],
  url: `https://example.gov/${id}`, ...over,
});
const file = (jobs: object[], updated = "2026-12-10T11:00:00Z") => ({ updated, source: "test", minCost: 25000, days: 60, jobs });
const TODAY = "2026-12-10";

describe("new-lead tracking", () => {
  it("marks jobs missing from the live site as new and keeps the first-seen day for the rest", () => {
    const live = file([{ ...job("A"), seen: "2026-12-01" }, job("B")], "2026-12-09T11:00:00Z");
    const { data, fresh } = stampSeen(file([job("A"), job("B"), job("C")]), live, TODAY, true);
    expect(data.jobs.map((j: { seen: string }) => j.seen)).toEqual(["2026-12-01", "2026-12-08", TODAY]);
    expect(fresh.map((j: { id: string }) => j.id)).toEqual(["C"]);
  });

  it("holds new jobs for the daily run when a code push deploys first, then emails them once", () => {
    const live = file([job("A")], "2026-12-09T11:00:00Z");
    const push = stampSeen(file([job("A"), job("C")], "2026-12-10T08:00:00Z"), live, TODAY, false);
    expect(push.fresh).toEqual([]);
    expect(push.data.jobs[1]).toMatchObject({ id: "C", seen: TODAY, pending: 1 });
    const daily = stampSeen(file([job("A"), job("C")]), push.data, TODAY, true);
    expect(daily.fresh.map((j: { id: string }) => j.id)).toEqual(["C"]);
    expect(daily.data.jobs[1].pending).toBeUndefined();
    expect(stampSeen(file([job("A"), job("C")], "2026-12-11T11:00:00Z"), daily.data, "2026-12-11", true).fresh).toEqual([]);
  });

  it("emails nothing without a live copy, from a stale fallback copy, or for old filings", () => {
    expect(stampSeen(file([job("A")]), null, TODAY, true).fresh).toEqual([]);
    const live = file([job("A")], "2026-12-10T11:00:00Z");
    expect(stampSeen(file([job("A"), job("C")], "2026-12-09T11:00:00Z"), live, TODAY, true).fresh).toEqual([]);
    const { data, fresh } = stampSeen(file([job("A"), job("OLD", { filed: "2026-10-01" })]), file([job("A")], "2026-12-09T00:00:00Z"), TODAY, true);
    expect(fresh).toEqual([]);
    expect(data.jobs[1].seen).toBe("2026-10-01");
  });
});

describe("lead feeds and emails", () => {
  const jobs = [
    { ...job("A"), seen: TODAY, cost: 250000 },
    { ...job("B", { region: "Queens", area: "Astoria", trades: ["roofing", "facade"] }), seen: "2026-12-09" },
    { ...job("OLD"), seen: "2026-11-01" },
    { ...job("D", { trades: ["paint"] }), seen: TODAY },
  ];

  it("lists only recent jobs of the trade in an escaped Atom feed", () => {
    const xml = atomFeed({ city: "nyc", trade: "roofing", jobs, site: "https://x.test/GRODT", updated: "2026-12-10T11:00:00Z", today: TODAY });
    expect(xml).toContain("<title>New roofing leads in New York City");
    expect(xml.match(/<entry>/g)).toHaveLength(2);
    expect(xml).not.toContain("OLD Main");
    expect(xml).toContain("Re-roof &lt;the&gt; building");
    expect(xml).toContain('href="https://x.test/GRODT/data/leads/feeds/nyc-roofing.xml"');
    expect(atomFeed({ city: "nyc", trade: null, jobs, site: "s", updated: "u", today: TODAY }).match(/<entry>/g)).toHaveLength(3);
  });

  it("writes one email per trade, biggest jobs first, grouped by area", () => {
    const emails = alertEmails({ city: "nyc", fresh: jobs.slice(0, 2), site: "https://x.test/GRODT", today: TODAY });
    expect(emails.map((e) => e.trade)).toEqual(["roofing", "facade"]);
    const [roof] = emails;
    expect(roof.subject).toBe("2 new roofing leads in New York City · Dec 10");
    expect(roof.tags).toEqual(["lead-alerts", "city-nyc", "trade-roofing"]);
    expect(roof.body).toContain("### Brooklyn");
    expect(roof.body).toContain("### Queens");
    expect(roof.body).toContain("Re-roof \\<the\\> building");
    expect(roof.body).toContain("[See every open job in New York City](https://x.test/GRODT/leads/)");
    expect(emails[1].subject).toBe("1 new facade & masonry lead in New York City · Dec 10");
  });

  it("caps a long email and says how many more there are", () => {
    const many = Array.from({ length: EMAIL_MAX + 5 }, (_, i) => job(`J${i}`));
    expect(alertEmails({ city: "seattle", fresh: many, site: "s", today: TODAY })[0].body).toContain("Plus 5 more.");
  });

  it("builds a Buttondown filter that needs every tag", () => {
    expect(tagFilter(["t1", "t2"])).toEqual({ predicate: "and", groups: [], filters: [
      { field: "subscriber.tags", operator: "contains", value: "t1" },
      { field: "subscriber.tags", operator: "contains", value: "t2" },
    ] });
  });
});

describe("sign-up forms", () => {
  it("tags a lead-alert sign-up the same way the sender looks for it", () => {
    expect(alertTags("la", ["roofing", "paint", "roofing"])).toEqual(["lead-alerts", "city-la", "trade-roofing", "trade-paint"]);
    expect(ALERT_TAG).toBe(CORE_ALERT_TAG);
    for (const c of LEAD_CITIES) expect(cityTag(c.id)).toBe(coreCityTag(c.id));
    expect(tradeTag("facade")).toBe(coreTradeTag("facade"));
    expect(LEAD_TRADES).toEqual(TRADE_LABEL);
    expect(feedPath("sf", "paint")).toBe(`/data/leads/feeds/${feedName("sf", "paint")}`);
  });

  it("posts to Buttondown's embed endpoint and catches obvious typos", () => {
    expect(buttondownAction("hardhat")).toBe("https://buttondown.com/api/emails/embed-subscribe/hardhat");
    expect(looksLikeEmail("pat@roofing.co")).toBe(true);
    expect(looksLikeEmail("pat@roofing")).toBe(false);
    expect(looksLikeEmail("pat roofing.com")).toBe(false);
  });
});
