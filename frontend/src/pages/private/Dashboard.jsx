import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { fetchResidents } from "../../api/private/residentAPI";
import { fetchHouseholds } from "../../api/private/householdAPI";
import { fetchOfficials } from "../../api/private/officialAPI";
import { fetchConcerns } from "../../api/private/concernAPI";
import ErrorCard from "../../components/private/ErrorCard";

const POPULATION_COLORS = ["#2563eb", "#ec4899", "#8b5cf6"];
const URGENCY_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

const normalizeMessageTypeLabel = (value) => {
  const raw = (value || "Other").toString().trim();
  const normalized = raw.toLowerCase();

  if (normalized.includes("complaint")) return "Complaints";
  if (normalized.includes("concern")) return "Concerns";
  if (normalized.includes("feedback")) return "Feedback";
  if (normalized.includes("request")) return "Requests";

  return raw || "Other";
};

const detectTopicLabel = (text) => {
  const normalized = (text || "").toLowerCase();

  if (/\b(?:murder|kill|dead|stab|shoot|shooting|attack|assault|holdap|gun)\b/.test(normalized)) {
    return "Murder / Violence";
  }
  if (/\b(?:accident|accidents|nasagasaan|nabundol|disgrasya)\b/.test(normalized)) {
    return "Accidents";
  }
  if (/\b(?:fire|sunog|burn|burning|on fire)\b/.test(normalized)) {
    return "Fire / Emergencies";
  }
  if (/\b(?:thief|thieves|magnanakaw|nanakaw|stolen|robbery|holdap)\b/.test(normalized)) {
    return "Theft / Robbery";
  }
  if (/\b(?:dispute|disputes|away|fight|bardagulan|argument|brawl)\b/.test(normalized)) {
    return "Disputes";
  }
  if (/\b(?:debt|utang|bayad|payment|pay|loan|pautang)\b/.test(normalized)) {
    return "Debts / Payments";
  }
  if (/\b(?:basura|trash|garbage|dirty|drainage|canal|sanitation)\b/.test(normalized)) {
    return "Garbage / Sanitation";
  }
  if (/\b(?:streetlight|light|ilaw|poste)\b/.test(normalized)) {
    return "Streetlight / Lighting";
  }
  if (/\b(?:noise|ingay|videoke|karaoke|loud)\b/.test(normalized)) {
    return "Noise / Disturbance";
  }
  if (/\b(?:hospital|doctor|medical|sakit|health)\b/.test(normalized)) {
    return "Medical / Health";
  }
  if (/\b(?:dog|aso|cat|pusa|animal)\b/.test(normalized)) {
    return "Animals";
  }

  return "General";
};

