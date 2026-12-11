import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isAuthenticated } from "../utils/auth";

export default function PublicRoute() {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "");
  const publicAuthPaths = [
    "/public/login",
    "/public/register",
    "/public/register-verify",
    "/public/forgot-password",
    "/public/success",
  ];

  if (publicAuthPaths.includes(currentPath)) {
    return <Outlet />;
  }

  if (!isAuthenticated("public")) {
    return <Navigate to="/public/login" replace />;
  }

  return <Outlet />;
}