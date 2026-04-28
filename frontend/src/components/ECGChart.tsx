import React, { useMemo, useCallback } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Box } from "@mui/material";

import { useECGStore } from "@/store/ecgStore";
import type { ECGData } from "@/types/ecg";
import LeadChart from "./LeadChart";

type Props = {
  data: ECGData;
};

const SortableLead = React.memo(function SortableLead({
  lead,
  signal,
}: {
  lead: string;
  signal: number[];
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: lead });

  const style = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition,
      marginBottom: "12px",
      cursor: "grab",
      willChange: "transform",
    }),
    [transform, transition],
  );

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <LeadChart name={lead} signal={signal} />
    </div>
  );
});

export default function ECGChart({ data }: Props) {
  const leads = useECGStore((s) => s.leads);
  const visibleLeads = useECGStore((s) => s.visibleLeads);
  const reorderLeads = useECGStore((s) => s.reorderLeads);

  const activeLeads = useMemo(() => {
    return visibleLeads.length > 0 ? visibleLeads : leads;
  }, [visibleLeads, leads]);

  const signalsByLead = useMemo(() => {
    const map: Record<string, number[]> = {};

    for (const lead of activeLeads) {
      map[lead] = data?.[lead]?.signal ?? [];
    }

    return map;
  }, [data, activeLeads]);

  const sortableItems = useMemo(() => leads, [leads]);

  const handleDragEnd = useCallback(
    (event: any) => {
      const { active, over } = event;

      if (!over || active.id === over.id) return;

      const oldIndex = leads.indexOf(active.id);
      const newIndex = leads.indexOf(over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      const newOrder = [...leads];
      const [moved] = newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, moved);

      reorderLeads(newOrder);
    },
    [leads, reorderLeads],
  );

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        p: 2,
        boxSizing: "border-box",
      }}
    >
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={sortableItems}
          strategy={verticalListSortingStrategy}
        >
          {activeLeads.map((lead) => {
            const signal = signalsByLead[lead];

            if (!signal || signal.length === 0) return null;

            return <SortableLead key={lead} lead={lead} signal={signal} />;
          })}
        </SortableContext>
      </DndContext>
    </Box>
  );
}
