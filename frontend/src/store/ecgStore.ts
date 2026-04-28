import { create } from "zustand";

type ECGState = {
  leads: string[];
  visibleLeads: string[];

  setLeads: (leads: string[]) => void;
  toggleLead: (lead: string) => void;
  reorderLeads: (newOrder: string[]) => void;
};

export const useECGStore = create<ECGState>((set) => ({
  leads: [],
  visibleLeads: [],

  setLeads: (leads) =>
    set({
      leads,
      visibleLeads: leads,
    }),

  toggleLead: (lead) =>
    set((state) => ({
      visibleLeads: state.visibleLeads.includes(lead)
        ? state.visibleLeads.filter((l) => l !== lead)
        : [...state.visibleLeads, lead],
    })),

  reorderLeads: (newOrder) => set({ leads: newOrder }),
}));
