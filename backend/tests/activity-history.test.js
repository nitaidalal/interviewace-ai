import assert from "node:assert/strict";
import test from "node:test";

import Activity from "../src/models/activity.model.js";
import activityRepository from "../src/repositories/activity.repository.js";
import activityService from "../src/services/activity.service.js";

test("activity history forwards page, limit, and type filters", async (t) => {
  const userId = "user-1";
  const rows = [
    {
      _id: "activity-1",
      type: "resume",
      referenceId: "analysis-1",
      title: "Resume ATS Analysis",
      score: 82,
      createdAt: new Date("2026-01-02T00:00:00Z"),
    },
  ];
  const findByUser = t.mock.method(
    activityRepository,
    "findByUser",
    async () => ({
      items: rows,
      pagination: { page: 2, limit: 5, totalItems: 6, totalPages: 2 },
    }),
  );

  const result = await activityService.getActivitiesByUser(userId, {
    page: "2",
    limit: "5",
    type: "resume",
  });

  assert.deepEqual(findByUser.mock.calls[0].arguments, [
    userId,
    { page: 2, limit: 5, type: "resume" },
  ]);
  assert.equal(result.items[0].referenceId, "analysis-1");
  assert.equal(result.pagination.page, 2);
});

test("activity history defaults missing params and caps the page size", async (t) => {
  const findByUser = t.mock.method(
    activityRepository,
    "findByUser",
    async (_userId, params) => ({ items: [], pagination: params }),
  );

  await activityService.getActivitiesByUser("user-1", {});
  await activityService.getActivitiesByUser("user-1", { limit: "100" });

  assert.deepEqual(findByUser.mock.calls[0].arguments[1], {
    page: 1,
    limit: 10,
    type: "all",
  });
  assert.deepEqual(findByUser.mock.calls[1].arguments[1], {
    page: 1,
    limit: 50,
    type: "all",
  });
});

test("activity history rejects invalid pagination before querying", async (t) => {
  const findByUser = t.mock.method(activityRepository, "findByUser");

  await assert.rejects(
    activityService.getActivitiesByUser("user-1", { page: "0" }),
    (error) => error.statusCode === 400,
  );
  assert.equal(findByUser.mock.callCount(), 0);
});

test("activity writes use an idempotent upsert in the supplied transaction", async (t) => {
  const result = { acknowledged: true };
  const findOneAndUpdate = t.mock.method(
    Activity,
    "findOneAndUpdate",
    async () => result,
  );
  const session = { id: "transaction-1" };
  const data = {
    user: "user-1",
    type: "resume",
    referenceId: "analysis-1",
    title: "Resume ATS Analysis",
    score: 82,
  };

  assert.equal(
    await activityRepository.upsertByReference(data, { session }),
    result,
  );
  assert.deepEqual(findOneAndUpdate.mock.calls[0].arguments, [
    { referenceId: "analysis-1", type: "resume" },
    { $setOnInsert: data },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
      session,
    },
  ]);
});
