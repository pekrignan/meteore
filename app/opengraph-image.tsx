import { ImageResponse } from "next/og";

export const alt = "Météore Arena";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Image affichée quand on partage le lien du site.
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        background: "#0b1330",
        color: "#ffffff",
      }}
    >
      <svg width="110" height="122" viewBox="0 0 38 42">
        <path d="M19 0 38 42 19 33 0 42Z" fill="#ffffff" />
      </svg>
      <div style={{ fontSize: 104, fontWeight: 700 }}>Météore Arena</div>
      <div style={{ fontSize: 38, color: "#f5c542" }}>
        Évite les météores, attrape les étoiles
      </div>
    </div>,
    size,
  );
}
