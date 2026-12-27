import { createHash } from 'node:crypto';
import express, { Router } from 'express';
import { z } from 'zod';
import type { PoolClient } from 'pg';
import { pool } from '../db/pool.js';

export const profileRouter = Router();

const sections = [
  'skills',
  'experiences',
  'internships',
  'projects',
  'education',
  'achievements',
  'certifications',
  'additional',
] as const;
const sectionSchema = z.enum(sections);
const verificationSchema = z.enum([
  'extracted',
  'user_confirmed',
  'evidence_supported',
]);
type Section = (typeof sections)[number];
type Verification = z.infer<typeof verificationSchema>;
type ProfileData = Record<string, unknown>;

const dataSchemas: Record<Section, z.ZodType<ProfileData>> = {
  skills: z.object({ name: z.string().trim().min(1).max(200) }).passthrough(),
  experiences: z
    .object({ title: z.string().trim().min(1).max(200) })
    .passthrough(),
  internships: z
    .object({ title: z.string().trim().min(1).max(200) })
    .passthrough(),
  projects: z
    .object({ title: z.string().trim().min(1).max(200) })
    .passthrough(),
  education: z
    .object({ institution: z.string().trim().min(1).max(200) })
    .passthrough(),
  achievements: z
    .object({ title: z.string().trim().min(1).max(200) })
    .passthrough(),
  certifications: z
    .object({ name: z.string().trim().min(1).max(200) })
    .passthrough(),
  additional: z
    .object({ title: z.string().trim().min(1).max(200) })
    .passthrough(),
};

function validateRecord(
  section: Section,
  data: unknown,
): ProfileData | undefined {
  const parsed = dataSchemas[section].safeParse(data);
  return parsed.success ? parsed.data : undefined;
}

const proposalItemSchema = z.object({
  section: sectionSchema,
  action: z.enum(['add', 'update', 'delete']),
  recordId: z.string().uuid().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  verificationState: verificationSchema.default('user_confirmed'),
  supportingRecordId: z.string().uuid().optional(),
});

async function sourceOwned(
  client: PoolClient,
  sourceId: string,
  userId: string,
) {
  const result = await client.query(
    'SELECT id FROM profile_sources WHERE id = $1 AND user_id = $2',
    [sourceId, userId],
  );
  return result.rowCount === 1;
}

