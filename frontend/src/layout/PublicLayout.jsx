import React, { useRef, useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Backdrop,
  Slide,
  Box,
  Button,
  TextField,
  InputAdornment,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
  Collapse,
  Autocomplete,
  Menu,
  MenuItem,
  Popover,
} from "@mui/material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import {
  clearAuthData,
  isAuthenticated,
  isTabSessionOwner,
  subscribeToTabSessionConflict,
} from "../utils/auth";
import { getPublicProfile, isAuthenticated as isPublicAuthenticated, logoutUser } from "../api/public/authenticationAPI";
// Icons
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SearchIcon from "@mui/icons-material/Search";
import Settings from "@mui/icons-material/Settings";
import Logout from "@mui/icons-material/Logout";
import ListItemIcon from "@mui/material/ListItemIcon";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import BarangayLogo from "../components/BarangayLogo";

// Animation transition
const Transition = React.forwardRef(function Transition(props, ref) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
      timeout={500}
      easing={{
        enter: "cubic-bezier(0.4, 0, 0.2, 1)",
        exit: "ease-out",
      }}
    />
  );
});

function PublicRoute({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { label: "Home", path: "/public/main" },
    { label: "Concerns", path: "/public/concerns" },
    { label: "Announcements", path: "/public/announcements" },
    { label: "About us", path: "/public/about" },
  ];

  const searchSuggestions = [
    { label: "About Us", path: "/public/main#about", page: "Home" },
    { label: "Mission & Vision", path: "/public/main#mission-vision", page: "Home" },
    {
      label: "Latest Announcements",
      path: "/public/main#announcements",
      page: "Home",
    },
    { label: "Location", path: "/public/main#location", page: "Home" },
    { label: "History", path: "/public/about#history", page: "About" },
    { label: "Officials", path: "/public/about#officials", page: "About" },
    {
      label: "Contact Information",
      path: "/public/concerns#contact-info",
      page: "Concerns",
    },
  ];

  const buttonRefs = useRef([]);
  const lastVerifiedAtRef = useRef(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [dateCreated, setDateCreated] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [openDialog, setOpenDialog] = React.useState(false);
  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => setOpenDialog(false);

  useEffect(() => {
    const syncFromStorage = () => {
      setFirstName(localStorage.getItem("public_first_name") || "");
      setLastName(localStorage.getItem("public_last_name") || "");
      setEmail(localStorage.getItem("public_email") || "");
      setContact(localStorage.getItem("public_contact") || "");
      setType(localStorage.getItem("public_type") || "");
      setStatus(localStorage.getItem("public_status") || "");
      setDateCreated(localStorage.getItem("public_date_created") || "");
      setLoggedIn(isPublicAuthenticated() && isTabSessionOwner("public"));
    };

    syncFromStorage();

    let active = true;

    const verifyPublicSession = async ({ force = false } = {}) => {
      if (!isPublicAuthenticated() || !isTabSessionOwner("public")) return;
      const now = Date.now();
      if (!force && now - lastVerifiedAtRef.current < 30000) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;

      try {
        const liveProfile = await getPublicProfile();
        if (!active || !liveProfile) return;
        lastVerifiedAtRef.current = Date.now();
        localStorage.setItem("public_logged_in", "true");
        if (liveProfile.first_name !== undefined) {
          localStorage.setItem("public_first_name", liveProfile.first_name || "");
        }
        if (liveProfile.last_name !== undefined) {
          localStorage.setItem("public_last_name", liveProfile.last_name || "");
        }
        if (liveProfile.email !== undefined) {
          localStorage.setItem("public_email", liveProfile.email || "");
        }
        if (liveProfile.contact !== undefined) {
          localStorage.setItem("public_contact", liveProfile.contact || "");
        }
        if (liveProfile.type !== undefined) {
          localStorage.setItem("public_type", liveProfile.type || "");
        }
        if (liveProfile.status !== undefined) {
          localStorage.setItem("public_status", liveProfile.status || "");
        }
        if (liveProfile.date_created !== undefined) {
          localStorage.setItem("public_date_created", liveProfile.date_created || "");
        }
        syncFromStorage();
      } catch (error) {
        if (!active) return;
        const httpStatus = error?.response?.status;
        if (httpStatus === 401 || httpStatus === 403) {
          clearAuthData("public");
          syncFromStorage();
          window.dispatchEvent(new Event("public-auth-changed"));
          if (location.pathname.replace(/\/+$/, "") === "/public/profile") {
            navigate("/public/login", { replace: true });
          }
        }
      }
    };

    verifyPublicSession({ force: lastVerifiedAtRef.current === 0 });

    const handleResume = () => {
      if (document.visibilityState === "visible") {
        verifyPublicSession();
      }
    };
    const handleOnline = () => verifyPublicSession({ force: true });

    window.addEventListener("public-auth-changed", syncFromStorage);
    window.addEventListener("focus", handleResume);
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleResume);
    return () => {
      active = false;
      window.removeEventListener("public-auth-changed", syncFromStorage);
      window.removeEventListener("focus", handleResume);
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleResume);
    };
  }, [location.pathname, navigate]);

  const handleLogout = async () => {
    await logoutUser();
    clearAuthData("public");
    navigate("/public/login", { replace: true });

    // Clear browser history for extra security
    window.history.pushState(null, null, window.location.href);
    window.onpopstate = function () {
      window.history.pushState(null, null, window.location.href);
    };
  };

  const open = Boolean(anchorEl);
  // Open account popover
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // Close account popover
  const handleClose = () => {
    setAnchorEl(null);
  };

  const activeIndex = menuItems.findIndex(
    (item) => item.path === location.pathname,
  );

  const handleNavigation = (path) => {
    navigate(path);
    setMobileOpen(false);
    setSearchOpen(false);
  };

  useEffect(() => {
    return subscribeToTabSessionConflict("public", () => {
      if (!loggedIn) return;
      // Update this tab's UI to logged-out state (do NOT call backend /logout
      // because Tab 2 may have just logged in)
      setLoggedIn(false);
      setFirstName("");
      setLastName("");
      window.dispatchEvent(new Event("public-auth-changed"));

      // Redirect to public login so the user clearly sees they were logged out
      navigate("/public/login", { replace: true });
    });
  }, [loggedIn, navigate]);

  // Add this inside your Headers component
  useEffect(() => {
    const handleResize = () => {
      // Check if window width is greater than 1200px (lg breakpoint)
      if (window.innerWidth >= 1200) {
        setSearchOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    // Clean up listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  useEffect(() => {
    const button = buttonRefs.current[activeIndex];
    if (button) {
      setIndicatorStyle({
        left: button.offsetLeft,
        width: button.offsetWidth,
      });
    }
  }, [activeIndex]);

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: "var(--primary-color)",
          padding: { xs: "4px 6px", sm: "4px 10px", lg: "8px 20px" },
        }}
        elevation={0}
      >
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
            px: { xs: 0.5, sm: 2 },
          }}
        >
          {/* LEFT SIDE - Logo & Brand */}
          <Box
            component="button"
            type="button"
            aria-label="Go to Barangay 415, Zone 42 home page"
            onClick={() => {
              handleNavigation("/public/main");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 1.5, lg: 2 },
              minWidth: 0,
              background: "transparent",
              border: 0,
              padding: 0,
              cursor: "pointer",
              textAlign: "left",
              color: "inherit",
              "&:focus-visible": {
                outline: "2px solid rgba(255,255,255,0.85)",
                outlineOffset: 4,
                borderRadius: 1,
              },
            }}
          >
            <Box
              sx={{
                backgroundColor: "white",
                borderRadius: "50%",
                height: { xs: 40, sm: 46, lg: 50 },
                width: { xs: 40, sm: 46, lg: 50 },
                flexShrink: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <BarangayLogo
                alt="Barangay 415, Zone 42 logo"
                sx={{
                  width: { xs: 40, sm: 46, lg: 50 },
                  height: { xs: 40, sm: 46, lg: 50 },
                  position: "relative",
                  bottom: 2,
                }}
              />
            </Box>

            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: "bold",
                color: "#fff",
                display: "block",
                fontSize: { xs: "0.92rem", sm: "1.1rem", md: "1.2rem", lg: "1.25rem" },
                lineHeight: 1.2,
              }}
            >
              Barangay 415, Zone 42
            </Typography>
          </Box>

          {/* RIGHT SIDE - Desktop Menu (Triggered at LG for Large Tablets) */}
          <Box
            sx={{
              display: { xs: "none", lg: "flex" },
              position: "relative",
              alignItems: "center",
              backgroundColor: "#eaeaea",
              borderRadius: "8px",
              padding: "4px",
              gap: 1,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                height: "36.5px", // Adjusted for button height
                backgroundColor: "var(--primary-color)",
                borderRadius: "6px",
                left: indicatorStyle.left,
                width: indicatorStyle.width,
                visibility: activeIndex === -1 ? "hidden" : "visible",
                transition: "all 0.3s ease",
                zIndex: 0,
              }}
            />

            {menuItems.map((item, index) => (
              <Button
                key={item.path}
                ref={(el) => (buttonRefs.current[index] = el)}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  position: "relative",
                  zIndex: 1,
                  color: activeIndex === index ? "#fff" : "#333",
                  textTransform: "none",
                  padding: "6px 16px",
                }}
              >
                {item.label}
              </Button>
            ))}

            {/* DESKTOP SEARCH */}
            <Autocomplete
              size="small"
              options={searchSuggestions}
              getOptionLabel={(option) => option.label}
              sx={{ width: 200, ml: 1 }}
              onChange={(e, val) => val && handleNavigation(val.path)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search..."
                  sx={{ backgroundColor: "#fff", borderRadius: "6px" }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment sx={{ position: "relative", left: 25 }}>
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />

            <Box>
              <IconButton
                sx={{ color: "var(--primary-color)", ml: 1 }}
                onClick={(e) => {
                  if (loggedIn) {
                    handleClick(e);
                  } else {
                    navigate("/public/login");
                  }
                }}
              >
                <AccountCircleIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                slotProps={{
                  paper: {
                    elevation: 0,
                    sx: {
                      overflow: "visible",
                      filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                      mt: 1.5,
                      "& .MuiAvatar-root": {
                        width: 32,
                        height: 32,
                        ml: -0.5,
                        mr: 1,
                      },
                      "&::before": {
                        content: '""',
                        display: "block",
                        position: "absolute",
                        top: 0,
                        right: 14,
                        width: 10,
                        height: 10,
                        bgcolor: "background.paper",
                        transform: "translateY(-50%) rotate(45deg)",
                        zIndex: 0,
                      },
                    },
                  },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <MenuItem onClick={() => navigate("/public/profile")}>
                  <ListItemIcon>
                    <AccountCircleIcon fontSize="small" />
                  </ListItemIcon>
                  {firstName} {lastName}
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleOpenDialog}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  Logout
                </MenuItem>
              </Menu>
            </Box>
            <Dialog
              open={openDialog}
              onClose={handleCloseDialog}
              TransitionComponent={Transition}
              keepMounted
              slots={{ backdrop: Backdrop }}
              slotProps={{
                backdrop: {
                  timeout: 500,
                },
              }}
            >
              <DialogTitle sx={{ fontWeight: 'bold' }}>Log out</DialogTitle>
              <DialogContent>
                <DialogContentText>
                  Are you sure you want to log out?
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseDialog} color="secondary">
                  Cancel
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="contained"
                  color="primary"
                  sx={{ borderRadius: 2 }}
                >
                  Logout
                </Button>
              </DialogActions>
            </Dialog>
          </Box>

          {/* MOBILE/TABLET BUTTONS (Visible below LG breakpoint) */}
          <Box sx={{ display: { xs: "flex", lg: "none" }, gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}>
            <IconButton
              onClick={() => setSearchOpen(!searchOpen)}
              sx={{ color: "#fff" }}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </IconButton>
            <IconButton
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{ color: "#fff" }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>

        {/* SEARCH DROP-DOWN (For Mobile and Tablet) */}
        <Collapse in={searchOpen}>
          <Box
            sx={{
              p: 2,
              backgroundColor: "var(--primary-color)",
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <Autocomplete
              fullWidth
              size="small"
              options={searchSuggestions}
              getOptionLabel={(option) => option.label}
              onChange={(e, val) => val && handleNavigation(val.path)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  autoFocus
                  placeholder="Search in site..."
                  sx={{ backgroundColor: "#fff", borderRadius: "6px" }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment position="end">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </Box>
        </Collapse>
      </AppBar>

      {/* MOBILE DRAWER (Menu only) */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      >
        <Box
          sx={{
            width: 270,
            backgroundColor: "var(--primary-color)",
            height: "100%",
            color: "#fff",
          }}
        >
          <List sx={{ p: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
              <IconButton
                onClick={() => setMobileOpen(false)}
                sx={{ color: "#fff" }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
            {menuItems.map((item, index) => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    backgroundColor:
                      activeIndex === index ? "var(--primary-color)" : "transparent",
                    borderRadius: 2,
                    mb: 1,
                  }}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          {/* Bottom Section: Account Actions */}
          <Box sx={{ p: 2, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            {loggedIn ? (
              <List disablePadding>
                <Typography
                  variant="caption"
                  sx={{ opacity: 0.7, ml: 2, mb: 1, display: "block" }}
                >
                  Logged in as: {firstName} {lastName}
                </Typography>

                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => {
                      navigate("/public/profile");
                    }}
                    sx={{ borderRadius: 2, color: "white" }}
                  >
                    <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
                      <AccountCircleIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Profile" />
                  </ListItemButton>
                  <ListItemButton
                    onClick={() => {
                      handleOpenDialog();
                      setMobileOpen(false);
                    }}
                    sx={{ borderRadius: 2, color: "white" }} // Slight red tint for logout
                  >
                    <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
                      <Logout fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Logout" />
                  </ListItemButton>
                </ListItem>
              </List>
            ) : (
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                onClick={() => handleNavigation("/public/login")}
                startIcon={<AccountCircleIcon />}
                sx={{ borderRadius: 2 }}
              >
                Login
              </Button>
            )}
          </Box>
        </Box>
      </Drawer>


      <Box><Outlet /></Box>
    </>
  );
}

export default PublicRoute;
