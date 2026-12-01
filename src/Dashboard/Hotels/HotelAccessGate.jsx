import React from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { EmptyState, PageHero } from "@/Components/PageKit";
import { useHotelAccess } from "./useHotelAccess";

/** Renders the page only for users with access. `need="member"` also shuts out view-only users. */
const HotelAccessGate = ({ need = "view", children }) => {
  const navigate = useNavigate();
  const access = useHotelAccess();
  const allowed = need === "member" ? access === "MEMBER" : access !== "NONE";
  if (allowed) return children;

  return (
    <div className="pk-page">
      <div className="pk-wrap">
        <PageHero eyebrow="Hotels" title="No access" onBack={() => navigate("/user")} />
        <section className="pk-panel">
          <EmptyState
            icon={<Lock size={26} aria-hidden="true" />}
            title="You don't have access to this page"
            hint="Ask your admin to give you Hotels access."
          />
        </section>
      </div>
    </div>
  );
};

export default HotelAccessGate;
