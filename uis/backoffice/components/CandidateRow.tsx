import Link from "next/link";
import type { Candidate } from "@/types";
import { getStatusColor, getStageColor } from "@/lib/colors";

interface StatusLabelMap {
  value: string;
  label: string;
}

interface CandidateRowProps {
  candidate: Candidate;
  statusOptions?: StatusLabelMap[];
  stageOptions?: StatusLabelMap[];
}

export function CandidateRow({
  candidate,
  statusOptions,
  stageOptions,
}: CandidateRowProps) {
  const statusLabel = statusOptions?.find((o) => o.value === candidate.status)?.label ?? candidate.status;
  const stageLabel = stageOptions?.find((o) => o.value === candidate.stage)?.label ?? candidate.stage;
  const sc = getStatusColor(candidate.status);
  const tgc = getStageColor(candidate.stage);

  return (
    <Link href={`/talent-pipeline-tracker/candidates/${candidate.id}`} className="no-underline text-inherit">
      <div
        className="card flex justify-between items-center mb-3 cursor-pointer transition-shadow duration-150 hover:shadow-md"
      >
        <div>
          <div className="font-semibold mb-1">
            {candidate.full_name}
          </div>
          <div className="text-sm text-slate-500">
            {candidate.position}
          </div>
        </div>

        <div className="flex gap-3 items-center">
          <span
            className="badge"
            style={{ background: sc.bg, color: sc.text }}
          >
            {statusLabel}
          </span>
          <span
            className="badge"
            style={{ background: tgc.bg, color: tgc.text }}
          >
            {stageLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
