import Link from "next/link";

export function ComingSoon({ title, phase }: { title: string; phase: number }) {
  return (
    <div className="wrap" style={{ padding: "168px 0 120px" }}>
      <div className="kicker">
        <i></i>Coming soon
      </div>
      <h1
        className="ih1"
        style={{ marginTop: 22, fontSize: "clamp(40px,6vw,80px)" }}
      >
        {title}
      </h1>
      <p className="lede" style={{ marginTop: 24 }}>
        This page arrives in phase {phase}. The header, menu and footer are already
        live.
      </p>
      <div style={{ marginTop: 32 }}>
        <Link className="btn btn-ghost" href="/">
          Back home
        </Link>
      </div>
    </div>
  );
}
