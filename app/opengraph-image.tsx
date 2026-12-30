import { ImageResponse } from "next/og";

export const alt = "Vibe with Krishna – sacred bhajan lyrics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #6B1A1A, #4A1010)",
          color: "#F2EBE0",
        }}
      >
        <div style={{ fontSize: 100, fontWeight: 700 }}>Vibe with Krishna</div>
        <div style={{ width: 120, height: 6, background: "#C07A2B", margin: "32px 0" }} />
        <div style={{ fontSize: 42, color: "#D4964A" }}>Sacred bhajan lyrics</div>
      </div>
    ),
    size
  );
}
