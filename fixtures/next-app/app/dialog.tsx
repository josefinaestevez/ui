"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Dialog } from "@josefinaestevez/ui";

export function SignInDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Welcome back" description="Sign in to access your journal">
        <p className="text-sm text-text-secondary">Dialog content.</p>
      </Dialog>
    </>
  );
}

export function DeleteConfirm() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete this reading?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
