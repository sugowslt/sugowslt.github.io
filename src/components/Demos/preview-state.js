import { useEffect, useState } from "react";

// The popup has fewer states than the full replay. Share names, not array offsets.
const previews = {
  roundpost: ["slow", "fast"],
  settlespan: ["cancelled", "redelivered"],
  oddmark: ["rejected", "corrected", "repeated"],
};

export function previewUrl({ route, anchor }, step) {
  return step ? route + "?preview=" + previews[anchor][step] : route;
}

export function usePreviewStep(project, start = 0) {
  const [step, setStep] = useState(start);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("preview");
    const index = previews[project.anchor].indexOf(value);
    if (index > 0) setStep(start + index);
  }, [project, start]);
  return [step, setStep];
}