async function createProposal(input: {
  userId: string;
  sourceType: 'manual' | 'resume_upload' | 'natural_language';
  requestText?: string;
  sourceId?: string;
  clarification?: string;
  items: Array<z.infer<typeof proposalItemSchema>>;
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (
      input.sourceId &&
      !(await sourceOwned(client, input.sourceId, input.userId))
    ) {
      await client.query('ROLLBACK');
      return { error: 'source_not_found' as const };
    }
    const sourceId =
      input.sourceId ??
      (
        await client.query<{ id: string }>(
          `INSERT INTO profile_sources (user_id, source_type, extracted_text)
       VALUES ($1, $2, $3) RETURNING id`,
          [input.userId, input.sourceType, input.requestText ?? null],
        )
      ).rows[0].id;
    const proposal = await client.query<{ id: string }>(
      `INSERT INTO profile_proposals (user_id, source_id, source_type, request_text, status, clarification)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        input.userId,
        sourceId,
        input.sourceType,
        input.requestText ?? null,
        input.clarification ? 'needs_clarification' : 'pending',
        input.clarification ?? null,
      ],
    );
    for (const item of input.items) {
      let originalData: ProfileData | null = null;
      if (item.action !== 'add') {
        if (!item.recordId) {
          await client.query('ROLLBACK');
          return { error: 'record_id_required' as const };
        }
        const record = await client.query<{
          section: Section;
          data: ProfileData;
        }>(
          `SELECT section, data FROM profile_records
           WHERE id = $1 AND user_id = $2 AND deleted_profile_version IS NULL FOR SHARE`,
          [item.recordId, input.userId],
        );
        if (!record.rows[0] || record.rows[0].section !== item.section) {
          await client.query('ROLLBACK');
          return { error: 'record_not_found' as const };
        }
        originalData = record.rows[0].data;
      }
      if (
        item.action !== 'delete' &&
        !validateRecord(item.section, item.data)
      ) {
        await client.query('ROLLBACK');
        return { error: 'invalid_profile_record' as const };
      }
      if (
        item.verificationState === 'evidence_supported' &&
        !item.supportingRecordId
      ) {
        await client.query('ROLLBACK');
        return { error: 'supporting_record_required' as const };
      }
      if (item.supportingRecordId) {
        const supportingRecord = await client.query(
          `SELECT id FROM profile_records
           WHERE id = $1 AND user_id = $2 AND deleted_profile_version IS NULL`,
          [item.supportingRecordId, input.userId],
        );
        if (!supportingRecord.rowCount) {
          await client.query('ROLLBACK');
          return { error: 'supporting_record_not_found' as const };
        }
      }
      await client.query(
        `INSERT INTO profile_proposal_items
          (proposal_id, section, action, record_id, original_data, proposed_data, verification_state, supporting_record_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          proposal.rows[0].id,
          item.section,
          item.action,
          item.recordId ?? null,
          originalData,
          item.action === 'delete' ? null : item.data,
          item.verificationState,
          item.supportingRecordId ?? null,
        ],
      );
    }
    await client.query(
      `INSERT INTO profile_audit_events (user_id, proposal_id, event_type, metadata)
       VALUES ($1, $2, 'proposal_created', $3)`,
      [
        input.userId,
        proposal.rows[0].id,
        { sourceType: input.sourceType, itemCount: input.items.length },
      ],
    );
    await client.query('COMMIT');
    return { id: proposal.rows[0].id };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function applyApprovedItems(
  client: PoolClient,
  userId: string,
  proposalId: string,
  itemIds?: string[],
) {
  await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId]);
  const versionResult = await client.query<{ next_version: number }>(
    'SELECT COALESCE(MAX(version), 0) + 1 AS next_version FROM profile_versions WHERE user_id = $1',
    [userId],
  );
  const version = Number(versionResult.rows[0].next_version);
  const items = await client.query<{
    id: string;
    section: Section;
    action: 'add' | 'update' | 'delete';
    record_id: string | null;
    proposed_data: ProfileData | null;
    verification_state: Verification;
    supporting_record_id: string | null;
  }>(
    `SELECT id, section, action, record_id, proposed_data, verification_state, supporting_record_id
     FROM profile_proposal_items
     WHERE proposal_id = $1 AND status = 'pending'
       AND ($2::uuid[] IS NULL OR id = ANY($2::uuid[]))
     ORDER BY created_at, id FOR UPDATE`,
    [proposalId, itemIds?.length ? itemIds : null],
  );
  if (!items.rows.length) return { error: 'no_pending_items' as const };

  for (const item of items.rows) {
    if (item.verification_state === 'evidence_supported') {
      const support = await client.query(
        `SELECT id FROM profile_records
         WHERE id = $1 AND user_id = $2 AND deleted_profile_version IS NULL`,
        [item.supporting_record_id, userId],
      );
      if (!support.rowCount)
        return { error: 'supporting_record_not_found' as const };
    }
    if (item.action === 'add') {
      if (
        !item.proposed_data ||
        !validateRecord(item.section, item.proposed_data)
      )
        return { error: 'invalid_profile_record' as const };
      const source = await client.query<{ source_id: string | null }>(
        'SELECT source_id FROM profile_proposals WHERE id = $1 AND user_id = $2',
        [proposalId, userId],
      );
      await client.query(
        `INSERT INTO profile_records
          (user_id, section, data, source_id, verification_state, supporting_record_id, created_profile_version, updated_profile_version)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)`,
        [
          userId,
          item.section,
          item.proposed_data,
          source.rows[0]?.source_id ?? null,
          item.verification_state === 'extracted'
            ? 'user_confirmed'
            : item.verification_state,
          item.supporting_record_id,
          version,
        ],
      );
    } else {
      if (!item.record_id) return { error: 'record_not_found' as const };
      const existing = await client.query(
        `SELECT id FROM profile_records
         WHERE id = $1 AND user_id = $2 AND section = $3 AND deleted_profile_version IS NULL FOR UPDATE`,
        [item.record_id, userId, item.section],
      );
      if (!existing.rowCount) return { error: 'record_not_found' as const };
      if (item.action === 'delete') {
        await client.query(
          `UPDATE profile_records SET deleted_profile_version = $1, updated_profile_version = $1, updated_at = now()
           WHERE id = $2 AND user_id = $3`,
          [version, item.record_id, userId],
        );
      } else {
        if (
          !item.proposed_data ||
          !validateRecord(item.section, item.proposed_data)
        )
          return { error: 'invalid_profile_record' as const };
        await client.query(
          `UPDATE profile_records SET data = $1, verification_state = $2, supporting_record_id = $3,
             source_id = COALESCE((SELECT source_id FROM profile_proposals WHERE id = $4 AND user_id = $6), source_id),
             updated_profile_version = $5, updated_at = now()
           WHERE id = $7 AND user_id = $8`,
          [
            item.proposed_data,
            item.verification_state === 'extracted'
              ? 'user_confirmed'
              : item.verification_state,
            item.supporting_record_id,
            proposalId,
            version,
            userId,
            item.record_id,
            userId,
          ],
        );
      }
    }
    await client.query(
      "UPDATE profile_proposal_items SET status = 'approved' WHERE id = $1",
      [item.id],
    );
  }
  const records = await client.query(
    `SELECT id, section, data, source_id, verification_state, supporting_record_id,
            created_profile_version, updated_profile_version, used_in_resume_versions
     FROM profile_records WHERE user_id = $1 AND deleted_profile_version IS NULL
     ORDER BY section, created_at, id`,
    [userId],
  );
  const snapshot = { version, records: records.rows };
  await client.query(
    `INSERT INTO profile_versions (user_id, version, snapshot, change_summary)
     VALUES ($1, $2, $3, $4)`,
    [
      userId,
      version,
      snapshot,
      `Approved ${items.rows.length} profile change(s)`,
    ],
  );
  const remaining = await client.query<{ count: string }>(
    "SELECT count(*) FROM profile_proposal_items WHERE proposal_id = $1 AND status = 'pending'",
    [proposalId],
  );
  const approved = await client.query<{ count: string }>(
    "SELECT count(*) FROM profile_proposal_items WHERE proposal_id = $1 AND status = 'approved'",
    [proposalId],
  );
  await client.query(
    `UPDATE profile_proposals SET status = CASE WHEN $2::int > 0 THEN 'partially_approved' ELSE 'approved' END,
       resolved_at = CASE WHEN $2::int > 0 THEN NULL ELSE now() END
     WHERE id = $1`,
    [proposalId, Number(remaining.rows[0].count)],
  );
  await client.query(
    `INSERT INTO profile_audit_events (user_id, proposal_id, profile_version, event_type, metadata)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      userId,
      proposalId,
      version,
      Number(approved.rows[0].count) === items.rows.length
        ? 'proposal_batch_approved'
        : 'proposal_item_approved',
      { approvedCount: items.rows.length },
    ],
  );
  return { version, approvedCount: items.rows.length };
}

profileRouter.get('/', async (request, response, next) => {
  try {
    const [records, version] = await Promise.all([
      pool.query(
        `SELECT record.id, record.section, record.data, record.source_id AS "sourceId", source.source_type AS "sourceType",
                record.verification_state AS "verificationState",
                record.supporting_record_id AS "supportingRecordId", record.created_profile_version AS "createdVersion",
                record.updated_profile_version AS "updatedVersion", record.used_in_resume_versions AS "resumeVersions",
                record.created_at AS "createdAt", record.updated_at AS "updatedAt"
         FROM profile_records AS record LEFT JOIN profile_sources AS source ON source.id = record.source_id
         WHERE record.user_id = $1 AND record.deleted_profile_version IS NULL
         ORDER BY record.section, record.created_at, record.id`,
        [request.user!.id],
      ),
      pool.query<{ version: number }>(
        'SELECT COALESCE(MAX(version), 0) AS version FROM profile_versions WHERE user_id = $1',
        [request.user!.id],
      ),
    ]);
    response.json({
      version: Number(version.rows[0].version),
      records: records.rows,
    });
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/versions', async (request, response, next) => {
  try {
    const result = await pool.query(
      `SELECT version, snapshot, change_summary AS "changeSummary", created_at AS "createdAt"
       FROM profile_versions WHERE user_id = $1 ORDER BY version DESC LIMIT 100`,
      [request.user!.id],
    );
    response.json({ versions: result.rows });
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/proposals', async (request, response, next) => {
  try {
    const proposals = await pool.query(
      `SELECT id, source_type AS "sourceType", request_text AS "requestText", status,
              clarification, created_at AS "createdAt"
       FROM profile_proposals WHERE user_id = $1 AND status IN ('pending', 'needs_clarification', 'partially_approved')
       ORDER BY created_at DESC LIMIT 100`,
      [request.user!.id],
    );
    const ids = proposals.rows.map((proposal) => proposal.id);
    const items = ids.length
      ? await pool.query(
          `SELECT id, proposal_id AS "proposalId", section, action, record_id AS "recordId",
                  original_data AS "originalData", proposed_data AS "proposedData",
                  verification_state AS "verificationState", status, clarification
           FROM profile_proposal_items WHERE proposal_id = ANY($1::uuid[])
           ORDER BY created_at, id`,
          [ids],
        )
      : { rows: [] };
    response.json({
      proposals: proposals.rows.map((proposal) => ({
        ...proposal,
        items: items.rows.filter((item) => item.proposalId === proposal.id),
      })),
    });
  } catch (error) {
    next(error);
  }
});

profileRouter.post('/proposals', async (request, response, next) => {
  const parsed = z
    .object({
      items: z.array(proposalItemSchema).min(1).max(50),
    })
    .safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({ error: 'invalid_proposal' });
  try {
    const result = await createProposal({
      userId: request.user!.id,
      sourceType: 'manual',
      items: parsed.data.items,
    });
    if ('error' in result)
      return response.status(400).json({ error: result.error });
    response.status(201).json({ proposalId: result.id });
  } catch (error) {
    next(error);
  }
});

profileRouter.post(
  '/proposals/natural-language',
  async (request, response, next) => {
    const parsed = z
      .object({ text: z.string().trim().min(1).max(10000) })
      .safeParse(request.body);
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_update_text' });
    const text = parsed.data.text;
    let item: z.infer<typeof proposalItemSchema> | undefined;
    let clarification: string | undefined;
    const skill = text.match(
      /^(?:please\s+)?(?:add|include)\s+(?:a\s+)?skill\s*:\s*(.+)$/i,
    );
    const project = text.match(
      /^(?:please\s+)?(?:add|include)\s+(?:a\s+)?project\s*:\s*([^\n—-]+?)(?:\s*[—-]\s*(.+))?$/i,
    );
    if (skill?.[1]?.trim()) {
      item = {
        section: 'skills',
        action: 'add',
        data: { name: skill[1].trim() },
        verificationState: 'user_confirmed',
      };
    } else if (project?.[1]?.trim()) {
      item = {
        section: 'projects',
        action: 'add',
        data: {
          title: project[1].trim(),
          description: project[2]?.trim() ?? '',
        },
        verificationState: 'user_confirmed',
      };
    } else {
      clarification =
        'I could not identify one unambiguous skill or project to add. Choose the profile section and clarify the exact record before creating a proposal.';
    }
    try {
      const source = await pool.query<{ id: string }>(
        `INSERT INTO profile_sources (user_id, source_type, extracted_text)
       VALUES ($1, 'natural_language', $2) RETURNING id`,
        [request.user!.id, text],
      );
      const result = await createProposal({
        userId: request.user!.id,
        sourceType: 'natural_language',
        requestText: text,
        sourceId: source.rows[0].id,
        clarification,
        items: item ? [item] : [],
      });
      if ('error' in result)
        return response.status(400).json({ error: result.error });
      response
        .status(201)
        .json({ proposalId: result.id, clarification: clarification ?? null });
    } catch (error) {
      next(error);
    }
  },
);

profileRouter.post(
  '/resume-import',
  express.raw({
    type: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/markdown',
      'application/octet-stream',
    ],
    limit: '10mb',
  }),
  async (request, response, next) => {
    const body = request.body;
    if (
      !Buffer.isBuffer(body) ||
      body.length < 1 ||
      body.length > 10 * 1024 * 1024
    )
      return response.status(400).json({ error: 'invalid_resume_file' });
    const filename = (request.get('x-file-name') ?? '')
      .replace(/[\\/\0-\r\n]/g, '')
      .slice(0, 180);
    const retainedOriginal = request.get('x-retain-original') === 'true';
    if (!filename || !/\.(pdf|docx|txt|md)$/i.test(filename))
      return response.status(415).json({ error: 'unsupported_resume_file' });
    try {
      const extractResponse = await fetch(
        `${process.env.AI_SERVICE_URL ?? 'http://ai:8000'}/v1/resume/extract`,
        {
          method: 'POST',
          headers: {
            'content-type':
              request.get('content-type') ?? 'application/octet-stream',
            'x-file-name': encodeURIComponent(filename),
          },
          body,
        },
      );
      if (!extractResponse.ok)
        return response
          .status(extractResponse.status)
          .json({ error: 'resume_extraction_failed' });
      const extraction = z
        .object({
          text: z.string().min(1).max(150000),
          records: z
            .array(
              z.object({
                section: sectionSchema,
                data: z.record(z.string(), z.unknown()),
              }),
            )
            .max(50),
        })
        .safeParse(await extractResponse.json());
      if (!extraction.success)
        return response
          .status(422)
          .json({ error: 'resume_extraction_invalid' });
      const source = await pool.query<{ id: string }>(
        `INSERT INTO profile_sources
        (user_id, source_type, original_filename, media_type, content_sha256, original_file, extracted_text, retained_original)
       VALUES ($1, 'resume_upload', $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          request.user!.id,
          filename,
          request.get('content-type') ?? 'application/octet-stream',
          createHash('sha256').update(body).digest('hex'),
          retainedOriginal ? body : null,
          extraction.data.text,
          retainedOriginal,
        ],
      );
      const items = extraction.data.records.map((record) => ({
        section: record.section,
        action: 'add' as const,
        data: record.data,
        verificationState: 'extracted' as const,
      }));
      const result = await createProposal({
        userId: request.user!.id,
        sourceType: 'resume_upload',
        sourceId: source.rows[0].id,
        requestText: `Resume import: ${filename}`,
        items,
      });
      if ('error' in result)
        return response.status(400).json({ error: result.error });
      response.status(201).json({
        sourceId: source.rows[0].id,
        proposalId: result.id,
        extractedCount: items.length,
      });
    } catch (error) {
      next(error);
    }
  },
);

