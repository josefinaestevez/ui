"use client";

import { useState } from "react";
import { SegmentedControl, TextAreaField } from "@josefinaestevez/ui";

const types = [
  { value: "bug", label: "Bug" },
  { value: "idea", label: "Idea" },
] as const;

export function FormControls() {
  const [type, setType] = useState<(typeof types)[number]["value"]>("bug");
  return (
    <>
      <SegmentedControl label="Feedback type" options={types} value={type} onChange={setType} appearance="chips" />
      <TextAreaField label="Message" name="message" maxLength={500} showCount />
    </>
  );
}
