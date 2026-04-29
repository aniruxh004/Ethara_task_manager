import { useEffect, useState } from "react";
import { Image } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "";

const ProofPreview = ({ url }) => {
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    let createdUrl = "";
    const token = localStorage.getItem("taskproof_token");
    fetch(`${API_URL}${url}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load proof");
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch(() => setObjectUrl(""));
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [url]);

  if (!objectUrl) return null;

  return (
    <a className="proof-preview" href={objectUrl} target="_blank" rel="noreferrer">
      <img src={objectUrl} alt="Task proof" />
      <span><Image size={16} /> Open proof</span>
    </a>
  );
};

export default ProofPreview;
