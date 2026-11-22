import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AMENITIES } from "@/lib/constants";

export type Amenity = (typeof AMENITIES)[number];

// Draft of the multi-step "new property" form. Kept in localStorage so a refresh doesn't lose it.
export type PropertyDraft = {
  step: number;
  title: string;
  description: string;
  city: string;
  area: string;
  address: string;
  amenities: Amenity[];
  houseRules: string;
};

// The form's values: the draft without the step counter
export type PropertyDraftValues = Omit<PropertyDraft, "step">;
export const draftValues = ({
  step: _step,
  ...values
}: PropertyDraft): PropertyDraftValues => values;

export const EMPTY_PROPERTY_DRAFT: PropertyDraft = {
  step: 0,
  title: "",
  description: "",
  city: "Dhaka",
  area: "",
  address: "",
  amenities: [],
  houseRules: "",
};

type UiState = {
  // Dashboard navigation drawer on phones
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  // "More filters" drawer on the listing pages
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  // New-property wizard
  propertyDraft: PropertyDraft;
  updatePropertyDraft: (patch: Partial<PropertyDraft>) => void;
  resetPropertyDraft: () => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      mobileNavOpen: false,
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      filtersOpen: false,
      setFiltersOpen: (open) => set({ filtersOpen: open }),
      propertyDraft: EMPTY_PROPERTY_DRAFT,
      updatePropertyDraft: (patch) =>
        set((state) => ({
          propertyDraft: { ...state.propertyDraft, ...patch },
        })),
      resetPropertyDraft: () => set({ propertyDraft: EMPTY_PROPERTY_DRAFT }),
    }),
    {
      name: "roommate-hub-ui",
      // Only the wizard draft survives a reload; open/closed drawers do not
      partialize: (state) => ({ propertyDraft: state.propertyDraft }),
    },
  ),
);
