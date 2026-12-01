import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Hotel, MapPin, Plus, Search } from "lucide-react";
import { EmptyState, SearchBox } from "@/Components/PageKit";
import { HotelShell, LoadError, Loading } from "../HotelShell";
import { fetchHotels } from "../hotelApi";
import { useAuthConfig } from "../useAuthConfig";
import { useHotelAccess } from "../useHotelAccess";
import { useLoad } from "../useLoad";
import HotelDialog from "./HotelDialog";

const NONE = [];

const HotelListPage = () => {
  const navigate = useNavigate();
  const { config } = useAuthConfig();
  const canEdit = useHotelAccess() === "MEMBER";
  const loader = useCallback(() => fetchHotels(config), [config]);
  const { data: hotels, loading, error, reload } = useLoad(loader, "Failed to load hotels.", NONE);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  const query = search.trim().toLowerCase();
  const visible = hotels
    .filter((h) => !query || [h.name, h.address].some((v) => String(v || "").toLowerCase().includes(query)))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));

  return (
    <HotelShell
      title="Hotel List"
      subtitle="Every hotel, with its contacts and documents."
      actions={
        canEdit ? (
          <button type="button" className="pk-cta" onClick={() => setAdding(true)}>
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add hotel
          </button>
        ) : null
      }
    >
      <section className="pk-panel">
        <div className="pk-toolbar">
          <div className="pk-toolbar-left">
            <SearchBox
              icon={<Search size={16} aria-hidden="true" />}
              value={search}
              onChange={setSearch}
              placeholder="Search by name or address"
              label="Search hotels"
            />
          </div>
        </div>

        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : loading ? (
          <Loading />
        ) : !visible.length ? (
          <EmptyState
            icon={<Hotel size={26} aria-hidden="true" />}
            title={hotels.length ? "No hotels match your search" : "No hotels yet"}
            hint={!hotels.length && canEdit ? "Use “Add hotel” to create the first one." : undefined}
          />
        ) : (
          <div className="pk-grid ht-body">
            {visible.map((hotel) => (
              <button
                key={hotel._id}
                type="button"
                className="pk-card ht-card"
                onClick={() => navigate(`/user/hotels/${hotel._id}`)}
              >
                <h3>{hotel.name}</h3>
                <p className="ht-line">
                  <MapPin size={14} aria-hidden="true" /> {hotel.address}
                </p>
                <p className="ht-line">
                  {hotel.contactCount ?? 0} contacts · {hotel.meetingCount ?? 0} meetings
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {adding ? (
        <HotelDialog hotels={hotels} config={config} onClose={() => setAdding(false)} onSaved={reload} />
      ) : null}
    </HotelShell>
  );
};

export default HotelListPage;
