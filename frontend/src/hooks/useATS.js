import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { analyzeResume, getATSById } from "../api/atsApi.js";
import { parseApiError } from "../utils/errorParser.js";

const useATS = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const analyze = useCallback(async (file) => {
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await analyzeResume(formData);
      setAnalysis(res.data.data.analysis);
      toast.success("Resume analyzed successfully");
    } catch (err) {
      toast.error(parseApiError(err));
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const fetchById = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await getATSById(id);
      setAnalysis(res.data.data.analysis);
    } catch (err) {
      toast.error(parseApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setAnalysis(null);
  }, []);

  return {
    analysis,
    loading,
    analyzing,
    analyze,
    fetchById,
    reset,
  };
};

export default useATS;
