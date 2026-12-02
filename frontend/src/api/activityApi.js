import axiosInstance from "./axiosInstance.js";

export const getActivities = ({ page = 1, limit = 10, type = "all", signal } = {}) =>
  axiosInstance.get("/activities", { params: { page, limit, type }, signal });
