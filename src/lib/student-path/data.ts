import type { BuilderDirective } from "@/domain/builder/types";
import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";
import { withAnonDb } from "@/lib/db";
import { hashStudentToken } from "@/lib/security/path-tokens";
import {
  isValidUuid,
  type PackId,
  type StudentSwitchState,
  type SwitchRequest,
} from "@/lib/switch-requests/model";
import type { RawPathPayload } from "./deck";

export type StudentRosterItem = {
  id: string;
  firstName: string;
};

export type StudentCollectiblesBundle = {
  packId: string;
  topInterests?: PackId[];
  credits?: number;
  items: StudentCollectibleRecord[];
};

export type OpenStudentPathResult = {
  variationId: string;
  payload: RawPathPayload;
  progress: {
    completedBlockIds?: string[];
    blockMs?: Record<string, number>;
  };
  roster: StudentRosterItem[];
  collectiblesByStudent: Record<string, StudentCollectiblesBundle>;
  switchRequestsByStudent: Record<string, StudentSwitchState>;
  builderDirectives: BuilderDirective[];
};

export async function openStudentPath(
  plainToken: string,
): Promise<OpenStudentPathResult | null> {
  const trimmed = plainToken.trim();
  if (!trimmed) return null;
  const tokenHash = hashStudentToken(trimmed);

  return withAnonDb(async (client) => {
    const pathRes = await client.query<{
      data: {
        variationId: string;
        payload: RawPathPayload;
        progress: { completedBlockIds?: string[]; blockMs?: Record<string, number> };
      } | null;
    }>(`SELECT public.open_student_path($1) AS data`, [tokenHash]);
    const pathData = pathRes.rows[0]?.data;
    if (!pathData) return null;

    const bundleRes = await client.query<{
      roster: StudentRosterItem[] | null;
      collectibles: Record<string, StudentCollectiblesBundle> | null;
      requests: Record<string, StudentSwitchState> | null;
      directives: BuilderDirective[] | null;
    }>(
      `SELECT
         public.open_student_path_roster($1) AS roster,
         public.get_student_collectibles($1, NULL) AS collectibles,
         public.get_student_switch_requests($1) AS requests,
         public.get_student_builder_directives($1) AS directives`,
      [tokenHash],
    );
    const bundle = bundleRes.rows[0];

    return {
      variationId: pathData.variationId,
      payload: pathData.payload ?? {},
      progress: pathData.progress ?? {},
      roster: Array.isArray(bundle?.roster) ? bundle.roster : [],
      collectiblesByStudent: bundle?.collectibles ?? {},
      switchRequestsByStudent: bundle?.requests ?? {},
      builderDirectives: Array.isArray(bundle?.directives)
        ? bundle.directives
        : [],
    };
  });
}

export async function saveStudentPathSession(args: {
  plainToken: string;
  studentId: string;
  progress: unknown;
}): Promise<Record<string, unknown> | null> {
  const trimmed = args.plainToken.trim();
  if (!trimmed || !isValidUuid(args.studentId)) return null;
  const tokenHash = hashStudentToken(trimmed);

  return withAnonDb(async (client) => {
    const res = await client.query<{ progress: Record<string, unknown> | null }>(
      `SELECT public.save_student_path_session($1, $2::uuid, $3::jsonb) AS progress`,
      [tokenHash, args.studentId, JSON.stringify(args.progress)],
    );
    return res.rows[0]?.progress ?? null;
  });
}

export async function submitStudentSwitchRequest(args: {
  plainToken: string;
  studentId: string;
  toPackId: PackId;
}): Promise<SwitchRequest | null> {
  const trimmed = args.plainToken.trim();
  if (!trimmed || !isValidUuid(args.studentId)) return null;
  const tokenHash = hashStudentToken(trimmed);

  return withAnonDb(async (client) => {
    const res = await client.query<{ req: SwitchRequest | null }>(
      `SELECT public.submit_student_switch_request($1, $2::uuid, $3) AS req`,
      [tokenHash, args.studentId, args.toPackId],
    );
    return res.rows[0]?.req ?? null;
  });
}

export async function submitForcedSwitchPick(args: {
  plainToken: string;
  studentId: string;
  toPackId: PackId;
}): Promise<SwitchRequest | null> {
  const trimmed = args.plainToken.trim();
  if (!trimmed || !isValidUuid(args.studentId)) return null;
  const tokenHash = hashStudentToken(trimmed);

  return withAnonDb(async (client) => {
    const res = await client.query<{ req: SwitchRequest | null }>(
      `SELECT public.submit_forced_switch_pick($1, $2::uuid, $3) AS req`,
      [tokenHash, args.studentId, args.toPackId],
    );
    return res.rows[0]?.req ?? null;
  });
}
