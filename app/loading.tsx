"use client";

import { usePathname } from "next/navigation";

export default function Loading() {
  const pathname = usePathname();
  if (pathname === "/movies" || pathname.startsWith("/movies/") || pathname === "/tvshows" || pathname.startsWith("/tvshows/")) {
    return null;
  }

  return (
    <div className="route-loading" role="status" aria-label="Loading page">
      <div className="route-loading-content">
        <div className="route-loading-dots" aria-hidden="true">
          <span /><span /><span />
        </div>
        <p>PLEASE WAIT</p>
      </div>
    </div>
  );
}
