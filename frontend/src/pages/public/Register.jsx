import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Slide,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import {
  Call as CallIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  PersonAddAlt1Rounded as PersonAddIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { sendRegisterOtp } from "../../api/public/authenticationAPI";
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

const REGISTER_STEPS = ["Account Details", "Verify Email", "Approval"];

const Register = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine !== false : true,
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    if (isLoading) return;

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !contact.trim() ||
      !password ||
      !confirmPassword
    ) {
      showSnackbar("Please fill in all fields.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showSnackbar("Passwords do not match.", "error");
      return;
    }

    if (password.length < 6) {
      showSnackbar("Password must be at least 6 characters.", "error");
      return;
    }

    if (!consentAccepted) {
      showSnackbar(
        "Please agree to the Terms of Service and Data Privacy Policy (RA 10173) to create an account.",
        "error",
      );
      return;
    }

    setIsLoading(true);
    try {
      const formPayload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        contact: contact.trim(),
        password,
        consent_accepted: true,
        consent_version: "1.0",
      };
      await sendRegisterOtp(formPayload);

      // Clear form
      setFirstName("");
      setLastName("");
      setEmail("");
      setContact("");
      setPassword("");
      setConfirmPassword("");
      setConsentAccepted(false);

      navigate("/public/register-verify", {
        state: { email: formPayload.email, formData: formPayload },
      });
    } catch (error) {
      console.error("Register error:", error);
      const errorMessage =
        error.response?.data?.message || error.message || "Registration failed";
      showSnackbar(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOnline) {
    return (
      <AuthShell pageTitle="Register" showBackHome>
        <ErrorCard
          title="Connection Unavailable"
          onRetry={() => window.location.reload()}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      pageTitle="Register"
      heading="Create Account"
      subheading="Fill in your details below. We'll send a 6-digit code to verify your email."
      icon={<PersonAddIcon sx={{ fontSize: 28 }} />}
      steps={REGISTER_STEPS}
      activeStep={0}
      maxWidth={600}
    >
      <Box component="form" onSubmit={handleRegister} noValidate>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
            mb: 2,
          }}
        >
          <TextField
            fullWidth
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            disabled={isLoading}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            disabled={isLoading}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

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
            label="Contact Number"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            disabled={isLoading}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CallIcon sx={{ color: "var(--primary-color)", fontSize: 20 }} />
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

          <TextField
            fullWidth
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
        </Box>

        {/* Data Privacy Consent (RA 10173) */}
        <Box
          sx={{
            p: 1.5,
            mb: 2.5,
            borderRadius: "12px",
            bgcolor: "#f8fafc",
            border: "1px solid #e2e8f0",
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                disabled={isLoading}
                size="small"
                sx={{
                  pt: 0.25,
                  color: "var(--primary-color)",
                  "&.Mui-checked": { color: "var(--primary-color)" },
                }}
              />
            }
            label={
              <Typography
                variant="body2"
                sx={{ color: "#475569", fontSize: "0.82rem", lineHeight: 1.5 }}
              >
                I have read and agree to the{" "}
                <MuiLink
                  component={Link}
                  to="/public/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{ fontWeight: 700, color: "var(--primary-color)" }}
                >
                  Terms of Service
                </MuiLink>{" "}
                and{" "}
                <MuiLink
                  component={Link}
                  to="/public/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{ fontWeight: 700, color: "var(--primary-color)" }}
                >
                  Data Privacy Policy (RA 10173)
                </MuiLink>
                , and I consent to the collection and processing of my personal
                data.
              </Typography>
            }
            sx={{ alignItems: "flex-start", m: 0 }}
          />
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
          {isLoading ? "Sending Verification Code..." : "Continue & Verify Email"}
        </Button>
      </Box>

      <Divider sx={{ my: 3 }}>
        <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
          OR
        </Typography>
      </Divider>

      <Box sx={{ textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "#475569" }}>
          Already have an account?{" "}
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
            Sign in here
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
};

export default Register;
