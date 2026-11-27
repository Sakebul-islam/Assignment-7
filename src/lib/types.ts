// Shapes returned by the RoomMate Hub API (Assignment_6). Money fields arrive as strings (Prisma Decimal).

export type Role = "TENANT" | "OWNER" | "ADMIN";
export type UserStatus = "ACTIVE" | "BLOCKED";
export type Gender = "MALE" | "FEMALE" | "OTHER";
export type RoomType = "SINGLE" | "SHARED" | "MASTER";
export type GenderPreference = "MALE" | "FEMALE" | "ANY";
export type PropertyStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN"
  | "EXPIRED"
  | "CONVERTED";
export type TenancyStatus = "ACTIVE" | "NOTICE_GIVEN" | "ENDED";
export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export type Meta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export type ApiIssue = { path: string; message: string };

export type ApiResponse<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: Meta;
  errors?: ApiIssue[];
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: Gender | null;
  avatarUrl: string | null;
  role: Role;
  status: string;
  emailVerified?: boolean;
  authProvider: "CREDENTIALS" | "GOOGLE";
  createdAt: string;
};

export type RegisterResult = {
  email: string;
  requiresEmailVerification: true;
};

export type AuthResult = {
  user: User;
  accessToken: string;
  refreshToken: string;
  isNewUser?: boolean;
};
export type TokenPair = { accessToken: string; refreshToken: string };

type PropertyRef = {
  id: string;
  title: string;
  city: string;
  area: string;
  amenities: string[];
};

export type RoomListItem = {
  id: string;
  title: string;
  roomType: RoomType;
  monthlyRent: string;
  deposit: string;
  capacity: number;
  availableSeats: number;
  genderPreference: GenderPreference;
  availableFrom: string;
  property: PropertyRef;
  thumbnail: string | null;
};

export type Image = { id: string; url: string };

export type RoomDetail = Omit<RoomListItem, "property"> & {
  occupiedSeats: number;
  reservedSeats: number;
  createdAt: string;
  images: Image[];
  property: PropertyRef & {
    address: string;
    houseRules: string | null;
    owner: { id: string; name: string; avatarUrl?: string | null };
  };
};

export type PropertyListItem = {
  id: string;
  title: string;
  city: string;
  area: string;
  amenities: string[];
  createdAt: string;
  owner: { id: string; name: string; avatarUrl?: string | null };
  thumbnail: string | null;
  roomsCount: number;
  minRent: string | null;
  availableSeats: number;
};

export type PropertyDetail = PropertyListItem & {
  description: string;
  address: string;
  houseRules: string | null;
  images: Image[];
  rooms: RoomListItem[];
  status?: PropertyStatus;
  rejectionReason?: string | null;
};

export type MyProperty = {
  id: string;
  title: string;
  city: string;
  area: string;
  status: PropertyStatus;
  rejectionReason: string | null;
  createdAt: string;
  thumbnail: string | null;
  roomsCount: number;
  seats: {
    capacity: number;
    occupiedSeats: number;
    reservedSeats: number;
    availableSeats: number;
  };
};

export type AdminProperty = {
  id: string;
  title: string;
  description: string;
  city: string;
  area: string;
  address: string;
  amenities: string[];
  status: PropertyStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  owner: { id: string; name: string; email: string };
  thumbnail: string | null;
  roomsCount: number;
};

type Party = {
  id: string;
  name: string;
  phone?: string | null;
  email?: string;
  gender?: Gender | null;
};

export type Application = {
  id: string;
  status: ApplicationStatus;
  moveInDate: string;
  message: string | null;
  quotedRent: string | null;
  quotedDeposit: string | null;
  reservedUntil: string | null;
  rejectionReason: string | null;
  decidedAt: string | null;
  createdAt: string;
  room: {
    id: string;
    title: string;
    monthlyRent: string;
    deposit: string;
    property: { id: string; title: string; area: string };
  };
  tenant: Party;
  owner: Party;
};

export type Tenancy = {
  id: string;
  status: TenancyStatus;
  startDate: string;
  endDate: string | null;
  noticeDate: string | null;
  monthlyRent: string;
  deposit: string;
  endReason: string | null;
  createdAt: string;
  applicationId: string;
  room: {
    id: string;
    title: string;
    property: { id: string; title: string; area: string; address: string };
  };
  tenant: Party;
  owner: Party;
  moveInPayment?: {
    id: string;
    amount: string;
    currency: string;
    status: PaymentStatus;
    paidAt: string | null;
    refundedAt: string | null;
  } | null;
};

export type Payment = {
  id: string;
  purpose: "MOVE_IN";
  amount: string;
  currency: string;
  status: PaymentStatus;
  paidAt: string | null;
  refundedAt: string | null;
  failureReason: string | null;
  createdAt: string;
  applicationId: string | null;
  application: {
    id: string;
    room: {
      id: string;
      title: string;
      property: { id: string; title: string };
    };
  } | null;
};

export type CheckoutResult = {
  paymentId: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  checkoutUrl: string;
  expiresAt: string;
};

export type DashboardStats = {
  users: {
    byRole: Partial<Record<Role, number>>;
    byStatus: Partial<Record<UserStatus, number>>;
    newThisMonth: number;
  };
  properties: { byStatus: Partial<Record<PropertyStatus, number>> };
  rooms: {
    total: number;
    capacity: number;
    occupiedSeats: number;
    reservedSeats: number;
    availableSeats: number;
    occupancyRate: number;
  };
  applications: {
    thisMonthByStatus: Partial<Record<ApplicationStatus, number>>;
  };
  revenue: { allTime: string; thisMonth: string; refunded: string | number };
  topAreas: { area: string; applications: number }[];
};

export type AuditLog = {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  before: unknown;
  after: unknown;
  createdAt: string;
  actor: { id: string; name: string; email?: string; role?: Role } | null;
};

// What every Server Action returns to its form
export type ActionState = {
  ok: boolean;
  message: string;
  errors?: ApiIssue[];
  at?: number;
};