profileRouter.patch(
  '/proposals/:proposalId/items/:itemId',
  async (request, response, next) => {
    const parsed = z
      .object({
        data: z.record(z.string(), z.unknown()).optional(),
        verificationState: verificationSchema.optional(),
        supportingRecordId: z.string().uuid().nullable().optional(),
      })
      .safeParse(request.body);
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_proposal_item' });
    try {
      const item = await pool.query<{ section: Section; action: string }>(
        `SELECT i.section, i.action FROM profile_proposal_items i
       JOIN profile_proposals p ON p.id = i.proposal_id
       WHERE p.id = $1 AND p.user_id = $2 AND i.id = $3 AND i.status = 'pending'`,
        [request.params.proposalId, request.user!.id, request.params.itemId],
      );
      if (!item.rows[0])
        return response.status(404).json({ error: 'proposal_item_not_found' });
      if (
        parsed.data.data &&
        !validateRecord(item.rows[0].section, parsed.data.data)
      )
        return response.status(400).json({ error: 'invalid_profile_record' });
      const state = parsed.data.verificationState;
      if (state === 'evidence_supported' && !parsed.data.supportingRecordId)
        return response
          .status(400)
          .json({ error: 'supporting_record_required' });
      if (parsed.data.supportingRecordId) {
        const support = await pool.query(
          'SELECT id FROM profile_records WHERE id = $1 AND user_id = $2 AND deleted_profile_version IS NULL',
          [parsed.data.supportingRecordId, request.user!.id],
        );
        if (!support.rowCount)
          return response
            .status(400)
            .json({ error: 'supporting_record_not_found' });
      }
      const result = await pool.query(
        `UPDATE profile_proposal_items SET
         proposed_data = COALESCE($1, proposed_data),
         verification_state = COALESCE($2, verification_state),
         supporting_record_id = CASE WHEN $4::boolean THEN $3::uuid ELSE supporting_record_id END,
         clarification = NULL
       WHERE proposal_id = $5 AND id = $6 RETURNING id`,
        [
          parsed.data.data ?? null,
          state ?? null,
          parsed.data.supportingRecordId ?? null,
          parsed.data.verificationState !== undefined,
          request.params.proposalId,
          request.params.itemId,
        ],
      );
      if (!result.rowCount)
        return response.status(404).json({ error: 'proposal_item_not_found' });
      response.json({ status: 'updated' });
    } catch (error) {
      next(error);
    }
  },
);

