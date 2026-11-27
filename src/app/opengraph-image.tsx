import { ImageResponse } from "next/og";

export const alt = "RoomMate Hub · Rooms and roommates in Dhaka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="48" y1="32" x2="470" y2="486" gradientUnits="userSpaceOnUse"><stop stop-color="#5B3DF5"/><stop offset=".55" stop-color="#7C5CFF"/><stop offset="1" stop-color="#B15CFF"/></linearGradient></defs><rect width="512" height="512" rx="120" fill="url(#g)"/><path d="M112 232L256 112L400 232" stroke="#F7F4EE" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><circle cx="206" cy="292" r="30" fill="#F7F4EE"/><path d="M170 406V366A36 36 0 0 1 242 366V406Z" fill="#F7F4EE"/><circle cx="306" cy="292" r="30" fill="#C4B5FD"/><path d="M270 406V366A36 36 0 0 1 342 366V406Z" fill="#F7F4EE"/></svg>';
const markSrc = `data:image/svg+xml;base64,${Buffer.from(markSvg).toString("base64")}`;

// Default social preview for every page without its own image
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background:
          "radial-gradient(60% 70% at 80% 0%, rgba(124, 92, 255, 0.35), transparent 70%), #121217",
        color: "#f5f4f0",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {/* biome-ignore lint/performance/noImgElement: ImageResponse renders the data URI, not a page image */}
        <img
          src={markSrc}
          alt=""
          width={56}
          height={56}
          style={{ borderRadius: 14 }}
        />
        <div style={{ display: "flex", fontSize: 34, fontWeight: 600 }}>
          <span>RoomMate</span>
          <span style={{ color: "#A78BFA" }}>Hub</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.02,
            letterSpacing: -3,
          }}
        >
          <span>Find a room.</span>
          <span>Find your people.</span>
        </div>
        <div style={{ fontSize: 30, opacity: 0.72, maxWidth: 900 }}>
          Verified rooms in Dhaka, listed seat by seat. Seat held 48 hours after
          approval, move-in paid securely online.
        </div>
      </div>
    </div>,
    size,
  );
}
