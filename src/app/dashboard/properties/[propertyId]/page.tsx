import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  createRoomAction,
  deletePropertyAction,
  updatePropertyAction,
} from "@/actions/property";
import { ActionDialog } from "@/components/action-dialog";
import {
  ApiError,
  EmptyState,
  ListSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import {
  PropertyFields,
  RemoveImages,
  RoomFields,
} from "@/components/listing-fields";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { date, label, money } from "@/lib/format";
import { propertyDefaults, roomDefaults } from "@/lib/listing-defaults";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { PropertyDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Manage property" };

export default function ManagePropertyPage({
  params,
  searchParams,
}: PageProps<"/dashboard/properties/[propertyId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={10} />}>
      <ManageProperty params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ManageProperty({
  params,
  searchParams,
}: PageProps<"/dashboard/properties/[propertyId]">) {
  await requireSession("OWNER");
  const [{ propertyId }, sp] = await Promise.all([params, searchParams]);
  const response = await api<PropertyDetail>(`/properties/${propertyId}`);
  const today = await requestToday();

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Manage property" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const property = response.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={property.title}
        description={`${property.address} · ${property.area}, ${property.city}`}
        actions={
          <>
            <StatusBadge status={property.status} />
            <Link
              href={`/properties/${property.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View page
            </Link>
            <ActionDialog
              action={deletePropertyAction.bind(
                null,
                property.id,
                "/dashboard/properties",
              )}
              triggerLabel="Delete"
              triggerVariant="destructive"
              title="Delete this property?"
              description="The property and its rooms are hidden from search. This is not possible while anyone lives in one of its rooms."
              submitLabel="Delete property"
              submitVariant="destructive"
            />
          </>
        }
      />

      {sp.created ? (
        <Alert>
          <AlertTitle>Property created</AlertTitle>
          <AlertDescription>
            It is PENDING. Log in as the admin and approve it under Property
            review, then add rooms here.
          </AlertDescription>
        </Alert>
      ) : null}
      {property.status === "REJECTED" && property.rejectionReason ? (
        <Alert variant="destructive">
          <AlertTitle>Rejected by admin</AlertTitle>
          <AlertDescription>
            {property.rejectionReason}. Edit and save to send it back for
            review.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Rooms</CardTitle>
          <CardDescription>
            Rooms of this property. Seats can only be booked once the property
            is approved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {property.rooms.length === 0 ? (
            <EmptyState>No rooms yet. Add one below.</EmptyState>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Rent / deposit</TableHead>
                    <TableHead>Free seats</TableHead>
                    <TableHead>Available from</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {property.rooms.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">
                        {room.title}
                      </TableCell>
                      <TableCell className="text-sm">
                        {label(room.roomType)} · {label(room.genderPreference)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {money(room.monthlyRent)} / {money(room.deposit)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {room.availableSeats} of {room.capacity}
                      </TableCell>
                      <TableCell className="text-sm">
                        {date(room.availableFrom)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/dashboard/rooms/${room.id}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          Manage
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Edit property</CardTitle>
            <CardDescription>
              Changing the title, address, city or area sends the property back
              for review before it is public again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RhfForm
              schema={{ key: "property" }}
              defaultValues={propertyDefaults(property)}
              action={updatePropertyAction.bind(null, property.id)}
              className="grid gap-5"
            >
              <PropertyFields property={property} />
              <RemoveImages images={property.images} />
              <RhfSubmitButton className="w-fit">Save changes</RhfSubmitButton>
            </RhfForm>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add a room</CardTitle>
            <CardDescription>
              Set the number of seats, rent and deposit. You can add photos too.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RhfForm
              schema={{ key: "room", params: { minDate: today } }}
              defaultValues={roomDefaults(undefined, today)}
              action={createRoomAction.bind(null, property.id)}
              resetOnSuccess
              className="grid gap-5"
            >
              <RoomFields minDate={today} />
              <RhfSubmitButton className="w-fit">Add room</RhfSubmitButton>
            </RhfForm>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