profileRouter.post(
  '/proposals/:proposalId/approve',
  async (request, response, next) => {
    const parsed = z
      .object({ itemIds: z.array(z.string().uuid()).min(1).max(50).optional() })
      .safeParse(request.body ?? {});
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_approval' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const proposal = await client.query(
        `SELECT id FROM profile_proposals WHERE id = $1 AND user_id = $2
       AND status IN ('pending', 'partially_approved') FOR UPDATE`,
        [request.params.proposalId, request.user!.id],
      );
      if (!proposal.rowCount) {
        await client.query('ROLLBACK');
        return response.status(404).json({ error: 'proposal_not_found' });
      }
      const result = await applyApprovedItems(
        client,
        request.user!.id,
        request.params.proposalId,
        parsed.data.itemIds,
      );
      if ('error' in result) {
        await client.query('ROLLBACK');
        return response.status(400).json({ error: result.error });
      }
      await client.query('COMMIT');
      response.json(result);
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  },
);

profileRouter.post(
  '/proposals/:proposalId/reject',
  async (request, response, next) => {
    const parsed = z
      .object({ itemIds: z.array(z.string().uuid()).min(1).max(50).optional() })
      .safeParse(request.body ?? {});
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_rejection' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const proposal = await client.query(
        `SELECT id FROM profile_proposals WHERE id = $1 AND user_id = $2
       AND status IN ('pending', 'needs_clarification', 'partially_approved') FOR UPDATE`,
        [request.params.proposalId, request.user!.id],
      );
      if (!proposal.rowCount) {
        await client.query('ROLLBACK');
        return response.status(404).json({ error: 'proposal_not_found' });
      }
      const updated = await client.query(
        `UPDATE profile_proposal_items SET status = 'rejected'
       WHERE proposal_id = $1 AND status = 'pending' AND ($2::uuid[] IS NULL OR id = ANY($2::uuid[]))
       RETURNING id`,
        [
          request.params.proposalId,
          parsed.data.itemIds?.length ? parsed.data.itemIds : null,
        ],
      );
      if (!updated.rowCount && !parsed.data.itemIds) {
        await client.query(
          `UPDATE profile_proposals SET status = 'rejected', resolved_at = now()
         WHERE id = $1 AND user_id = $2`,
          [request.params.proposalId, request.user!.id],
        );
      } else {
        const remain = await client.query<{ count: string }>(
          "SELECT count(*) FROM profile_proposal_items WHERE proposal_id = $1 AND status = 'pending'",
          [request.params.proposalId],
        );
        await client.query(
          `UPDATE profile_proposals SET status = CASE WHEN $2::int > 0 THEN 'partially_approved' ELSE 'rejected' END,
           resolved_at = CASE WHEN $2::int > 0 THEN NULL ELSE now() END WHERE id = $1`,
          [request.params.proposalId, Number(remain.rows[0].count)],
        );
      }
      await client.query(
        `INSERT INTO profile_audit_events (user_id, proposal_id, event_type, metadata)
       VALUES ($1, $2, $3, $4)`,
        [
          request.user!.id,
          request.params.proposalId,
          parsed.data.itemIds
            ? 'proposal_item_rejected'
            : 'proposal_batch_rejected',
          { rejectedCount: updated.rowCount },
        ],
      );
      await client.query('COMMIT');
      response.json({ rejectedCount: updated.rowCount });
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  },
);
