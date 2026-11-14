"use client";

import { useEffect } from "react";
import { analytics } from "@/lib/analytics";

/** Fires the GA4 generate_lead event once, after cookie consent is granted. */
export function LeadPing({ formType }: { formType: string }) {
  useEffect(() => {
    analytics.generateLead(formType);
  }, [formType]);
  return null;
}
