import { useEffect, useRef } from "react";
import { connectPendant } from "./pendantMotion";

export default function HeroPendant() {
  const host = useRef<HTMLElement>(null);
  useEffect(() => connectPendant(host.current!), []);
  return (
    <figure className="pendant" ref={host} aria-hidden="true">
      <img
        src="/marco.webp"
        width="416"
        height="792"
        alt=""
        fetchPriority="high"
      />
    </figure>
  );
}
