import { ImageResponse } from "next/og";

// Home-screen icon for iPhone and iPad: the logo mark, made at build time.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1240e0" }}>
        <svg width="132" height="132" viewBox="0 0 32 32">
          <path
            d="M16 7.5c-5 0-9 3.5-9 8 0 2.3 1 4.3 2.7 5.8L9 25l4.3-1.8c.9.2 1.8.3 2.7.3 5 0 9-3.5 9-8"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="23.2" cy="10.3" r="2.6" fill="#ff6a3d" />
        </svg>
      </div>
    ),
    size,
  );
}
