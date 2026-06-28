"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminGetPendingVerifications, adminApproveVerification, adminRejectVerification } from "@/lib/api";
import Image from "next/image";
import { CheckCircle, XCircle, ExternalLink, ShieldCheck, Users, Video, TrendingUp } from "lucide-react";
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
    <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:"rgba(83,252,24,0.1)"}}>
          <ShieldCheck size={20} style={{color:"#53FC18"}} />
        </div>
        <div>
          <h1 className="text-xl font-black text-yt-text">Admin Panel</h1>
          <p className="text-sm text-yt-sub">Manage creator verifications and platform settings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { icon: <Users size={16} />, label: "Pending Reviews", value: data?.length ?? "—" },
          { icon: <Video size={16} />, label: "Total Videos", value: "7" },
          { icon: <TrendingUp size={16} />, label: "Platform Status", value: "Live" },
        ].map(({ icon, label, value }) => (
          <div key={label} className="rounded-xl p-4" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
            <div className="flex items-center gap-2 text-yt-sub text-xs mb-2" style={{color:"#53FC18"}}>{icon} <span className="text-yt-sub">{label}</span></div>
            <p className="text-xl font-black text-yt-text">{String(value)}</p>
          </div>
        ))}
      </div>

      <h2 className="text-base font-bold text-yt-text mb-4 flex items-center gap-2">
        <CheckCircle size={15} style={{color:"#53FC18"}} /> Pending Verification Requests
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl animate-pulse" style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)"}} />
          ))}
        </div>
      ) : !data?.length ? (
        <div className="text-center py-16 rounded-2xl" style={{background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)"}}>
          <CheckCircle size={40} className="mx-auto mb-3 text-yt-faint" />
          <p className="text-yt-sub">No pending verifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.map((req: any) => (
            <div key={req.id} className="flex items-center gap-4 p-4 rounded-xl transition-all" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
              {req.avatar ? (
                <Image src={req.avatar} alt={`${req.display_name} avatar`} width={44} height={44} className="rounded-full shrink-0 w-11 h-11 object-cover" />
              ) : (
                <div className="w-11 h-11 rounded-full flex items-center justify-center font-black text-black shrink-0" style={{background:"linear-gradient(135deg,#53FC18,#2d8a0e)"}}>
                  {req.display_name?.[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-semibold text-yt-text">{req.display_name}</p>
                  <span className="text-xs text-yt-faint">@{req.username}</span>
                </div>
                <p className="text-sm text-yt-sub truncate">{req.bio}</p>
                <div className="flex items-center gap-3 mt-1">
                  {req.kick_url && (
                    <a href={req.kick_url} target="_blank" rel="noopener noreferrer"
                      className="text-xs flex items-center gap-1 hover:underline" style={{color:"#53FC18"}}>
                      <ExternalLink size={11} /> Kick
                    </a>
                  )}
                  {req.video_count !== undefined && (
                    <span className="text-xs text-yt-faint">{req.video_count} videos uploaded</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => approveMut.mutate(req.id)}
                  disabled={approveMut.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                  style={{background:"rgba(83,252,24,0.1)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.3)"}}
                >
                  <CheckCircle size={14} /> Approve
                </button>
                <button
                  onClick={() => rejectMut.mutate(req.id)}
                  disabled={rejectMut.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                  style={{background:"rgba(239,68,68,0.1)", color:"#f87171", border:"1px solid rgba(239,68,68,0.3)"}}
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
