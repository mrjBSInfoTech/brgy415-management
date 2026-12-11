import { useNavigate } from "react-router-dom";
import { Box, Button, Stack, Typography, alpha, useTheme } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import AuthShell from "../../components/public/AuthShell";

const REGISTER_STEPS = ["Account Details", "Verify Email", "Approval"];

export default function SuccessPending() {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <AuthShell
      pageTitle="Registration Pending"
      steps={REGISTER_STEPS}
      activeStep={2}
      maxWidth={480}
    >
      <Stack spacing={2.5} alignItems="center" textAlign="center">
        <Box
          sx={{
            width: 84,
            height: 84,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: alpha(theme.palette.success.main, 0.14),
            color: "success.main",
          }}
        >
          <CheckCircleRoundedIcon sx={{ fontSize: 52 }} />
        </Box>

        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#0f172a",
              fontSize: { xs: "1.6rem", sm: "1.85rem" },
              mb: 1,
            }}
          >
            Registration Successful!
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", lineHeight: 1.65 }}>
            Your email has been verified and your citizen account request has been
            submitted to the barangay office.
          </Typography>
        </Box>

        <Box
          sx={{
            width: "100%",
            p: 2,
            borderRadius: "12px",
            bgcolor: "#f8fafc",
            border: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "flex-start",
            gap: 1.5,
            textAlign: "left",
          }}
        >
          <HourglassTopRoundedIcon
            sx={{ color: "var(--primary-color)", fontSize: 22, mt: 0.2, flexShrink: 0 }}
          />
          <Box>
            <Typography variant="subtitle2" fontWeight={700} color="#0f172a">
              Pending Barangay Approval
            </Typography>
            <Typography variant="caption" sx={{ color: "#64748b", lineHeight: 1.5, display: "block", mt: 0.25 }}>
              Barangay officials will review and verify your resident record. Once
              approved, you can sign in using your email and password.
            </Typography>
          </Box>
        </Box>

        <Stack spacing={1.25} sx={{ width: "100%", pt: 0.5 }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={() => navigate("/public/login", { replace: true })}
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
            }}
          >
            Go to Login
          </Button>

          <Button
            fullWidth
            variant="outlined"
            size="large"
            onClick={() => navigate("/public/main")}
            sx={{
              py: 1.25,
              borderRadius: "12px",
              fontWeight: 600,
              textTransform: "none",
              color: "var(--primary-color)",
              borderColor: "var(--primary-color)",
            }}
          >
            Back to Public Home
          </Button>
        </Stack>
      </Stack>
    </AuthShell>
  );
}
