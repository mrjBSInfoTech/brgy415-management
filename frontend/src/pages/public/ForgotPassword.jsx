import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  KeyRounded as KeyRoundedIcon,
  Lock as LockIcon,
  LockResetRounded as LockResetRoundedIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import {
  resetPasswordWithOtp,
  sendForgotPasswordOtp,
} from "../../api/public/authenticationAPI";
import AuthShell from "../../components/public/AuthShell";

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

const FORGOT_STEPS = ["Enter Email", "Verify & Reset"];

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = Enter Email, 2 = Enter OTP + New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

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

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      showSnackbar("Please enter your registered email address.", "error");
      return;
    }

    setLoading(true);
    try {
      await sendForgotPasswordOtp(email.trim());
      setStep(2);
      showSnackbar("Reset OTP sent to your email.", "success");
    } catch (err) {
      showSnackbar(err.message || "Failed to send OTP.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      showSnackbar("Please enter the 6-digit OTP code.", "error");
      return;
    }
    if (newPassword.length < 6) {
      showSnackbar("Password must be at least 6 characters.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showSnackbar("Passwords do not match.", "error");
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithOtp({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      showSnackbar("Password reset! Redirecting to login...", "success");
      setTimeout(() => navigate("/public/login", { replace: true }), 1500);
    } catch (err) {
      showSnackbar(err.message || "Reset failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      pageTitle="Forgot Password"
      heading={step === 1 ? "Forgot Password?" : "Reset Password"}
      subheading={
        step === 1 ? (
          "Enter your registered email address and we'll send you a 6-digit reset code."
        ) : (
          <>
            Enter the 6-digit code sent to{" "}
            <strong style={{ color: "#0f172a" }}>{email}</strong> and choose a
            new password.
          </>
        )
      }
      icon={<LockResetRoundedIcon sx={{ fontSize: 28 }} />}
      steps={FORGOT_STEPS}
      activeStep={step - 1}
      maxWidth={460}
    >
      {step === 1 ? (
        <Box component="form" onSubmit={handleSendOtp} noValidate>
          <Stack spacing={2.5}>
            <TextField
              label="Registered Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              sx={inputSx}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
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
              {loading ? "Sending Reset Code..." : "Send Reset Code"}
            </Button>
          </Stack>
        </Box>
      ) : (
        <Box component="form" onSubmit={handleResetPassword} noValidate>
          <Stack spacing={2.25}>
            <TextField
              label="6-Digit OTP Code"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              disabled={loading}
              inputProps={{
                maxLength: 6,
                inputMode: "numeric",
                style: { letterSpacing: "0.3em", fontWeight: 700 },
              }}
              sx={inputSx}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyRoundedIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={loading}
              sx={inputSx}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              sx={inputSx}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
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
              {loading ? "Resetting Password..." : "Reset Password"}
            </Button>

            <Button
              variant="text"
              size="small"
              onClick={() => setStep(1)}
              disabled={loading}
              sx={{ color: "#64748b", textTransform: "none", fontWeight: 600 }}
            >
              Use a different email or resend code
            </Button>
          </Stack>
        </Box>
      )}

      <Divider sx={{ my: 3 }} />

      <Box sx={{ textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "#475569" }}>
          Remember your password?{" "}
          <Box
            component={Link}
            to="/public/login"
            sx={{
              color: "var(--primary-color)",
              fontWeight: 700,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Back to Login
          </Box>
        </Typography>
      </Box>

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
}
