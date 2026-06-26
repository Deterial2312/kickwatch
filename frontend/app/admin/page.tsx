"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminGetPendingVerifications, adminApproveVerification, adminRejectVerification } from "@/lib/api";
import Image from "next/image";
import { CheckCircle, XCircle, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-verifications"],
    queryFn: adminGetPendingVerifications,
  });

  const approveMut = useMutation({
    mutationFn: adminApproveVerification,
    onSuccess: () => { toast.success("Approved!"); qc.invalidateQueries({ queryKey: ["admin-verifications"] }); },
  });

  const rejectMut = useMutation({
    mutationFn: adminRejectVerification,
    onSuccess: () => { toast.success("Rejected"); qc.invalidateQueries({ queryKey: ["admin-verifications"] }); },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-black mb-2">Admin Panel</h1>
      <p className="text-brand-muted text-sm mb-8">Manage verified creator applications</p>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-brand-surface rounded-xl animate-pulse border border-brand-border" />
          ))}
        </div>
      ) : !data?.length ? (
        <div className="text-center py-16 text-brand-muted">
          <CheckCircle size={40} className="mx-auto mb-3 opacity-30" />
          <p>No pending verifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.map((req: any) => (
            <div key={req.id} className="flex items-center gap-4 p-4 bg-brand-surface border border-brand-border rounded-xl">
              {req.avatar && (
                <Image src={req.avatar} alt="" width={44} height={44} className="rounded-full shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{req.display_name}</p>
                  <span className="text-xs text-brand-muted">@{req.username}</span>
                </div>
                <p className="text-sm text-brand-muted truncate">{req.bio}</p>
                <div className="flex items-center gap-3 mt-1">
                  {req.kick_url && (
                    <a href={req.kick_url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-green flex items-center gap-1 hover:underline">
                      <ExternalLink size={11} /> Kick
                    </a>
                  )}
                  <span className="text-xs text-brand-muted">{req.video_count} videos uploaded</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => approveMut.mutate(req.id)}
                  disabled={approveMut.isPending}
                  className="flex items-center gap-1 px-3 py-1.5 bg-brand-green/10 text-brand-green border border-brand-green/30 rounded-lg text-sm font-medium hover:bg-brand-green/20 transition-colors disabled:opacity-50"
                >
                  <CheckCircle size={14} /> Approve
                </button>
                <button
                  onClick={() => rejectMut.mutate(req.id)}
                  disabled={rejectMut.isPending}
                  className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
                >
                  <XCircle size={14} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
