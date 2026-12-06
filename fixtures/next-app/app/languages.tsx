"use client";

import { useState } from "react";
import { LanguageSwitcher } from "@josefinaestevez/ui";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

export function Languages() {
  const [language, setLanguage] =
    useState<(typeof languages)[number]["code"]>("en");
  return (
    <LanguageSwitcher
      languages={languages}
      value={language}
      onChange={setLanguage}
    />
  );
}
