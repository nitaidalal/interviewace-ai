import { useEffect } from "react";
import { useSelector } from "react-redux";
import RegisterForm from "../features/auth/RegisterForm.jsx";
import { ROUTES } from "../utils/constants.js";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) navigate(ROUTES.DASHBOARD, { replace: true });
  }, [isAuthenticated, navigate]);

  return <RegisterForm />;
};

export default RegisterPage;
