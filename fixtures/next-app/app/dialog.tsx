"use client";

import { useState } from "react";
import { Button, Dialog } from "@josefinaestevez/ui";

export function SignInDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Welcome back"
        description="Sign in to access your journal"
      >
        <p className="text-sm text-arcana-mist">Dialog content.</p>
      </Dialog>
    </>
  );
}
