import type { PropertyDetail, RoomDetail } from "@/lib/types";

// Default values for the property form, from an existing property or empty.
// Kept outside the client component so Server Components can call it.
export function propertyDefaults(property?: PropertyDetail) {
  return {
    title: property?.title ?? "",
    description: property?.description ?? "",
    city: property?.city ?? "Dhaka",
    area: property?.area ?? "",
    address: property?.address ?? "",
    amenities: property?.amenities ?? [],
    houseRules: property?.houseRules ?? "",
  };
}

// Default values for the room form, from an existing room or sensible starting numbers
export function roomDefaults(room: RoomDetail | undefined, minDate: string) {
  return {
    title: room?.title ?? "",
    roomType: room?.roomType ?? "SHARED",
    monthlyRent: room ? Number(room.monthlyRent) : 6000,
    deposit: room ? Number(room.deposit) : 6000,
    capacity: room?.capacity ?? 2,
    genderPreference: room?.genderPreference ?? "ANY",
    availableFrom: room ? room.availableFrom.slice(0, 10) : minDate,
  };
}
