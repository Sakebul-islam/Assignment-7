import type { Metadata } from "next";
import { Suspense } from "react";
import { setUserRoleAction, setUserStatusAction } from "@/actions/admin";
import { ActionDialog } from "@/components/action-dialog";
import { ActionForm, SubmitButton } from "@/components/action-form";
import {
  ApiError,
  EmptyState,
  ListSkeleton,
  PageHeader,
  Pagination,
  param,
  type SearchParams,
  StatusBadge,
} from "@/components/common";
import { EnumSelect } from "@/components/fields";
import { FilterBar, FilterField } from "@/components/filter-bar";
import { RhfSelect, RhfTextArea } from "@/components/form/rhf-fields";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { api } from "@/lib/api";
import { USER_ROLES, USER_STATUSES } from "@/lib/constants";
import { date, label } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { User } from "@/lib/types";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage({
  searchParams,
}: PageProps<"/dashboard/admin/users">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Users"
        description="Search accounts, switch people between tenant and owner, and block or unblock users."
      />
      <Suspense fallback={<ListSkeleton />}>
        <UserList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function UserList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireSession("ADMIN");
  const sp = await searchParams;
  const response = await api<User[]>("/admin/users", {
    query: {
      searchTerm: param(sp, "searchTerm"),
      role: param(sp, "role"),
      status: param(sp, "status"),
      sortBy: param(sp, "sortBy"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/admin/users">
        <FilterField label="Search" htmlFor="searchTerm">
          <Input
            id="searchTerm"
            name="searchTerm"
            defaultValue={param(sp, "searchTerm")}
            placeholder="Name or email"
          />
        </FilterField>
        <FilterField label="Role" htmlFor="role">
          <EnumSelect
            id="role"
            name="role"
            options={USER_ROLES}
            emptyOption="Any"
            defaultValue={param(sp, "role") ?? ""}
          />
        </FilterField>
        <FilterField label="Status" htmlFor="status">
          <EnumSelect
            id="status"
            name="status"
            options={USER_STATUSES}
            emptyOption="Any"
            defaultValue={param(sp, "status") ?? ""}
          />
        </FilterField>
        <FilterField label="Sort by" htmlFor="sortBy">
          <EnumSelect
            id="sortBy"
            name="sortBy"
            options={["createdAt", "name"]}
            defaultValue={param(sp, "sortBy") ?? "createdAt"}
          />
        </FilterField>
        <FilterField label="Order" htmlFor="sortOrder">
          <EnumSelect
            id="sortOrder"
            name="sortOrder"
            options={["desc", "asc"]}
            defaultValue={param(sp, "sortOrder") ?? "desc"}
          />
        </FilterField>
      </FilterBar>

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState>No users found.</EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sign-in</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((user) => {
                const isSelf = user.id === session.userId;
                const isAdmin = user.role === "ADMIN";
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={user.name}
                          src={user.avatarUrl}
                          className="size-8"
                        />
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                            {user.phone ? ` · ${user.phone}` : ""}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={user.role} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={user.status} />
                    </TableCell>
                    <TableCell className="text-xs">
                      {label(user.authProvider)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {date(user.createdAt)}
                    </TableCell>
                    <TableCell>
                      {isSelf || isAdmin ? (
                        <span className="text-xs text-muted-foreground">
                          {isSelf ? "You" : "Admin account"}
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {user.status === "ACTIVE" ? (
                            <ActionDialog
                              action={setUserStatusAction.bind(null, user.id)}
                              triggerLabel="Block"
                              triggerVariant="destructive"
                              title={`Block ${user.name}?`}
                              description="Blocks sign-in and ends every session of this user right away."
                              submitLabel="Block user"
                              submitVariant="destructive"
                              schema={{ key: "blockUser" }}
                              defaultValues={{ reason: "" }}
                            >
                              <input
                                type="hidden"
                                name="status"
                                value="BLOCKED"
                              />
                              <RhfTextArea
                                label="Reason (optional)"
                                name="reason"
                                maxLength={300}
                                rows={2}
                              />
                            </ActionDialog>
                          ) : (
                            <ActionForm
                              action={setUserStatusAction.bind(null, user.id)}
                            >
                              <input
                                type="hidden"
                                name="status"
                                value="ACTIVE"
                              />
                              <SubmitButton size="sm" variant="outline">
                                Unblock
                              </SubmitButton>
                            </ActionForm>
                          )}
                          <ActionDialog
                            action={setUserRoleAction.bind(null, user.id)}
                            triggerLabel="Change role"
                            title={`Change role of ${user.name}`}
                            description="Only TENANT ↔ OWNER. The API refuses while the user has live records in the old role."
                            submitLabel="Save role"
                            schema={{ key: "roleChange" }}
                            defaultValues={{
                              role: user.role === "TENANT" ? "OWNER" : "TENANT",
                            }}
                          >
                            <RhfSelect
                              label="New role"
                              name="role"
                              options={["TENANT", "OWNER"]}
                            />
                          </ActionDialog>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/admin/users"
        searchParams={sp}
      />
    </div>
  );
}
