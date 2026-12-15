import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Slide,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Email as EmailIcon,
  Lock as LockIcon,
  LoginRounded as LoginRoundedIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { loginUser } from "../../api/public/authenticationAPI";
import { claimActiveTabSession, clearAuthData, setToken } from "../../utils/auth";
import AuthShell from "../../components/public/AuthShell";
import ErrorCard from "../../components/public/ErrorCard";

// Slide Transition for Snackbar
function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    bgcolor: "#f8fafc",
    transition: "all 0.2s ease",
    "&:hover fieldset": {
      borderColor: "var(--primary-color)",
    },
    "&.Mui-focused": {
      bgcolor: "#ffffff",
    },
  },
};

const Login = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine !== false : true,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Snackbar handlers
  const showSnackbar = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "success":
        return "success.main";
      case "error":
        return "error.main";
      default:
        return "success.main";
    }
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (isLoading) return;

    if (!email.trim() || !password) {
      showSnackbar("Please fill in all fields", "error");
      return;
    }

    setIsLoading(true);
    try {
      const data = await loginUser({ email: email.trim(), password });

      clearAuthData("public");
      setToken("public");
      claimActiveTabSession("public");

      localStorage.setItem("public_email", data.email);
      localStorage.setItem("public_type", data.type);
      localStorage.setItem("public_first_name", data.first_name);
      localStorage.setItem("public_last_name", data.last_name);
      localStorage.setItem("public_status", data.status);
      localStorage.setItem("public_contact", data.contact);
      localStorage.setItem("public_date_created", data.date_created || "");

      showSnackbar("Login successful!", "success");
      setTimeout(() => {
        navigate("/public/main", { replace: true });
      }, 1000);
    } catch (error) {
      const message = error.message?.includes("verified")
        ? error.message
        : `Login failed: ${error.message}`;

      showSnackbar(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOnline) {
    return (
      <AuthShell pageTitle="Login" showBackHome>
        <ErrorCard
          title="Connection Unavailable"
          onRetry={() => window.location.reload()}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      pageTitle="Login"
      heading="Welcome Back"
      subheading="Sign in to access your citizen account and barangay services."
      icon={<LoginRoundedIcon sx={{ fontSize: 28 }} />}
      maxWidth={450}
    >
      <Box component="form" onSubmit={handleLogin} noValidate>
        <Stack spacing={2.25}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ textAlign: "right", mt: -1 }}>
            <Box
              component={Link}
              to="/public/forgot-password"
              sx={{
                color: "var(--primary-color)",
                fontSize: "0.85rem",
                fontWeight: 600,
                textDecoration: "none",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Forgot Password?
            </Box>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : undefined}
            sx={{
              background: "var(--primary-color)",
              color: "#ffffff",
              fontWeight: 700,
              py: 1.45,
              borderRadius: "12px",
              fontSize: "0.975rem",
              textTransform: "none",
              boxShadow: "0 8px 20px rgba(30, 31, 135, 0.22)",
              transition: "all 0.2s ease",
              "&:hover": {
                filter: "brightness(0.9)",
                transform: "translateY(-1px)",
              },
              "&.Mui-disabled": {
                background: "var(--primary-color)",
                color: "#ffffff",
                opacity: 0.65,
              },
            }}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </Stack>
      </Box>

      <Divider sx={{ my: 3 }}>
        <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
          OR
        </Typography>
      </Divider>

      <Stack spacing={1.25} alignItems="center" textAlign="center">
        <Typography variant="body2" sx={{ color: "#475569" }}>
          Don&apos;t have an account?{" "}
          <Box
            component={Link}
            to="/public/register"
            sx={{
              color: "var(--primary-color)",
              fontWeight: 700,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Register here
          </Box>
        </Typography>

        <Typography variant="caption" sx={{ color: "#64748b" }}>
          Just browsing?{" "}
          <Box
            component={Link}
            to="/public/main"
            sx={{
              color: "var(--primary-color)",
              fontWeight: 600,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Continue as Guest
          </Box>
        </Typography>

        <Typography variant="caption" sx={{ color: "#94a3b8", pt: 0.5 }}>
          This is a secure citizen login portal. Keep your credentials private.
        </Typography>
      </Stack>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={closeSnackbar}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbarSeverity}
          sx={{
            width: "100%",
            backgroundColor: getSeverityColor(snackbarSeverity),
            color: "#fff",
            "& .MuiAlert-icon": {
              color: "#fff",
            },
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </AuthShell>
  );
};

export default Login;
