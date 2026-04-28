import React, { useCallback, useMemo, useState } from "react";
import axios from "axios";

import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stack,
  Paper,
  Tabs,
  Tab,
  Popover,
  Checkbox,
  FormControlLabel,
} from "@mui/material";

import {
  Upload as UploadIcon,
  Settings,
  Brain,
  CheckCircle2,
  ArrowRight,
  X,
} from "lucide-react";

import Upload from "@/components/Upload";
import ECGChart from "@/components/ECGChart";
import LeadPanel from "@/components/LeadPanel";
import { useECGStore } from "@/store/ecgStore";
import type { ECGData } from "@/types/ecg";

type UploadPayload = {
  type: "csv" | "physionet";
  path?: string;
  record_path?: string;
};

const MemoECGChart = React.memo(ECGChart);
const MemoLeadPanel = React.memo(LeadPanel);

export default function Dashboard() {
  const [uploadData, setUploadData] = useState<UploadPayload | null>(null);
  const [data, setData] = useState<ECGData | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadAnchor, setUploadAnchor] = useState<HTMLElement | null>(null);
  const [leadsPanelVisible, setLeadsPanelVisible] = useState(false);

  const { setLeads } = useECGStore();

  // ---------------- API ----------------
  const handleProcess = useCallback(async () => {
    if (!uploadData) return;

    setLoading(true);
    setError(null);

    try {
      const leadsRes = await axios.post(
        "http://localhost:8000/ecg/fetch-leads",
        uploadData,
      );

      setLeads(leadsRes.data.leads);

      const res = await axios.post("http://localhost:8000/ecg/", uploadData);

      setData(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to process ECG");
    } finally {
      setLoading(false);
    }
  }, [uploadData, setLeads]);

  const handleAnalyze = useCallback(async () => {
    if (!data) return;

    try {
      const signal = data["II"]?.signal;

      const res = await axios.post("http://localhost:8000/analyze/", {
        signal,
      });

      setAnalysis(res.data);
      setTab(1);
    } catch {
      setError("Analysis failed");
    }
  }, [data]);

  const handleTabChange = useCallback((_: any, v: number) => {
    setTab(v);
  }, []);

  const handleLeadPanelVisibility = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setLeadsPanelVisible(event.target.checked);
    },
    [],
  );

  const handleOpenUpload = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      setUploadAnchor(event.currentTarget);
    },
    [],
  );

  const handleCloseUpload = useCallback(() => {
    setUploadAnchor(null);
  }, []);

  const openUpload = Boolean(uploadAnchor);

  const ecgView = useMemo(() => {
    if (!data) return null;
    return (
      <Box sx={{ height: "100%" }}>
        <MemoECGChart data={data} />
      </Box>
    );
  }, [data]);

  const analysisView = useMemo(() => {
    if (!analysis) {
      return (
        <Typography color="text.secondary">
          Run analysis to see results
        </Typography>
      );
    }

    return (
      <>
        <Typography variant="h6">Diagnosis: {analysis.label}</Typography>
        <Typography sx={{ mt: 1 }}>
          Confidence: {(analysis.confidence * 100).toFixed(2)}%
        </Typography>
      </>
    );
  }, [analysis]);

  return (
    <Box
      sx={{ height: "100%", display: "flex", flexDirection: "column", gap: 2 }}
    >
      <Paper className="glass" sx={{ p: 2 }}>
        <Stack spacing={2} sx={{ alignItems: "center" }}>
          <Stack
            direction="row"
            sx={{ gap: 2, alignItems: "center", flexWrap: "wrap" }}
          >
            <Button
              onClick={handleOpenUpload}
              variant="outlined"
              startIcon={
                uploadAnchor ? <X size={18} /> : <UploadIcon size={18} />
              }
            >
              Upload
            </Button>

            <ArrowRight size={16} opacity={0.5} />

            <Button
              onClick={handleProcess}
              disabled={loading || !uploadData}
              variant="outlined"
              startIcon={
                loading ? (
                  <CircularProgress size={18} />
                ) : (
                  <Settings size={18} />
                )
              }
            >
              Process
            </Button>

            <ArrowRight size={16} opacity={0.5} />

            <Button
              onClick={handleAnalyze}
              disabled={!data}
              variant="outlined"
              startIcon={
                analysis ? <CheckCircle2 size={18} /> : <Brain size={18} />
              }
            >
              AI Analysis
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {loading && <CircularProgress />}

      {/* Main */}
      {data && !loading && (
        <Box
          sx={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: leadsPanelVisible ? "1fr 150px" : "1fr",
            gap: 2,
            minHeight: 0,
          }}
        >
          <Paper
            className="glass"
            sx={{
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
            }}
          >
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Tabs value={tab} onChange={handleTabChange}>
                <Tab label="ECG" />
                <Tab label="AI Analysis" />
              </Tabs>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={leadsPanelVisible}
                    onChange={handleLeadPanelVisibility}
                  />
                }
                label="Select Leads"
              />
            </Box>

            {/* Content */}
            <Box sx={{ flex: 1, minHeight: 0, p: 2 }}>
              <Box
                sx={{ display: tab === 0 ? "block" : "none", height: "100%" }}
              >
                <ECGChart data={data} />
              </Box>
              <Box
                sx={{ display: tab === 1 ? "block" : "none", height: "100%" }}
              >
                {analysisView}
              </Box>
            </Box>
          </Paper>

          {leadsPanelVisible && (
            <Paper className="glass" sx={{ p: 1 }}>
              <MemoLeadPanel />
            </Paper>
          )}
        </Box>
      )}

      {/* Upload Popover */}
      <Popover
        open={openUpload}
        anchorEl={uploadAnchor}
        onClose={handleCloseUpload}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        sx={{
          "& .MuiPaper-root": {
            bgcolor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(10px)",
          },
          mt: 1,
        }}
      >
        <Box sx={{ p: 2, minWidth: 300 }}>
          <Upload
            onUploadSuccess={(d) => {
              setUploadData(d);
              handleCloseUpload();
            }}
          />
        </Box>
      </Popover>
    </Box>
  );
}
