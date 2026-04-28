export type LeadSignal = {
  signal: number[];
  rpeaks: number[];
};

export type ECGData = Record<string, LeadSignal>;
