import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Slide,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MarkEmailReadRoundedIcon from "@mui/icons-material/MarkEmailReadRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { sendRegisterOtp, verifyRegisterOtp } from "../../api/public/authenticationAPI";
import AuthShell from "../../components/public/AuthShell";

// Slide Transition for Snackbar
function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

const REGISTER_STEPS = ["Account Details", "Verify Email", "Approval"];

export default function RegisterVerify() {
  const location = useLocation();
  const navigate = useNavigate();
  const pendingForm = location.state?.formData || null;
  const email = location.state?.email || pendingForm?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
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

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email) {
      navigate("/public/register");
      return;
    }
    if (otp.trim().length !== 6) {
      showSnackbar("Please enter the 6-digit OTP code.", "error");
      return;
    }

    setLoading(true);
    try {
      await verifyRegisterOtp({ email, otp: otp.trim() });
      navigate("/public/success", { replace: true });
    } catch (err) {
      showSnackbar(err.message || "Verification failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!pendingForm) return;
    setResending(true);
    try {
      await sendRegisterOtp(pendingForm);
      showSnackbar("A new OTP has been sent to your email.", "success");
    } catch (err) {
      showSnackbar(err.message || "Could not resend OTP.", "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      pageTitle="Verify Email"
      heading="Verify Your Email"
      subheading={
        <>
          Enter the 6-digit verification code sent to{" "}
          <strong style={{ color: "#0f172a" }}>{email || "your email"}</strong>.
        </>
      }
      icon={<MarkEmailReadRoundedIcon sx={{ fontSize: 28 }} />}
      steps={REGISTER_STEPS}
      activeStep={1}
      maxWidth={460}
    >
      <Box component="form" onSubmit={handleVerify} noValidate>
        <Stack spacing={2.5}>
          <TextField
            label="6-Digit Verification Code"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            disabled={loading}
            inputProps={{
              maxLength: 6,
              inputMode: "numeric",
              style: {
                textAlign: "center",
                letterSpacing: "0.45em",
                fontSize: "1.5rem",
                fontWeight: 700,
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                bgcolor: "#f8fafc",
                "&:hover fieldset": { borderColor: "var(--primary-color)" },
                "&.Mui-focused": { bgcolor: "#ffffff" },
              },
            }}
            fullWidth
            required
          />

          <Typography
            variant="caption"
            sx={{ color: "#64748b", textAlign: "center", mt: -1 }}
          >
            The code expires in 5 minutes. Check your Spam/Junk folder if you don&apos;t see it.
          </Typography>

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
            {loading ? "Verifying Code..." : "Verify & Complete Registration"}
          </Button>

          {pendingForm && (
            <Button
              variant="outlined"
              fullWidth
              onClick={handleResend}
              disabled={resending}
              startIcon={
                resending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <RefreshRoundedIcon />
                )
              }
              sx={{
                py: 1.15,
                borderRadius: "12px",
                fontWeight: 600,
                textTransform: "none",
                color: "var(--primary-color)",
                borderColor: "var(--primary-color)",
              }}
            >
              {resending ? "Sending New Code..." : "Resend Verification Code"}
            </Button>
          )}
        </Stack>
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box sx={{ textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "#475569" }}>
          Wrong email address?{" "}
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
            Back to Registration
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