export default function Dashboard() {
  const theme = useTheme();
  const navigate = useNavigate();

  const [residents, setResidents] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [userAccounts, setUserAccounts] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine !== false);

  const loadDashboardData = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setIsOnline(false);
      setConnectionError(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [residentsRes, householdsRes, officialsRes, concernsRes] =
        await Promise.all([
          fetchResidents(),
          fetchHouseholds(),
          fetchOfficials(),
          fetchConcerns(),
        ]);

      setResidents(Array.isArray(residentsRes) ? residentsRes : []);
      setHouseholds(Array.isArray(householdsRes) ? householdsRes : []);
      setUserAccounts(Array.isArray(officialsRes) ? officialsRes : []);
      setConcerns(Array.isArray(concernsRes) ? concernsRes : []);
      setConnectionError(false);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setResidents([]);
      setHouseholds([]);
      setUserAccounts([]);
      setConcerns([]);
      setConnectionError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      loadDashboardData();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setConnectionError(true);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [loadDashboardData]);

  const totalResidents = residents.length;
  const totalHouseholds = households.length;
  const totalUserAccounts = userAccounts.length;
  const totalConcerns = concerns.length;

  const maleCount = residents.filter((r) => r.gender === "Male").length;
  const femaleCount = residents.filter((r) => r.gender === "Female").length;
  const otherCount = residents.filter((r) => r.gender === "Other").length;

  const lowCount = concerns.filter(
    (c) =>
      c.message_urgency === "Low" &&
      (c.status || "").toLowerCase() === "solved",
  ).length;
  const mediumCount = concerns.filter(
    (c) =>
      c.message_urgency === "Medium" &&
      (c.status || "").toLowerCase() === "solved",
  ).length;
  const highCount = concerns.filter(
    (c) =>
      c.message_urgency === "High" &&
      (c.status || "").toLowerCase() === "solved",
  ).length;

  const solvedTotal = lowCount + mediumCount + highCount;
  const pendingTotal = Math.max(totalConcerns - solvedTotal, 0);
  const avgPerHousehold =
    totalHouseholds > 0 ? (totalResidents / totalHouseholds).toFixed(1) : "0.0";

  const populationData = [
    { name: "Male", value: maleCount, color: POPULATION_COLORS[0] },
    { name: "Female", value: femaleCount, color: POPULATION_COLORS[1] },
    { name: "Other", value: otherCount, color: POPULATION_COLORS[2] },
  ];

  const concernsData = [
    { name: "Low", value: lowCount, color: URGENCY_COLORS[0] },
    { name: "Medium", value: mediumCount, color: URGENCY_COLORS[1] },
    { name: "High", value: highCount, color: URGENCY_COLORS[2] },
  ];

  const groupedTopics = Object.entries(
    concerns.reduce((acc, concern) => {
      const typeLabel = normalizeMessageTypeLabel(concern.message_type);
      if (!acc[typeLabel]) {
        acc[typeLabel] = [];
      }
      acc[typeLabel].push(concern);
      return acc;
    }, {}),
  )
    .map(([typeLabel, items]) => {
      const topicCounts = items.reduce((acc, concern) => {
        const topic = detectTopicLabel(concern.message || "");
        acc[topic] = (acc[topic] || 0) + 1;
        return acc;
      }, {});

      const topics = Object.entries(topicCounts)
        .sort(([, countA], [, countB]) => countB - countA)
        .slice(0, 3)
        .map(([label, count]) => ({ label, count }));

      return { type: typeLabel, total: items.length, topics };
    })
    .sort((a, b) => b.total - a.total);

  const metricCards = [
    {
      title: "Residents",
      value: totalResidents,
      subtitle: `${maleCount} Male · ${femaleCount} Female`,
      accent: "#16a34a",
      icon: <GroupsRoundedIcon sx={{ fontSize: 26 }} />,
      path: "/private/records/resident",
    },
    {
      title: "Households",
      value: totalHouseholds,
      subtitle: `Avg. ${avgPerHousehold} residents / household`,
      accent: "#d97706",
      icon: <HomeRoundedIcon sx={{ fontSize: 26 }} />,
      path: "/private/records/household",
    },
    {
      title: "Official Accounts",
      value: totalUserAccounts,
      subtitle: "Registered barangay officials",
      accent: "#2563eb",
      icon: <BadgeRoundedIcon sx={{ fontSize: 26 }} />,
      path: "/private/officials",
    },
    {
      title: "Concerns",
      value: totalConcerns,
      subtitle: `${pendingTotal} Pending · ${solvedTotal} Solved`,
      accent: "#dc2626",
      icon: <ReportProblemRoundedIcon sx={{ fontSize: 26 }} />,
      path: "/private/concern",
    },
  ];

  const formatPercent = (value, total) => {
    if (!total) return "0%";
    return `${Math.round((value / total) * 100)}%`;
  };

  if (!isOnline || connectionError) {
    return (
      <Box sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
        <Helmet titleTemplate="%s - Barangay Management System">
          <title>Dashboard</title>
        </Helmet>
        <ErrorCard
          title="Dashboard Page Unavailable"
          onRetry={loadDashboardData}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5, md: 3 },
        maxWidth: 1600,
        mx: "auto",
      }}
    >
      <Helmet titleTemplate="%s - Barangay Management System">
        <title>Dashboard</title>
      </Helmet>

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            fontWeight: "bold",
            fontSize: { xs: 24, sm: 32 },
          }}
        >
          Dashboard
        </Typography>

        <Button
          variant="outlined"
          size="small"
          onClick={loadDashboardData}
          disabled={loading}
          sx={{
            width: { xs: "100%", sm: 150 },
            height: { xs: 35, sm: 45 },
            minWidth: { xs: 45, sm: 50 },
            fontSize: { xs: 12, sm: 14 },
            padding: 0,
          }}
        >
          {loading ? "Refreshing..." : "Refresh Metrics"}
        </Button>
      </Box>

      {loading ? (
        <Paper sx={{ p: 3, mt: 3, borderRadius: 2 }} variant="outlined">
          <LinearProgress
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
            }}
          />
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        </Paper>
      ) : (
        <>
          {/* KPI Metric Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: { xs: 2, md: 2.5 },
            }}
          >
            {metricCards.map((card) => (
              <Card
                key={card.title}
                variant="outlined"
                onClick={() => navigate(card.path)}
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 3,
                  bgcolor: "#ffffff",
                  borderColor: "divider",
                  cursor: "pointer",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 14px 28px rgba(15, 23, 42, 0.08)",
                    borderColor: alpha(card.accent, 0.45),
                  },
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    bgcolor: card.accent,
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2, sm: 2.5 }, "&:last-child": { pb: { xs: 2, sm: 2.5 } } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          fontWeight: 600,
                          mb: 0.75,
                        }}
                      >
                        {card.title}
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 800,
                          color: "text.primary",
                          fontSize: { xs: "1.75rem", sm: "2rem" },
                          lineHeight: 1.1,
                        }}
                      >
                        {card.value.toLocaleString()}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        bgcolor: alpha(card.accent, 0.12),
                        color: card.accent,
                      }}
                    >
                      {card.icon}
                    </Box>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mt: 2, pt: 1.5, borderTop: "1px solid", borderColor: "divider" }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontWeight: 500 }}
                      noWrap
                    >
                      {card.subtitle}
                    </Typography>
                    <ArrowForwardRoundedIcon
                      sx={{ fontSize: 16, color: "text.disabled", flexShrink: 0, ml: 1 }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Analytics Charts Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" },
              gap: { xs: 2, md: 2.5 },
              mt: { xs: 2, md: 2.5 },
            }}
          >
            {/* Population Breakdown */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, sm: 2.5, md: 3 },
                borderRadius: 3,
                bgcolor: "#ffffff",
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: "1.05rem", sm: "1.15rem" } }}>
                    Population Breakdown
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Resident distribution by gender
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={`${totalResidents} total`}
                  sx={{
                    fontWeight: 700,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                  }}
                />
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {totalResidents > 0 ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1.1fr 0.9fr" },
                    alignItems: "center",
                    gap: 2,
                    flex: 1,
                  }}
                >
                  <Box sx={{ width: "100%", height: { xs: 220, sm: 250 } }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={populationData}
                          cx="50%"
                          cy="50%"
                          innerRadius="54%"
                          outerRadius="82%"
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {populationData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val, name) => [
                            `${val} (${formatPercent(val, totalResidents)})`,
                            name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>

                  <Stack spacing={1.5}>
                    {populationData.map((item) => {
                      const pct = totalResidents ? (item.value / totalResidents) * 100 : 0;
                      return (
                        <Box
                          key={item.name}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box
                                sx={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  bgcolor: item.color,
                                  flexShrink: 0,
                                }}
                              />
                              <Typography variant="body2" fontWeight={600}>
                                {item.name}
                              </Typography>
                            </Stack>
                            <Typography variant="body2" fontWeight={700}>
                              {item.value}{" "}
                              <Box component="span" sx={{ color: "text.secondary", fontWeight: 500, fontSize: "0.75rem" }}>
                                ({formatPercent(item.value, totalResidents)})
                              </Box>
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            sx={{
                              height: 6,
                              borderRadius: 999,
                              bgcolor: alpha(item.color, 0.14),
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 999,
                                bgcolor: item.color,
                              },
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ) : (
                <Box
                  sx={{
                    py: 7,
                    textAlign: "center",
                    borderRadius: 2,
                    bgcolor: "#f8fafc",
                    border: "1px dashed",
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No resident data available yet.
                  </Typography>
                </Box>
              )}
            </Paper>

            {/* Resolved Concerns Breakdown */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, sm: 2.5, md: 3 },
                borderRadius: 3,
                bgcolor: "#ffffff",
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: "1.05rem", sm: "1.15rem" } }}>
                    Resolved Concerns
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Solved citizen reports grouped by urgency
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={`${solvedTotal} solved`}
                  sx={{
                    fontWeight: 700,
                    bgcolor: alpha("#10b981", 0.14),
                    color: "#047857",
                  }}
                />
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {solvedTotal > 0 ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1.1fr 0.9fr" },
                    alignItems: "center",
                    gap: 2,
                    flex: 1,
                  }}
                >
                  <Box sx={{ width: "100%", height: { xs: 220, sm: 250 } }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={concernsData}
                          cx="50%"
                          cy="50%"
                          innerRadius="54%"
                          outerRadius="82%"
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {concernsData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val, name) => [
                            `${val} (${formatPercent(val, solvedTotal)})`,
                            `${name} Urgency`,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>

                  <Stack spacing={1.5}>
                    {concernsData.map((item) => {
                      const pct = solvedTotal ? (item.value / solvedTotal) * 100 : 0;
                      return (
                        <Box
                          key={item.name}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box
                                sx={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  bgcolor: item.color,
                                  flexShrink: 0,
                                }}
                              />
                              <Typography variant="body2" fontWeight={600}>
                                {item.name} Urgency
                              </Typography>
                            </Stack>
                            <Typography variant="body2" fontWeight={700}>
                              {item.value}{" "}
                              <Box component="span" sx={{ color: "text.secondary", fontWeight: 500, fontSize: "0.75rem" }}>
                                ({formatPercent(item.value, solvedTotal)})
                              </Box>
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            sx={{
                              height: 6,
                              borderRadius: 999,
                              bgcolor: alpha(item.color, 0.14),
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 999,
                                bgcolor: item.color,
                              },
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ) : (
                <Box
                  sx={{
                    py: 7,
                    textAlign: "center",
                    borderRadius: 2,
                    bgcolor: "#f8fafc",
                    border: "1px dashed",
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No solved concerns recorded yet.
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>

          {/* Message Type Insights */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 2.5, md: 3 },
              mt: { xs: 2, md: 2.5 },
              borderRadius: 3,
              bgcolor: "#ffffff",
              borderColor: "divider",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                    flexShrink: 0,
                  }}
                >
                  <InsightsRoundedIcon fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: "1.05rem", sm: "1.15rem" } }}>
                    Message Type Insights
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Most frequent concern topics grouped by submitted message type
                  </Typography>
                </Box>
              </Stack>

              <Chip
                size="small"
                label={`${totalConcerns} total ${totalConcerns === 1 ? "message" : "messages"}`}
                sx={{
                  fontWeight: 700,
                  bgcolor: "primary.main",
                  color: "#ffffff",
                }}
              />
            </Stack>

            <Divider sx={{ mb: 2.5 }} />

            {groupedTopics.length > 0 ? (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                    xl: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                {groupedTopics.map((group, index) => (
                  <Box
                    key={group.type}
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      bgcolor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "text.primary" }}>
                        {index + 1}. {group.type}
                      </Typography>
                      <Chip
                        size="small"
                        label={`${group.total}`}
                        sx={{
                          height: 22,
                          fontWeight: 700,
                          bgcolor: alpha(theme.palette.primary.main, 0.12),
                          color: "primary.main",
                        }}
                      />
                    </Stack>

                    {group.topics.length > 0 ? (
                      <Stack spacing={1.25}>
                        {group.topics.map((topic) => {
                          const share = group.total ? (topic.count / group.total) * 100 : 0;
                          return (
                            <Box key={topic.label}>
                              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                                  {topic.label}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                  {topic.count} {topic.count === 1 ? "msg" : "msgs"} ({Math.round(share)}%)
                                </Typography>
                              </Stack>
                              <LinearProgress
                                variant="determinate"
                                value={share}
                                sx={{
                                  height: 6,
                                  borderRadius: 999,
                                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                                  "& .MuiLinearProgress-bar": {
                                    borderRadius: 999,
                                    bgcolor: "primary.main",
                                  },
                                }}
                              />
                            </Box>
                          );
                        })}
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No topics detected yet.
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  p: 4,
                  borderRadius: 2,
                  bgcolor: "#f8fafc",
                  border: "1px dashed",
                  borderColor: "divider",
                  textAlign: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  No concern data has been submitted yet.
                </Typography>
              </Box>
            )}
          </Paper>
        </>
      )}
    </Box>
  );
}
