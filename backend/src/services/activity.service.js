import activityRepository from "../repositories/activity.repository.js";
import ApiError from "../utils/ApiError.js";

const VALID_TYPES = ["all", "interview", "resume", "programming"];
const MAX_LIMIT = 50;

const parsePositiveInteger = (value, defaultValue, label) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  if (
    (typeof value !== "string" && typeof value !== "number") ||
    (typeof value === "string" && !/^[1-9]\d*$/.test(value))
  ) {
    throw new ApiError(400, `${label} must be a positive integer`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new ApiError(400, `${label} must be a positive integer`);
  }

  return parsed;
};

const validateParams = ({ page, limit, type } = {}) => ({
  page: parsePositiveInteger(page, 1, "Page"),
  limit: Math.min(parsePositiveInteger(limit, 10, "Limit"), MAX_LIMIT),
  type: VALID_TYPES.includes(type) ? type : "all",
});


const activityService = {
  async getActivitiesByUser(userId, rawParams) {
    const { page, limit, type } = validateParams(rawParams);
    const result = await activityRepository.findByUser(userId, {
      page,
      limit,
      type,
    });

    const items = result.items.map((item) => ({
      id: item._id,
      type: item.type,
      referenceId: item.referenceId,
      title: item.title,
      score: item.score,
      language: item.language ?? null,
      createdAt: item.createdAt,
    }));

    return { items, pagination: result.pagination };
  },

  async createInterviewActivity({
    userId,
    interviewId,
    title,
    score,
    session = null,
  }) {
    return activityRepository.upsertByReference(
      {
        user: userId,
        type: "interview",
        referenceId: interviewId,
        title,
        score,
      },
      { session },
    );
  },

  async createResumeActivity({ userId, resumeId, score, session = null }) {
    return activityRepository.upsertByReference(
      {
        user: userId,
        type: "resume",
        referenceId: resumeId,
        title: "Resume ATS Analysis",
        score,
      },
      { session },
    );
  },
  async createProgrammingActivity({
    userId,
    submissionId,
    title,
    score,
    language,
  }) {
    return activityRepository.upsertByReference({
      user: userId,
      type: "programming",
      referenceId: submissionId,
      title,
      score,
      language: language ?? null,
    });
  },
};

export default activityService;
