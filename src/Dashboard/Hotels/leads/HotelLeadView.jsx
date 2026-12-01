import React from "react";
import { Drawer } from "@/Components/FormKit";
import "@/Dashboard/Marketting/ClientLeadsTrack/TrackLeads.css";
import { formatDay } from "../calendar/calendarDates";
import { formatINR, statusTone } from "./leadRules";

const Detail = ({ label, value, wide }) => (
  <div className={`tl-detail${wide ? " is-wide" : ""}`}>
    <dt>{label}</dt>
    <dd>{value || "—"}</dd>
  </div>
);

/** Read-only view of one hotel lead. */
const HotelLeadView = ({ lead, onClose }) => (
  <Drawer open onClose={onClose} title="Lead details" width={500}>
    <div className="tl-view-head">
      <div className="pk-pills">
        <span className={`pk-pill ${statusTone(lead.status)}`}>{lead.status}</span>
        {lead.converted ? <span className="pk-pill is-blue">Converted</span> : null}
      </div>
      <p className="tl-view-budget">{formatINR(lead.estimatedBudget)}</p>
      <p className="tl-view-sub">Estimated budget</p>
    </div>
    <dl className="tl-details">
      <Detail label="Hotel" value={lead.hotel?.name} />
      <Detail label="Assigned to" value={lead.assignedTo?.name || "Unassigned"} />
      <Detail label="Start date" value={formatDay(lead.startDate)} />
      <Detail label="End date" value={formatDay(lead.endDate)} />
      <Detail label="Client details" value={lead.clientDetails} wide />
      <Detail label="Event type details" value={lead.eventTypeDetails} wide />
      <Detail label="Notes" value={lead.notes} wide />
      <Detail label="Added by" value={lead.createdBy?.name} wide />
    </dl>
  </Drawer>
);

export default HotelLeadView;
