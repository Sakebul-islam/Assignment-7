"use client";

import { CheckIcon, Loader2Icon } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { verifyPropertyAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import type { ActionState, PropertyStatus } from "@/lib/types";

const initialState: ActionState = { ok: false, message: "" };

export function ApprovePropertyButton({
  propertyId,
  status,
}: {
  propertyId: string;
  status: PropertyStatus;
}) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);
  const [pending, startTransition] = useTransition();

  const approve = () => {
    startTransition(async () => {
      setOptimisticStatus("APPROVED");
      const formData = new FormData();
      formData.set("decision", "APPROVE");
      const result = await verifyPropertyAction(
        propertyId,
        initialState,
        formData,
      );
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  if (optimisticStatus === "APPROVED") {
    return (
      <Button size="sm" variant="outline" disabled>
        <CheckIcon /> Approved
      </Button>
    );
  }

  return (
    <Button size="sm" onClick={approve} disabled={pending}>
      {pending ? <Loader2Icon className="animate-spin" /> : null}
      Approve
    </Button>
  );
}
