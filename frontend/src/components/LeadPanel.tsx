import { List, ListItem, Checkbox, ListItemText } from "@mui/material";

import { useECGStore } from "@/store/ecgStore";

export default function LeadPanel() {
  const { leads, visibleLeads, toggleLead } = useECGStore();

  return (
    <List>
      {leads.map((lead) => (
        <ListItem key={lead} disablePadding>
          <Checkbox
            checked={visibleLeads.includes(lead)}
            onChange={() => toggleLead(lead)}
          />
          <ListItemText primary={lead} />
        </ListItem>
      ))}
    </List>
  );
}
