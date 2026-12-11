import Box from "@mui/material/Box";
import DefaultLogo from "../assets/BarangayIcon.png";

// Keep the image box independent of the logo's natural dimensions.
export default function BarangayLogo({ sx = {}, style, alt = "Barangay Logo" }) {
  return (
    <Box
      component="img"
      src={DefaultLogo}
      alt={alt}
      style={style}
      sx={{
        width: 50,
        height: 50,
        maxWidth: "100%",
        ...sx,
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}
