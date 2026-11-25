// Role-aware action buttons for applications and tenancies.
// The API enforces every rule again; these only decide which buttons to show.
import {
  checkoutAction,
  decideApplicationAction,
  endTenancyAction,
  giveNoticeAction,
  withdrawApplicationAction,
} from "@/actions/application";
import { ActionDialog } from "@/components/action-dialog";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { RhfText, RhfTextArea } from "@/components/form/rhf-fields";
import { money } from "@/lib/format";
import type { Application, Role, Tenancy } from "@/lib/types";

export function ApplicationActions({
  application,
  role,
}: {
  application: Application;
  role: Role;
}) {
  const { id, status } = application;
  const buttons: React.ReactNode[] = [];

  if (role === "TENANT" && status === "APPROVED") {
    const total =
      Number(application.quotedRent ?? 0) +
      Number(application.quotedDeposit ?? 0);
    buttons.push(
      <ActionForm key="pay" action={checkoutAction.bind(null, id)}>
        <SubmitButton size="sm">Pay {money(total)}</SubmitButton>
      </ActionForm>,
    );
  }

  if (role === "TENANT" && (status === "PENDING" || status === "APPROVED")) {
    buttons.push(
      <ActionDialog
        key="withdraw"
        action={withdrawApplicationAction.bind(null, id)}
        triggerLabel="Withdraw"
        title="Withdraw this application?"
        description="If the application was already approved, its reserved seat is released for someone else."
        submitLabel="Withdraw"
        submitVariant="destructive"
      />,
    );
  }

  if (role === "OWNER" && status === "PENDING") {
    buttons.push(
      <ActionDialog
        key="approve"
        action={decideApplicationAction.bind(null, id)}
        triggerLabel="Approve"
        triggerVariant="default"
        title="Approve this application?"
        description="Reserves a seat for the tenant for 48 hours and locks the current rent and deposit until they pay."
        submitLabel="Approve"
      >
        <input type="hidden" name="decision" value="APPROVE" />
      </ActionDialog>,
      <ActionDialog
        key="reject"
        action={decideApplicationAction.bind(null, id)}
        triggerLabel="Reject"
        title="Reject this application"
        description="The tenant sees this reason."
        submitLabel="Reject"
        submitVariant="destructive"
        schema={{ key: "reason" }}
        defaultValues={{ reason: "" }}
      >
        <input type="hidden" name="decision" value="REJECT" />
        <RhfTextArea
          label="Reason"
          name="reason"
          rows={3}
          maxLength={300}
          hint="10–300 characters."
        />
      </ActionDialog>,
    );
  }

  if (buttons.length === 0)
    return <span className="text-xs text-muted-foreground">No actions</span>;
  return <div className="flex flex-wrap gap-2">{buttons}</div>;
}

export function TenancyActions({
  tenancy,
  role,
  today,
}: {
  tenancy: Tenancy;
  role: Role;
  today: string;
}) {
  const { id, status } = tenancy;
  const buttons: React.ReactNode[] = [];

  if (role === "TENANT" && status === "ACTIVE") {
    buttons.push(
      <ActionDialog
        key="notice"
        action={giveNoticeAction.bind(null, id)}
        triggerLabel="Give notice"
        title="Give notice to move out"
        description="Choose your last day. It must be at least 30 days from today."
        submitLabel="Give notice"
        schema={{ key: "notice", params: { today } }}
        defaultValues={{ endDate: "" }}
      >
        <RhfText label="Move-out date" name="endDate" type="date" min={today} />
      </ActionDialog>,
    );
  }

  if (
    (role === "OWNER" || role === "ADMIN") &&
    (status === "ACTIVE" || status === "NOTICE_GIVEN")
  ) {
    buttons.push(
      <ActionDialog
        key="end"
        action={endTenancyAction.bind(null, id)}
        triggerLabel="End tenancy"
        triggerVariant="destructive"
        title="End this tenancy"
        description="This ends the tenancy and frees the seat for the next tenant. Both fields are optional."
        submitLabel="End tenancy"
        submitVariant="destructive"
        schema={{ key: "endTenancy" }}
        defaultValues={{ endDate: "", reason: "" }}
      >
        <RhfText label="End date (optional)" name="endDate" type="date" />
        <RhfTextArea
          label="Reason (optional)"
          name="reason"
          rows={3}
          maxLength={300}
          hint="5–300 characters if you add one."
        />
      </ActionDialog>,
    );
  }

  if (buttons.length === 0)
    return <span className="text-xs text-muted-foreground">No actions</span>;
  return <div className="flex flex-wrap gap-2">{buttons}</div>;
}
