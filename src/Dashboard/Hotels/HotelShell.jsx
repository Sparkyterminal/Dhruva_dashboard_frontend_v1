import React from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/Components/AdminKit";
import { PageHero } from "@/Components/PageKit";
import "./Hotels.css";

/** Page frame shared by the Hotels screens. `actions` sit on the right of the header. */
export const HotelShell = ({ title, subtitle, backTo = "/user", backLabel, actions, children }) => {
  const navigate = useNavigate();
  return (
    <div className="pk-page">
      <div className="pk-wrap">
        <PageHero
          eyebrow="Hotels"
          title={title}
          subtitle={subtitle}
          onBack={() => navigate(backTo)}
          backLabel={backLabel}
        >
          {actions}
        </PageHero>
        {children}
      </div>
      <Toaster />
    </div>
  );
};

export const Loading = () => (
  <div className="ht-state" role="status">
    <Loader2 size={24} className="ht-spin" aria-hidden="true" />
    <span>Loading…</span>
  </div>
);

export const LoadError = ({ message, onRetry }) => (
  <div className="ht-state" role="alert">
    <p>{message}</p>
    <button type="button" className="pk-btn" onClick={onRetry}>
      Try again
    </button>
  </div>
);
