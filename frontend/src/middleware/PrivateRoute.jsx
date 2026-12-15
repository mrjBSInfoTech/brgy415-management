import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { getOfficialProfile } from "../api/private/authenticationAPI";
import {
  clearAuthData,
  isAuthenticated,
  isTabSessionOwner,
  subscribeToTabSessionConflict,
} from "../utils/auth";

const syncPrivateStorage = (profile) => {
  if (!profile) return;
  localStorage.setItem("private_logged_in", "true");
  if (profile.official_account_id !== undefined) {
    localStorage.setItem("private_official_account_id", String(profile.official_account_id ?? ""));
  }
  if (profile.password_changed !== undefined) {
    localStorage.setItem("private_password_changed", String(profile.password_changed ?? ""));
  }
  if (profile.username !== undefined) {
    localStorage.setItem("private_username", profile.username ?? "");
  }
  if (profile.account_type !== undefined) {
    localStorage.setItem("private_account_type", profile.account_type ?? "");
  }
  if (profile.can_add !== undefined) {
    localStorage.setItem("private_can_add", String(profile.can_add ?? ""));
  }
  if (profile.can_edit !== undefined) {
    localStorage.setItem("private_can_edit", String(profile.can_edit ?? ""));
  }
  if (profile.can_delete !== undefined) {
    localStorage.setItem("private_can_delete", String(profile.can_delete ?? ""));
  }
  if (profile.first_name !== undefined) {
    localStorage.setItem("private_first_name", profile.first_name ?? "");
  }
  if (profile.last_name !== undefined) {
    localStorage.setItem("private_last_name", profile.last_name ?? "");
  }
  if (profile.position !== undefined) {
    localStorage.setItem("private_position", profile.position ?? "");
  }
  if (profile.image !== undefined) {
    localStorage.setItem("private_image", profile.image ?? "");
  }
};

export default function PrivateRoute() {
  const location = useLocation();
  const hasLocalSession = isAuthenticated("private") && isTabSessionOwner("private");
  const [status, setStatus] = useState(hasLocalSession ? "checking" : "unauthorized");
  const lastVerifiedAtRef = useRef(0);

  useEffect(() => {
    return subscribeToTabSessionConflict("private", () => {
      // Kick this older tab back to /private/login without deleting Tab 2's new session
      setStatus("unauthorized");
    });
  }, []);

  useEffect(() => {
    if (!hasLocalSession) {
      setStatus("unauthorized");
      return;
    }

    let active = true;

    const verifySession = async ({ force = false } = {}) => {
      const now = Date.now();
      if (!force && now - lastVerifiedAtRef.current < 30000) {
        return;
      }

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (active) setStatus("authorized");
        return;
      }

      try {
        const profile = await getOfficialProfile();
        if (!active) return;
        lastVerifiedAtRef.current = Date.now();
        syncPrivateStorage(profile);
        setStatus("authorized");
      } catch (error) {
        if (!active) return;
        const httpStatus = error?.response?.status;
        if (httpStatus === 401 || httpStatus === 403) {
          clearAuthData("private");
          setStatus("unauthorized");
          return;
        }
        // Keep the user on the page when offline or server is unreachable so ErrorCard can render.
        setStatus("authorized");
      }
    };

    verifySession({ force: lastVerifiedAtRef.current === 0 });

    const handleResume = () => {
      if (document.visibilityState === "visible") {
        verifySession();
      }
    };
    const handleOnline = () => verifySession({ force: true });

    window.addEventListener("focus", handleResume);
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleResume);
    return () => {
      active = false;
      window.removeEventListener("focus", handleResume);
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleResume);
    };
  }, [hasLocalSession, location.pathname]);

  if (status === "unauthorized") {
    return <Navigate to="/private/login" replace />;
  }

  if (status === "checking") {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return <Outlet />;
}
