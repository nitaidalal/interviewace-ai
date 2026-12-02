import assert from "node:assert/strict";
import test from "node:test";
import { cloudinary } from "../src/config/cloudinary.js";
import userRepository from "../src/repositories/user.repository.js";
import userService from "../src/services/user.service.js";

const oldId = "aceinterviewai/avatars/old-photo";
const oldUrl = `https://res.cloudinary.com/demo/image/upload/v123/${oldId}.jpg`;
const file = { buffer: Buffer.from("test image") };

function setup(t, { uploadError, saveError, cleanupError } = {}) {
  const calls = [];
  const uploaded = {
    public_id: "aceinterviewai/avatars/new-photo",
    secure_url: "https://example.com/new-photo.jpg",
  };
  t.mock.method(userRepository, "findById", async () => ({ avatar: oldUrl }));
  t.mock.method(cloudinary.uploader, "upload_stream", (options, callback) => {
    assert.ok(options.public_id.startsWith("user_user-1_"));
    assert.notEqual(options.public_id, "user_user-1");
    return { end() { calls.push("upload"); callback(uploadError, uploaded); } };
  });
  t.mock.method(userRepository, "updateAvatar", async (_id, avatar) => {
    calls.push("save");
    if (saveError) throw saveError;
    return { avatar };
  });
  t.mock.method(userRepository, "removeAvatar", async () => {
    calls.push("remove");
    if (saveError) throw saveError;
    return { avatar: null };
  });
  t.mock.method(cloudinary.uploader, "destroy", async (id) => {
    calls.push(`delete:${id}`);
    if (cleanupError) throw cleanupError;
    return { result: "ok" };
  });
  return { calls, uploaded };
}

test("replacement saves the new URL before deleting the old photo", async (t) => {
  const { calls, uploaded } = setup(t);
  const user = await userService.uploadAvatar("user-1", file);
  assert.equal(user.avatar, uploaded.secure_url);
  assert.deepEqual(calls, ["upload", "save", `delete:${oldId}`]);
});

test("failed upload keeps the old photo and database unchanged", async (t) => {
  const error = new Error("Upload failed");
  const { calls } = setup(t, { uploadError: error });
  await assert.rejects(userService.uploadAvatar("user-1", file), error);
  assert.deepEqual(calls, ["upload"]);
});

test("failed database save cleans up only the new photo", async (t) => {
  const error = new Error("Database unavailable");
  const { calls, uploaded } = setup(t, { saveError: error });
  await assert.rejects(userService.uploadAvatar("user-1", file), error);
  assert.deepEqual(calls, ["upload", "save", `delete:${uploaded.public_id}`]);
});

test("failed database removal does not delete the current photo", async (t) => {
  const error = new Error("Database unavailable");
  const { calls } = setup(t, { saveError: error });
  await assert.rejects(userService.removeAvatar("user-1"), error);
  assert.deepEqual(calls, ["remove"]);
});

test("removal clears the database before deleting the image", async (t) => {
  const { calls } = setup(t);
  const user = await userService.removeAvatar("user-1");
  assert.equal(user.avatar, null);
  assert.deepEqual(calls, ["remove", `delete:${oldId}`]);
});

test("cleanup failure does not fail a successfully saved photo", async (t) => {
  const { uploaded } = setup(t, { cleanupError: new Error("Cloudinary unavailable") });
  const warning = t.mock.method(console, "warn", () => {});
  const user = await userService.uploadAvatar("user-1", file);
  assert.equal(user.avatar, uploaded.secure_url);
  assert.equal(warning.mock.callCount(), 1);
});
