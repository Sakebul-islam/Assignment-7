"use client";

// Form fields for properties and rooms, shared by the create and edit forms.
// They read validation state from the surrounding RhfForm.

import Image from "next/image";
import { FieldGroup } from "@/components/fields";
import {
  RhfCheckboxGroup,
  RhfSelect,
  RhfText,
  RhfTextArea,
} from "@/components/form/rhf-fields";
import { Dropzone } from "@/components/ui/dropzone";
import { AMENITIES, GENDER_PREFERENCES, ROOM_TYPES } from "@/lib/constants";
import type {
  Image as ListingImage,
  PropertyDetail,
  RoomDetail,
} from "@/lib/types";

export function PropertyBasicsFields() {
  return (
    <>
      <RhfText
        label="Title"
        name="title"
        maxLength={150}
        placeholder="e.g. Lake View House"
      />
      <RhfTextArea
        label="Description"
        name="description"
        rows={4}
        maxLength={3000}
        placeholder="What's the place like, who is it for, what's nearby?"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <RhfText label="City" name="city" maxLength={60} />
        <RhfText
          label="Area"
          name="area"
          maxLength={80}
          placeholder="e.g. Dhanmondi"
        />
      </div>
      <RhfText
        label="Address"
        name="address"
        maxLength={255}
        placeholder="Road, house, floor"
      />
    </>
  );
}

export function PropertyExtrasFields() {
  return (
    <>
      <RhfCheckboxGroup
        label="Amenities"
        name="amenities"
        options={AMENITIES}
      />
      <RhfTextArea
        label="House rules (optional)"
        name="houseRules"
        rows={3}
        maxLength={1000}
        placeholder="e.g. No smoking indoors. Quiet after 11 pm."
      />
    </>
  );
}

export function PropertyFields({ property }: { property?: PropertyDetail }) {
  const original = property && {
    title: property.title,
    description: property.description,
    city: property.city,
    area: property.area,
    address: property.address,
    amenities: property.amenities,
    houseRules: property.houseRules,
  };
  return (
    <>
      {original ? (
        <input type="hidden" name="original" value={JSON.stringify(original)} />
      ) : null}
      <PropertyBasicsFields />
      <PropertyExtrasFields />
      <FieldGroup label={property ? "Add images" : "Images (optional)"}>
        <Dropzone name="images" multiple max={8} />
      </FieldGroup>
    </>
  );
}

export function RoomFields({
  room,
  minDate,
}: {
  room?: RoomDetail;
  minDate: string;
}) {
  const original = room && {
    title: room.title,
    roomType: room.roomType,
    monthlyRent: Number(room.monthlyRent),
    deposit: Number(room.deposit),
    capacity: room.capacity,
    genderPreference: room.genderPreference,
    availableFrom: room.availableFrom.slice(0, 10),
  };
  return (
    <>
      {original ? (
        <input type="hidden" name="original" value={JSON.stringify(original)} />
      ) : null}
      <RhfText
        label="Title"
        name="title"
        maxLength={120}
        placeholder="e.g. Sunny shared room"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <RhfSelect
          label="Room type"
          name="roomType"
          options={ROOM_TYPES}
          labels={{
            SINGLE: "Single room",
            SHARED: "Shared room",
            MASTER: "Master bedroom",
          }}
        />
        <RhfSelect
          label="Who can live here"
          name="genderPreference"
          options={GENDER_PREFERENCES}
          labels={{ ANY: "Anyone", MALE: "Men only", FEMALE: "Women only" }}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <RhfText
          label="Monthly rent (৳)"
          name="monthlyRent"
          type="number"
          min={500}
          max={200000}
          step={100}
        />
        <RhfText
          label="Deposit (৳)"
          name="deposit"
          type="number"
          min={0}
          max={1200000}
          step={100}
          hint="At most 6 months of rent."
        />
        <RhfText
          label="Seats"
          name="capacity"
          type="number"
          min={1}
          max={10}
          hint="A single room has 1 seat."
        />
      </div>
      <RhfText
        label="Available from"
        name="availableFrom"
        type="date"
        min={room ? undefined : minDate}
        hint={
          room
            ? "Leave it unchanged to keep the saved date; a new date can't be in the past."
            : undefined
        }
      />
      <FieldGroup label={room ? "Add images" : "Images (optional)"}>
        <Dropzone name="images" multiple max={5} />
      </FieldGroup>
    </>
  );
}

// Checked images are sent as removeImageIds
export function RemoveImages({ images }: { images: ListingImage[] }) {
  if (images.length === 0) return null;
  return (
    <FieldGroup label="Remove images">
      <div className="flex flex-wrap gap-3">
        {images.map((image) => (
          <label key={image.id} className="grid gap-1 text-xs">
            <span className="relative block h-16 w-24 overflow-hidden rounded-md border">
              <Image
                src={image.url}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
            </span>
            <span className="flex items-center gap-1">
              <input
                type="checkbox"
                name="removeImageIds"
                value={image.id}
                className="accent-primary"
              />{" "}
              remove
            </span>
          </label>
        ))}
      </div>
    </FieldGroup>
  );
}
