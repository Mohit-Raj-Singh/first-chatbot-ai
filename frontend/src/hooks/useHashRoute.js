import { useEffect, useState } from "react";

const DEFAULT_ROUTE = "/new";

function getRouteFromHash() {
  const hash = window.location.hash.replace(/^#/, "");

  if (!hash) {
    return DEFAULT_ROUTE;
  }

  return hash.startsWith("/") ? hash : `/${hash}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState(getRouteFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRouteFromHash());
    };

    if (!window.location.hash) {
      window.location.hash = DEFAULT_ROUTE;
    }

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const navigate = (nextRoute) => {
    window.location.hash = nextRoute;
  };

  return { route, navigate };
}
