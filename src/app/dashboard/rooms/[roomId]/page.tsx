import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { deleteRoomAction, updateRoomAction } from "@/actions/property";
import { ActionDialog } from "@/components/action-dialog";
import {
  ApiError,
  DetailList,
  ListSkeleton,
  PageHeader,
} from "@/components/common";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import { RemoveImages, RoomFields } from "@/components/listing-fields";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api";
import { roomDefaults } from "@/lib/listing-defaults";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { RoomDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Manage room" };

export default function ManageRoomPage({
  params,
}: PageProps<"/dashboard/rooms/[roomId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={10} />}>
      <ManageRoom params={params} />
    </Suspense>
  );
}

async function ManageRoom({
  params,
}: Pick<PageProps<"/dashboard/rooms/[roomId]">, "params">) {
  await requireSession("OWNER");
  const { roomId } = await params;
  const response = await api<RoomDetail>(`/rooms/${roomId}`);
  const today = await requestToday();

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Manage room" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const room = response.data;
  const propertyHref = `/dashboard/properties/${room.property.id}`;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={room.title}
        description={`${room.property.title} · ${room.capacity} seat${room.capacity === 1 ? "" : "s"}`}
        actions={
          <>
            <Link
              href={propertyHref}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Back to property
            </Link>
            <ActionDialog
              action={deleteRoomAction.bind(null, room.id, propertyHref)}
              triggerLabel="Delete room"
              triggerVariant="destructive"
              title="Delete this room?"
              description="The room is hidden from search and stops taking applications. This is not possible while someone lives in it or holds a seat."
              submitLabel="Delete room"
              submitVariant="destructive"
            />
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Seats</CardTitle>
          <CardDescription>
            occupied + reserved + free always equals capacity (a database CHECK
            rule).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DetailList
            items={[
              { label: "Capacity", value: room.capacity },
              { label: "Occupied", value: room.occupiedSeats },
              {
                label: "Reserved (approved, unpaid)",
                value: room.reservedSeats,
              },
              { label: "Free", value: room.availableSeats },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edit room</CardTitle>
          <CardDescription>
            Capacity can't go below the seats that are taken or held. Rent
            changes don't affect applicants who are already approved, because
            their price is locked.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RhfForm
            schema={{ key: "room" }}
            defaultValues={roomDefaults(room, today)}
            action={updateRoomAction.bind(null, room.id)}
            className="grid gap-5"
          >
            <RoomFields room={room} minDate={today} />
            <RemoveImages images={room.images} />
            <RhfSubmitButton className="w-fit">Save changes</RhfSubmitButton>
          </RhfForm>
        </CardContent>
      </Card>
    </div>
  );
}
