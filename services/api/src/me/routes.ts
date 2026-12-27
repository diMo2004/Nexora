import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool.js';

export const meRouter = Router();

meRouter.get('/', async (request, response, next) => {
  try {
    const [privacy, providers, userPassword, workspace] = await Promise.all([
      pool.query(
        'SELECT external_ai_processing_consent, model_training_consent FROM privacy_preferences WHERE user_id = $1',
        [request.user!.id],
      ),
      pool.query(
        'SELECT provider FROM oauth_accounts WHERE user_id = $1 ORDER BY provider',
        [request.user!.id],
      ),
      pool.query(
        'SELECT password_hash IS NOT NULL AS has_password FROM users WHERE id = $1',
        [request.user!.id],
      ),
      pool.query('SELECT id FROM workspaces WHERE owner_user_id = $1', [
        request.user!.id,
      ]),
    ]);
    response.json({
      user: { id: request.user!.id, email: request.user!.email },
      workspace: { id: workspace.rows[0]?.id },
      privacy: {
        externalAiProcessingConsent:
          privacy.rows[0]?.external_ai_processing_consent ?? false,
        modelTrainingConsent: privacy.rows[0]?.model_training_consent ?? false,
      },
      linkedProviders: providers.rows.map((row) => row.provider),
      hasPassword: Boolean(userPassword.rows[0]?.has_password),
    });
  } catch (error) {
    next(error);
  }
});

meRouter.patch('/privacy', async (request, response, next) => {
  const parsed = z
    .object({
      externalAiProcessingConsent: z.boolean(),
      modelTrainingConsent: z.boolean(),
    })
    .safeParse(request.body);
  if (
    !parsed.success ||
    (parsed.data.modelTrainingConsent &&
      !parsed.data.externalAiProcessingConsent)
  ) {
    return response.status(400).json({ error: 'invalid_privacy_preferences' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO privacy_preferences (user_id, external_ai_processing_consent, model_training_consent)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET
         external_ai_processing_consent = EXCLUDED.external_ai_processing_consent,
         model_training_consent = EXCLUDED.model_training_consent,
         updated_at = now()
       RETURNING external_ai_processing_consent, model_training_consent`,
      [
        request.user!.id,
        parsed.data.externalAiProcessingConsent,
        parsed.data.modelTrainingConsent,
      ],
    );
    response.json({
      externalAiProcessingConsent:
        result.rows[0].external_ai_processing_consent,
      modelTrainingConsent: result.rows[0].model_training_consent,
    });
  } catch (error) {
    next(error);
  }
});

meRouter.get('/export', async (request, response, next) => {
  try {
    const [
      user,
      workspace,
      privacy,
      providers,
      profileRecords,
      profileVersions,
      profileSources,
    ] = await Promise.all([
      pool.query('SELECT id, email, created_at FROM users WHERE id = $1', [
        request.user!.id,
      ]),
      pool.query(
        'SELECT id, created_at FROM workspaces WHERE owner_user_id = $1',
        [request.user!.id],
      ),
      pool.query(
        'SELECT external_ai_processing_consent, model_training_consent, updated_at FROM privacy_preferences WHERE user_id = $1',
        [request.user!.id],
      ),
      pool.query(
        'SELECT provider, created_at FROM oauth_accounts WHERE user_id = $1',
        [request.user!.id],
      ),
      pool.query(
        `SELECT id, section, data, source_id, verification_state, supporting_record_id,
                created_profile_version, updated_profile_version, deleted_profile_version,
                used_in_resume_versions, created_at, updated_at
         FROM profile_records WHERE user_id = $1 ORDER BY created_at, id`,
        [request.user!.id],
      ),
      pool.query(
        `SELECT version, snapshot, change_summary, created_at FROM profile_versions
         WHERE user_id = $1 ORDER BY version`,
        [request.user!.id],
      ),
      pool.query(
        `SELECT id, source_type, original_filename, media_type, content_sha256,
                extracted_text, retained_original,
                CASE WHEN retained_original THEN encode(original_file, 'base64') ELSE NULL END AS original_file_base64,
                created_at
         FROM profile_sources WHERE user_id = $1 ORDER BY created_at, id`,
        [request.user!.id],
      ),
    ]);
    response.setHeader(
      'Content-Disposition',
      'attachment; filename="nexora-account-export.json"',
    );
    response.json({
      exportedAt: new Date().toISOString(),
      account: user.rows[0],
      workspace: workspace.rows[0],
      privacy: privacy.rows[0],
      linkedProviders: providers.rows,
      masterProfile: {
        records: profileRecords.rows,
        versions: profileVersions.rows,
        sources: profileSources.rows,
      },
    });
  } catch (error) {
    next(error);
  }
});

meRouter.delete('/', async (request, response, next) => {
  try {
    const user = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [request.user!.id],
    );
    if (!user.rows[0])
      return response.status(401).json({ error: 'authentication_required' });
    if (user.rows[0].password_hash) {
      const password = z.string().min(1).safeParse(request.body?.password);
      if (
        !password.success ||
        !(await bcrypt.compare(password.data, user.rows[0].password_hash))
      ) {
        return response
          .status(401)
          .json({ error: 'current_password_required' });
      }
    }
    const id = request.user!.id;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        "DELETE FROM session WHERE sess::jsonb #>> '{passport,user}' = $1",
        [id],
      );
      await client.query('DELETE FROM users WHERE id = $1', [id]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    request.logout((error) => {
      if (error) return next(error);
      request.session.destroy((destroyError) => {
        if (destroyError) return next(destroyError);
        response.clearCookie('nexora.sid', { path: '/' });
        response.status(204).end();
      });
    });
  } catch (error) {
    next(error);
  }
});
