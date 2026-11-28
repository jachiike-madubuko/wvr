import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";
import { withAnonDb } from "@/lib/db";
import { hashStudentToken } from "@/lib/security/path-tokens";
import type {
  PackId,
  StudentSwitchState,
  SwitchRequest,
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

    const rosterRes = await client.query<{ roster: StudentRosterItem[] | null }>(
      `SELECT public.open_student_path_roster($1) AS roster`,
      [tokenHash],
    );

    const collectiblesRes = await client.query<{
      collectibles: Record<string, StudentCollectiblesBundle> | null;
    }>(`SELECT public.get_student_collectibles($1, NULL) AS collectibles`, [
      tokenHash,
    ]);

    const switchRes = await client.query<{
      requests: Record<string, StudentSwitchState> | null;
    }>(`SELECT public.get_student_switch_requests($1) AS requests`, [
      tokenHash,
    ]);

    return {
      variationId: pathData.variationId,
      payload: pathData.payload ?? {},
      progress: pathData.progress ?? {},
      roster: Array.isArray(rosterRes.rows[0]?.roster)
        ? rosterRes.rows[0]!.roster
        : [],
      collectiblesByStudent: collectiblesRes.rows[0]?.collectibles ?? {},
      switchRequestsByStudent: switchRes.rows[0]?.requests ?? {},
    };
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveStudentPathSession(args: {
  plainToken: string;
  studentId: string;
  progress: unknown;
}): Promise<Record<string, unknown> | null> {
  const trimmed = args.plainToken.trim();
  if (!trimmed || !UUID_RE.test(args.studentId)) return null;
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
  if (!trimmed || !UUID_RE.test(args.studentId)) return null;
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
  if (!trimmed || !UUID_RE.test(args.studentId)) return null;
  const tokenHash = hashStudentToken(trimmed);

  return withAnonDb(async (client) => {
    const res = await client.query<{ req: SwitchRequest | null }>(
      `SELECT public.submit_forced_switch_pick($1, $2::uuid, $3) AS req`,
      [tokenHash, args.studentId, args.toPackId],
    );
    return res.rows[0]?.req ?? null;
  });
}
