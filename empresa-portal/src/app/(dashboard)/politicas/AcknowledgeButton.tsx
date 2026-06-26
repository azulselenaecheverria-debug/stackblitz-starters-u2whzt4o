"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";

export default function AcknowledgeButton({
  policyId,
  userId,
}: {
  policyId: string;
  userId: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleAck() {
    setLoading(true);
    await supabase.from("policy_acknowledgments").insert({
      policy_id: policyId,
      user_id: userId,
    });
    router.refresh();
  }

  return (
    <button
      onClick={handleAck}
      disabled={loading}
      className="inline-flex items-center gap-1.5 text-sm text-white bg-brand-600 hover:bg-brand-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
    >
      <Clock className="w-3.5 h-3.5" />
      {loading ? "Firmando..." : "Firmar"}
    </button>
  );
}
