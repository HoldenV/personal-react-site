import { useMemo, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLngBoundsExpression } from "leaflet";
import type { TravelEntry, TravelTrip } from "../data/travelTrips";
import "./Travels.css";

function MapViewport({
  entries,
  selectedId,
}: {
  entries: TravelEntry[];
  selectedId: string;
}) {
  const map = useMap();
  const selected = entries.find((entry) => entry.id === selectedId);

  if (selected) {
    map.flyTo(
      [selected.coordinates.lat, selected.coordinates.lng],
      Math.max(map.getZoom(), 6),
      { duration: 0.8 },
    );
  }

  return null;
}

function TravelsMap({
  entries,
  sideTrips,
  selectedId,
  onSelect,
}: {
  entries: TravelEntry[];
  sideTrips: TravelTrip["sideTrips"];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const bounds = useMemo(
    () =>
      entries.map(
        (entry) =>
          [entry.coordinates.lat, entry.coordinates.lng] as [
            number,
            number,
          ],
      ) as LatLngBoundsExpression,
    [entries],
  );
  const sideTripStopIds = new Set(sideTrips?.flatMap((sideTrip) => sideTrip.stops) ?? []);
  const mainRoute = entries
    .filter((entry) => !sideTripStopIds.has(entry.id))
    .map((entry) => [entry.coordinates.lat, entry.coordinates.lng] as [number, number]);
  const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
  const sideRoutes = (sideTrips ?? []).map((sideTrip) =>
    [sideTrip.from, ...sideTrip.stops].map((id) => {
      const entry = entriesById.get(id);
      if (!entry) {
        throw new Error(`Unknown travel entry "${id}" in side trip.`);
      }
      return [entry.coordinates.lat, entry.coordinates.lng] as [number, number];
    }),
  );

  return (
    <MapContainer
      className="travels-map"
      bounds={bounds}
      boundsOptions={{ padding: [48, 48] }}
      scrollWheelZoom
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline
        positions={mainRoute}
        pathOptions={{ color: "#818cf8", weight: 3 }}
      />
      {sideRoutes.map((route, index) => (
        <Polyline
          key={index}
          positions={route}
          pathOptions={{ color: "#818cf8", dashArray: "7 10", weight: 3 }}
        />
      ))}
      {entries.map((entry) => (
        <CircleMarker
          center={[entry.coordinates.lat, entry.coordinates.lng]}
          key={entry.id}
          pathOptions={{
            color: "#f8f1e4",
            fillColor: entry.id === selectedId ? "#818cf8" : "#05070f",
            fillOpacity: 1,
            weight: 3,
          }}
          radius={entry.id === selectedId ? 10 : 7}
          eventHandlers={{ click: () => onSelect(entry.id) }}
        />
      ))}
      <MapViewport entries={entries} selectedId={selectedId} />
    </MapContainer>
  );
}

function TravelCard({
  entry,
  isSelected,
  onSelect,
}: {
  entry: TravelEntry;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <article
      className={`travel-card ${isSelected ? "is-selected" : ""}`}
      id={`entry-${entry.id}`}
      onClick={() => onSelect(entry.id)}
    >
      {entry.date && (
        <div className="travel-card-topline">
          <span className="travel-date">{entry.date}</span>
        </div>
      )}
      <h2>{entry.location}</h2>
      {entry.region && <p className="travel-region">{entry.region}</p>}
      {entry.summary && <p className="travel-summary">{entry.summary}</p>}
      <p className="travel-journal">{entry.journal}</p>
      <div className="travel-photos">
        {entry.photos.map((photo) => (
          <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />
        ))}
      </div>
      <button
        className="map-pin-link"
        onClick={(event) => {
          event.stopPropagation();
          onSelect(entry.id);
        }}
        type="button"
      >
      </button>
    </article>
  );
}

export default function Travels({ trip }: { trip: TravelTrip }) {
  const entries = trip.entries;
  const [selectedId, setSelectedId] = useState(entries[0].id);

  const selectEntry = (id: string) => {
    setSelectedId(id);
    document.getElementById(`entry-${id}`)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <main className="travels-page">
      <section className="travels-layout">
        <div className="travels-journal">
          <div className="travels-intro">
            <h1>{trip.title}</h1>
            <p>{trip.intro}</p>
          </div>
          <div className="travel-list">
            {entries.map((entry) => (
              <TravelCard
                entry={entry}
                isSelected={entry.id === selectedId}
                key={entry.id}
                onSelect={selectEntry}
              />
            ))}
          </div>
        </div>
        <div className="travels-map-shell">
          <TravelsMap
            entries={entries}
            sideTrips={trip.sideTrips}
            selectedId={selectedId}
            onSelect={selectEntry}
          />
        </div>
      </section>
    </main>
  );
}
