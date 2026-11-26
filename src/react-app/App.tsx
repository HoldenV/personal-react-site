// src/App.tsx

import { useEffect } from "react";
import BriansBrain from "./components/BriansBrain";
import Portfolio from "./components/Portfolio";
import Travels from "./components/Travels";
import { travelTrips } from "./data/travelTrips";
import "./App.css";

function App() {
  const pathname = window.location.pathname;
  const tripSlug = /^\/travel\/([^/]+)$/.exec(pathname)?.[1];
  const trip = tripSlug ? travelTrips[tripSlug] : undefined;

  useEffect(() => {
    if (pathname !== "/" && !trip) {
      window.history.replaceState(null, "", "/");
    }
  }, [pathname, trip]);

  if (trip && tripSlug) {
    return (
      <>
        <BriansBrain />
        <Travels key={tripSlug} trip={trip} />
      </>
    );
  }

  return (
    <>
      <BriansBrain />
      <Portfolio />
    </>
  );
}

export default App;
