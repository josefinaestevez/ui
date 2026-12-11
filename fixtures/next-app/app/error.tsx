"use client";

import Link from "next/link";
import { ErrorState } from "@josefinaestevez/ui";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main>
      <ErrorState
        title="Something went wrong"
        message="This page didn't load."
        retryLabel="Try again"
        onRetry={reset}
        homeLabel="Back home"
        linkComponent={Link}
      />
    </main>
  );
}
