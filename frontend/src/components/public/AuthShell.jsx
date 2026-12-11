import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import BarangayLogo from "../BarangayLogo";

const HIGHLIGHTS = [
  {
    icon: <CampaignOutlinedIcon sx={{ fontSize: 18, color: "rgba(255,255,255,0.92)" }} />,
    text: "Stay updated with official barangay announcements",
  },
  {
    icon: <SupportAgentOutlinedIcon sx={{ fontSize: 18, color: "rgba(255,255,255,0.92)" }} />,
    text: "Submit community concerns & track assistance",
  },
  {
    icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 18, color: "rgba(255,255,255,0.92)" }} />,
    text: "Protected under the Data Privacy Act (RA 10173)",
  },
];

export default function AuthShell({
  pageTitle,
  badgeText,
  heading,
  subheading,
  icon,
  steps,
  activeStep = 0,
  maxWidth = 460,
  showBackHome = true,
  children,
}) {
  const theme = useTheme();
  const brgyName = "Barangay 415, Zone 42";

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#f8fafc",
      }}
    >
      <Helmet titleTemplate={`%s - ${brgyName}`}>
        <title>{pageTitle}</title>
      </Helmet>

      {/* Left Brand Panel (Desktop) */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flex: "0 0 42%",
          maxWidth: 540,
          position: "relative",
          overflow: "hidden",
          flexDirection: "column",
          justifyContent: "space-between",
          p: { md: 5, lg: 6 },
          color: "#ffffff",
          background: `linear-gradient(155deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        }}
      >
        {/* Subtle decorative background circles */}
        <Box
          sx={{
            position: "absolute",
            top: -110,
            right: -110,
            width: 340,
            height: 340,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.07)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -140,
            left: -90,
            width: 380,
            height: 380,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.06)",
            pointerEvents: "none",
          }}
        />

        {/* Top link back to public home */}
        <Box sx={{ position: "relative", zIndex: 1 }}>
          {showBackHome && (
            <Box
              component={Link}
              to="/public/main"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                color: "rgba(255, 255, 255, 0.88)",
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: 500,
                px: 1.5,
                py: 0.75,
                borderRadius: 2,
                bgcolor: "rgba(255, 255, 255, 0.1)",
                transition: "background-color 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(255, 255, 255, 0.2)",
                },
              }}
            >
              <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
              Back to Public Portal
            </Box>
          )}
        </Box>

        {/* Center Logo & Barangay Identity */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            my: 4,
          }}
        >
          <Box
            sx={{
              width: 156,
              height: 156,
              borderRadius: "50%",
              bgcolor: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 2,
              mb: 3,
              boxShadow: "0 18px 40px rgba(0, 0, 0, 0.22)",
              border: "5px solid rgba(255, 255, 255, 0.25)",
            }}
          >
            <BarangayLogo
              alt={`${brgyName} Logo`}
              sx={{ width: 120, height: 120 }}
            />
          </Box>

          <Typography
            variant="overline"
            sx={{
              letterSpacing: 2,
              color: "rgba(255, 255, 255, 0.8)",
              fontWeight: 700,
            }}
          >
            CITIZEN PUBLIC PORTAL
          </Typography>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mt: 0.5,
              mb: 1.5,
              lineHeight: 1.2,
            }}
          >
            {brgyName}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "rgba(255, 255, 255, 0.85)",
              maxWidth: 340,
              lineHeight: 1.6,
            }}
          >
            Connecting residents and barangay officials with transparent updates,
            fast concern reporting, and community services.
          </Typography>
        </Box>

        {/* Bottom Feature Highlights */}
        <Stack
          spacing={1.25}
          sx={{
            position: "relative",
            zIndex: 1,
            p: 2.25,
            borderRadius: 3,
            bgcolor: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(6px)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          {HIGHLIGHTS.map(({ icon: highlightIcon, text }) => (
            <Stack
              key={text}
              direction="row"
              spacing={1.25}
              alignItems="center"
            >
              {highlightIcon}
              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.92)", fontSize: "0.8rem" }}>
                {text}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* Right Content / Form Panel */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, sm: 3, md: 5 },
          py: { xs: 3, sm: 4 },
          minHeight: "100vh",
        }}
      >
        {/* Mobile Brand Header */}
        <Box
          sx={{
            display: { xs: "flex", md: "none" },
            flexDirection: "column",
            alignItems: "center",
            mb: 2.5,
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              bgcolor: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 1,
              mb: 1,
              boxShadow: "0 8px 20px rgba(15, 23, 42, 0.1)",
              border: `2px solid ${alpha(theme.palette.primary.main, 0.15)}`,
            }}
          >
            <BarangayLogo alt={`${brgyName} Logo`} sx={{ width: 56, height: 56 }} />
          </Box>
          <Typography variant="subtitle1" fontWeight={700} color="text.primary">
            {brgyName}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth,
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            bgcolor: "#ffffff",
            border: "1px solid #e2e8f0",
            boxShadow: "0 18px 45px rgba(15, 23, 42, 0.08)",
          }}
        >
          {/* Optional Step Progress Pills */}
          {Array.isArray(steps) && steps.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 3 }}
            >
              {steps.map((label, idx) => {
                const isCurrent = idx === activeStep;
                const isDone = idx < activeStep;
                return (
                  <Chip
                    key={label}
                    size="small"
                    label={`${idx + 1}. ${label}`}
                    sx={{
                      fontWeight: isCurrent || isDone ? 700 : 500,
                      fontSize: "0.75rem",
                      bgcolor: isCurrent
                        ? "var(--primary-color)"
                        : isDone
                          ? alpha(theme.palette.success.main, 0.14)
                          : "#f1f5f9",
                      color: isCurrent
                        ? "#ffffff"
                        : isDone
                          ? theme.palette.success.dark
                          : "#64748b",
                    }}
                  />
                );
              })}
            </Stack>
          )}

          {/* Header Icon / Badge / Title */}
          {(icon || badgeText || heading || subheading) && (
            <Box sx={{ textAlign: "center", mb: 3 }}>
              {icon && (
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "16px",
                    mx: "auto",
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "var(--primary-color)",
                  }}
                >
                  {icon}
                </Box>
              )}

              {badgeText && (
                <Chip
                  label={badgeText}
                  size="small"
                  sx={{
                    mb: 1.25,
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: 0.4,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "var(--primary-color)",
                  }}
                />
              )}

              {heading && (
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    fontSize: { xs: "1.6rem", sm: "1.9rem" },
                    mb: subheading ? 0.75 : 0,
                  }}
                >
                  {heading}
                </Typography>
              )}

              {subheading && (
                <Typography
                  variant="body2"
                  sx={{ color: "#64748b", lineHeight: 1.6 }}
                >
                  {subheading}
                </Typography>
              )}
            </Box>
          )}

          {children}
        </Paper>

        {/* Mobile Back to Portal link */}
        {showBackHome && (
          <Box sx={{ display: { xs: "block", md: "none" }, mt: 2.5 }}>
            <Box
              component={Link}
              to="/public/main"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                color: "#64748b",
                textDecoration: "none",
                fontSize: "0.85rem",
                fontWeight: 600,
                "&:hover": { color: "var(--primary-color)" },
              }}
            >
              <ArrowBackRoundedIcon sx={{ fontSize: 16 }} />
              Back to Public Portal
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
