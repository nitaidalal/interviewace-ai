import { randomUUID } from "node:crypto";
import userRepository from "../repositories/user.repository.js";
import creditService from "./credit.service.js";
import ApiError from "../utils/ApiError.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicId,
} from "../utils/cloudinaryHelper.js";
import { EXPERIENCE_MAP } from "../utils/constants.js";

/**
 * Maps years of experience to a level string
 */
const mapYearsToLevel = (years) => {
  if (years === 0) return "fresher";
  const match = EXPERIENCE_MAP.find(
    (e) => years >= e.minYears && years <= e.maxYears,
  );
  return match?.level ?? "fresher";
};

// Cloud cleanup should not turn a successful profile update into an error.
const deleteAvatarImage = async (publicId) => {
  if (!publicId) return;
  try {
    await deleteFromCloudinary(publicId);
  } catch (error) {
    console.warn("Avatar image cleanup failed:", error.message);
  }
};

const userService = {
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, "User not found");
    return user;
  },

  async updateProfile(userId, data) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    if (data.experience?.years !== undefined) {
      data.experience.level = mapYearsToLevel(data.experience.years);
    }

    const updated = await userRepository.updateById(userId, data);
    return updated;
  },

  async uploadAvatar(userId, file) {
    if (!file) throw new ApiError(400, "No image file provided");

    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    // A unique ID keeps the current photo safe until the new URL is saved.
    const result = await uploadToCloudinary(
      file.buffer,
      "interviewaceai/avatars",
      `user_${userId}_${randomUUID()}`,
    );

    let updated;
    try {
      updated = await userRepository.updateAvatar(userId, result.secure_url);
      if (!updated) throw new ApiError(404, "User not found");
    } catch (error) {
      await deleteAvatarImage(result.public_id);
      throw error;
    }

    await deleteAvatarImage(extractPublicId(user.avatar));
    return updated;
  },

  async removeAvatar(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    if (!user.avatar) throw new ApiError(400, "No avatar to remove");

    // Clear the database first so a failed save leaves the current image intact.
    const updated = await userRepository.removeAvatar(userId);
    if (!updated) throw new ApiError(404, "User not found");
    await deleteAvatarImage(extractPublicId(user.avatar));
    return updated;
  },

  async getCredits(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    // Check expiry and reset daily if needed before returning
    const refreshed = await creditService.checkSubscriptionExpiry(user);
    const final = await creditService.resetDailyIfNeeded(refreshed);

    return creditService.getCreditSummary(final);
  },
};

export default userService;
