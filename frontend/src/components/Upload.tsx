import { useState } from "react";
import axios from "axios";
import { Box, Button, Typography } from "@mui/material";

type Props = {
  onUploadSuccess: (payload: any) => void;
};

export default function Upload({ onUploadSuccess }: Props) {
  const [files, setFiles] = useState<File[]>([]);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    setFiles(selected);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    const extensions = files.map((f) => f.name.split(".").pop());

    const hasHea = extensions.includes("hea");
    const hasMat = extensions.includes("mat");

    if ((hasHea && !hasMat) || (hasMat && !hasHea)) {
      alert("You must upload BOTH .hea and .mat files together");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    const res = await axios.post("http://localhost:8000/upload/", formData);

    onUploadSuccess(res.data);
  };

  return (
    <Box>
      <Typography variant="h6">Upload ECG</Typography>

      <input type="file" multiple onChange={handleSelect} />

      <Button variant="contained" onClick={handleUpload}>
        Upload
      </Button>
    </Box>
  );
}
