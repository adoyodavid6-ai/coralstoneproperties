"use client";

import { useAdmin } from "@/lib/admin/AdminStore";
import { Avatar } from "@/components/ui/Avatar";
import { VerifiedStrip } from "@/components/ui/VerifiedBadge";
import { Panel } from "@/components/admin/ui";

export default function AdminAgents() {
  const { agents, properties } = useAdmin();

  const listingCount = (agentId: string) => properties.filter((p) => p.agent.id === agentId).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-primary">Agents &amp; agencies</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Badges come from completed verification records and can&apos;t be switched on here.
        </p>
      </div>

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-soft">
              <tr>
                <th className="px-3 py-3 font-medium">Agent</th>
                <th className="px-3 py-3 font-medium">Verification</th>
                <th className="px-3 py-3 font-medium">Listings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {agents.map((a) => (
                <tr key={a.id} className="hover:bg-surface-muted/50">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                        <Avatar name={a.name} src={a.avatarUrl} sizes="40px" />
                      </span>
                      <span>
                        <span className="block font-medium text-primary">{a.name}</span>
                        <span className="block text-xs text-ink-soft">{a.agency}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <VerifiedStrip badges={a.verified} size="sm" />
                  </td>
                  <td className="px-3 py-3">
                    <span className="figure text-primary">{listingCount(a.id)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
