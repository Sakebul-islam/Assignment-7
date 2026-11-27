"use client";

import { BuildingIcon, SearchIcon } from "lucide-react";
import Script from "next/script";
import { useRef, useTransition } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  googleLoginAction,
  loginAction,
  registerAction,
  resendEmailOtpAction,
  verifyEmailOtpAction,
} from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import {
  RhfPassword,
  RhfRadioCards,
  RhfSelect,
  RhfText,
} from "@/components/form/rhf-fields";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import { OrDivider } from "@/components/or-divider";
import { GENDERS } from "@/lib/constants";
import type { RegisterValues } from "@/lib/schemas";

const submitClass = "h-11 w-full rounded-md text-[0.95rem]";

export function LoginForm({ next }: { next?: string }) {
  return (
    <RhfForm
      schema={{ key: "login" }}
      defaultValues={{ email: "", password: "", next: next ?? "" }}
      action={loginAction}
      className="grid gap-5"
    >
      <input type="hidden" name="next" value={next ?? ""} />
      <RhfText
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <RhfPassword
        label="Password"
        name="password"
        autoComplete="current-password"
      />
      <RhfSubmitButton className={submitClass}>Log in</RhfSubmitButton>
    </RhfForm>
  );
}

const ROLE_OPTIONS = [
  {
    value: "TENANT",
    title: "I'm looking for a room",
    text: "Search and apply for seats",
    icon: <SearchIcon className="size-4.5 text-brand" />,
  },
  {
    value: "OWNER",
    title: "I'm listing a property",
    text: "Add rooms and approve tenants",
    icon: <BuildingIcon className="size-4.5 text-brand" />,
  },
];

export function RegisterForm({
  defaultRole = "TENANT",
  googleClientId,
}: {
  defaultRole?: "TENANT" | "OWNER";
  googleClientId?: string;
}) {
  return (
    <RhfForm
      schema={{ key: "register" }}
      defaultValues={{
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: defaultRole,
        phone: "",
        gender: "",
      }}
      action={registerAction}
      className="grid gap-5"
    >
      <RhfRadioCards
        label="I'm joining to…"
        name="role"
        options={ROLE_OPTIONS}
      />
      {googleClientId ? (
        <>
          <GoogleSignup clientId={googleClientId} />
          <OrDivider>or sign up with email</OrDivider>
        </>
      ) : null}
      <RhfText
        label="Full name"
        name="name"
        autoComplete="name"
        placeholder="Your full name"
      />
      <RhfText
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <RhfPassword
        label="Password"
        name="password"
        autoComplete="new-password"
        hint="8–64 characters, with upper and lower case letters, a number and a symbol."
      />
      <RhfPassword
        label="Confirm password"
        name="confirmPassword"
        autoComplete="new-password"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <RhfSelect
          label="Gender"
          name="gender"
          options={GENDERS}
          emptyOption="Prefer not to say"
        />
        <RhfText
          label="Phone (optional)"
          name="phone"
          placeholder="01XXXXXXXXX"
          inputMode="numeric"
          autoComplete="tel"
        />
      </div>
      <RhfSubmitButton className={submitClass}>Create account</RhfSubmitButton>
      <p className="text-center text-xs text-muted-foreground">
        Admin accounts can't be created here.
      </p>
    </RhfForm>
  );
}

export function VerifyEmailForm({ email }: { email: string }) {
  return (
    <div className="grid gap-5">
      <RhfForm
        schema={{ key: "emailOtp" }}
        defaultValues={{ email, code: "" }}
        action={verifyEmailOtpAction}
        className="grid gap-5"
      >
        <input type="hidden" name="email" value={email} />
        <RhfText
          label="Verification code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          autoFocus
        />
        <RhfSubmitButton className={submitClass}>Verify email</RhfSubmitButton>
      </RhfForm>
      <ActionForm action={resendEmailOtpAction.bind(null, email)}>
        <SubmitButton variant="outline" className={submitClass}>
          Resend code
        </SubmitButton>
      </ActionForm>
    </div>
  );
}

// The Google button signs up with the same role selected in the email form.
function GoogleSignup({ clientId }: { clientId: string }) {
  const { control } = useFormContext<RegisterValues>();
  const role = useWatch({ control, name: "role" });
  return (
    <GoogleButton
      clientId={clientId}
      role={role === "OWNER" ? "OWNER" : "TENANT"}
    />
  );
}

type GoogleCredentialResponse = { credential: string };
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: Record<string, string | number>,
      ) => void;
    };
  };
};

// Rendered only when NEXT_PUBLIC_GOOGLE_CLIENT_ID is set (it must match the backend's GOOGLE_CLIENT_ID)
export function GoogleButton({
  clientId,
  role,
}: {
  clientId: string;
  role?: "TENANT" | "OWNER";
}) {
  const buttonRef = useRef<HTMLDivElement>(null);
  // Google keeps the first callback it is given, so it reads the latest role from a ref
  const roleRef = useRef(role);
  roleRef.current = role;
  const [pending, startTransition] = useTransition();

  const render = () => {
    const google = (window as unknown as { google?: GoogleIdentity }).google;
    if (!google || !buttonRef.current) return;
    google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        startTransition(async () => {
          const result = await googleLoginAction(
            response.credential,
            roleRef.current,
          );
          if (result && !result.ok) toast.error(result.message);
        });
      },
    });
    google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
      width: 280,
      locale: "en",
    });
  };

  return (
    <div className="grid min-w-0 justify-items-center gap-3">
      <Script
        src="https://accounts.google.com/gsi/client?hl=en"
        strategy="afterInteractive"
        onReady={render}
      />
      <div
        ref={buttonRef}
        aria-busy={pending}
        className="min-h-10 max-w-full"
      />
    </div>
  );
}
