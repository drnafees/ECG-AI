import { Box } from "@mui/material";
import Dashboard from "@/pages/Dashboard";

export default function App() {
  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        p: 2,
        overflow: "hidden",
      }}
    >
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <Dashboard />
      </Box>
    </Box>
  );
}
