import type { Metadata } from "next";
import { Suspense } from "react";
import { changePasswordAction, refreshTokensAction } from "@/actions/auth";
import { updateAvatarAction, updateProfileAction } from "@/actions/user";
import { ActionForm, SubmitButton } from "@/components/action-form";
import {
  ApiError,
  DetailList,
  ListSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { RhfPassword, RhfSelect, RhfText } from "@/components/form/rhf-fields";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dropzone } from "@/components/ui/dropzone";
import { UserAvatar } from "@/components/user-avatar";
import { api } from "@/lib/api";
import { decodeJwt } from "@/lib/auth-cookies";
import { GENDERS } from "@/lib/constants";
import { dateTime, label } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { User } from "@/lib/types";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<ListSkeleton rows={8} />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const session = await requireSession();
  const response = await api<User>("/users/me");

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Profile" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const user = response.data;
  const claims = decodeJwt(session.accessToken);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Profile"
        description="Your personal details, profile photo and password."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center gap-4">
              <UserAvatar
                name={user.name}
                src={user.avatarUrl}
                className="size-16 rounded-lg"
              />
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <DetailList
              items={[
                { label: "Role", value: <StatusBadge status={user.role} /> },
                {
                  label: "Status",
                  value: <StatusBadge status={user.status} />,
                },
                { label: "Phone", value: user.phone ?? "—" },
                { label: "Gender", value: label(user.gender) },
                { label: "Sign-in method", value: label(user.authProvider) },
                { label: "Joined", value: dateTime(user.createdAt) },
                {
                  label: "User ID",
                  value: <code className="text-xs">{user.id}</code>,
                },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Edit details</CardTitle>
            <CardDescription>
              Only name, phone and gender can change here. Email and role
              cannot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RhfForm
              schema={{ key: "profile" }}
              defaultValues={{
                name: user.name,
                phone: user.phone ?? "",
                gender: user.gender ?? "",
              }}
              action={updateProfileAction}
              className="grid gap-5"
            >
              <RhfText label="Name" name="name" maxLength={100} />
              <RhfText
                label="Phone"
                name="phone"
                placeholder="01XXXXXXXXX"
                inputMode="numeric"
              />
              <RhfSelect
                label="Gender"
                name="gender"
                options={GENDERS}
                emptyOption="Not set"
              />
              <RhfSubmitButton className="w-fit">Save details</RhfSubmitButton>
            </RhfForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Avatar</CardTitle>
            <CardDescription>
              A square photo works best. JPEG, PNG or WebP, up to 2 MB.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm
              action={updateAvatarAction}
              resetOnSuccess
              className="grid gap-5"
            >
              <Dropzone
                name="avatar"
                maxSizeMb={2}
                submitOnChange
                hint="Drop a photo here or choose one. It uploads right away."
              />
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Ends all other sessions. Google accounts without a password can
              leave the current password empty.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RhfForm
              schema={{ key: "changePassword" }}
              defaultValues={{
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
              }}
              action={changePasswordAction}
              resetOnSuccess
              className="grid gap-5"
            >
              <RhfPassword
                label="Current password"
                name="currentPassword"
                autoComplete="current-password"
              />
              <RhfPassword
                label="New password"
                name="newPassword"
                autoComplete="new-password"
                hint="8–64 characters, with upper and lower case letters, a number and a symbol."
              />
              <RhfPassword
                label="Confirm new password"
                name="confirmPassword"
                autoComplete="new-password"
              />
              <RhfSubmitButton className="w-fit">
                Change password
              </RhfSubmitButton>
            </RhfForm>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Session</CardTitle>
            <CardDescription>
              Tokens are kept in httpOnly cookies. The proxy refreshes the
              access token on its own shortly before it expires (POST
              /auth/refresh-token); the button below rotates both tokens right
              now.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <DetailList
              items={[
                { label: "Role in access token", value: claims?.role ?? "—" },
                { label: "Token version", value: claims?.tokenVersion ?? "—" },
                {
                  label: "Access token expires",
                  value: claims
                    ? dateTime(new Date(claims.exp * 1000).toISOString())
                    : "—",
                },
              ]}
            />
            <ActionForm action={refreshTokensAction}>
              <SubmitButton variant="outline" className="w-fit">
                Rotate tokens now
              </SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
