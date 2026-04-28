import React, { useMemo } from "react";
import { Box } from "@mui/material";
import PlotlyComponent from "react-plotly.js";

const Plot = (PlotlyComponent as any).default || PlotlyComponent;

type Props = {
  name: string;
  signal: number[];
};

function LeadChart({ name, signal }: Props) {
  const xValues = useMemo(() => {
    const len = signal.length;
    const arr = new Array(len);
    for (let i = 0; i < len; i++) arr[i] = i;
    return arr;
  }, [signal]);

  const plotData = useMemo(
    () => [
      {
        x: xValues,
        y: signal,
        type: "scatter" as const,
        mode: "lines" as const,
        line: {
          color: "#00e5ff",
          width: 1,
        },
      },
    ],
    [xValues, signal],
  );

  const layout = useMemo(
    () => ({
      title: {
        text: name,
        font: { size: 12 },
      },

      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",

      margin: { t: 25, l: 40, r: 10, b: 20 },

      xaxis: {
        showgrid: false,
        zeroline: false,
        showticklabels: false,
      },
      yaxis: {
        showgrid: false,
        zeroline: false,
        showticklabels: false,
      },

      uirevision: "static",
    }),
    [name],
  );

  const config = useMemo(
    () => ({
      displayModeBar: false,
      responsive: true,
    }),
    [],
  );

  return (
    <Box
      sx={{
        borderRadius: 2,
        overflow: "hidden",
        backgroundColor: "#0b1220",
        backgroundImage: `
          linear-gradient(rgba(0, 255, 180, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 180, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: "10px 10px",
        height: "160px",
      }}
    >
      <Plot
        data={plotData}
        layout={layout}
        config={config}
        style={{
          width: "100%",
          height: "160px",
        }}
        useResizeHandler={false}
      />
    </Box>
  );
}

export default React.memo(LeadChart);
