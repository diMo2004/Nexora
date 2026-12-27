import { useEffect, useState, type FormEvent } from 'react';

const apiUrl = import.meta.env.VITE_API_URL ?? '';
const sectionNames = [
  'skills',
  'experiences',
  'internships',
  'projects',
  'education',
  'achievements',
  'certifications',
  'additional',
] as const;
type Section = (typeof sectionNames)[number];
type RecordData = Record<string, unknown>;
type ProfileRecord = {
  id: string;
  section: Section;
  data: RecordData;
  sourceId: string | null;
  sourceType?: string;
  verificationState: string;
  supportingRecordId: string | null;
  createdVersion: number;
  updatedVersion: number;
};
type ProposalItem = {
  id: string;
  section: Section;
  action: 'add' | 'update' | 'delete';
  recordId: string | null;
  originalData: RecordData | null;
  proposedData: RecordData | null;
  verificationState: string;
  status: string;
};
type Proposal = {
  id: string;
  sourceType: string;
  requestText: string | null;
  status: string;
  clarification: string | null;
  createdAt: string;
  items: ProposalItem[];
};
type Field = {
  name: string;
  label: string;
  multiline?: boolean;
  list?: boolean;
};

const fields: Record<Section, Field[]> = {
  skills: [
    { name: 'name', label: 'Skill or technology' },
    { name: 'category', label: 'Category (optional)' },
  ],
  experiences: [
    { name: 'title', label: 'Role title' },
    { name: 'organization', label: 'Employer' },
    { name: 'startDate', label: 'Start date' },
    { name: 'endDate', label: 'End date' },
    { name: 'location', label: 'Location' },
    {
      name: 'bullets',
      label: 'Responsibilities and outcomes, one per line',
      multiline: true,
      list: true,
    },
  ],
  internships: [
    { name: 'title', label: 'Role title' },
    { name: 'organization', label: 'Organization' },
    { name: 'startDate', label: 'Start date' },
    { name: 'endDate', label: 'End date' },
    {
      name: 'bullets',
      label: 'Responsibilities and outcomes, one per line',
      multiline: true,
      list: true,
    },
  ],
  projects: [
    { name: 'title', label: 'Project name' },
    { name: 'description', label: 'Description', multiline: true },
    {
      name: 'technologies',
      label: 'Technologies, comma separated',
      list: true,
    },
    {
      name: 'bullets',
      label: 'Contributions, one per line',
      multiline: true,
      list: true,
    },
  ],
  education: [
    { name: 'institution', label: 'Institution' },
    { name: 'degree', label: 'Degree' },
    { name: 'field', label: 'Field of study' },
    { name: 'startDate', label: 'Start date' },
    { name: 'endDate', label: 'End date' },
  ],
  achievements: [
    { name: 'title', label: 'Achievement' },
    { name: 'description', label: 'Details', multiline: true },
    { name: 'date', label: 'Date' },
  ],
  certifications: [
    { name: 'name', label: 'Certification' },
    { name: 'issuer', label: 'Issuer' },
    { name: 'issueDate', label: 'Issue date' },
    { name: 'expiryDate', label: 'Expiry date' },
  ],
  additional: [
    { name: 'title', label: 'Section title' },
    { name: 'description', label: 'Details', multiline: true },
  ],
};

function fromRecord(data: RecordData): Record<string, string> {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.join('\n') : String(value ?? ''),
    ]),
  );
}

function toRecord(
  section: Section,
  values: Record<string, string>,
): RecordData {
  const output: RecordData = {};
  for (const field of fields[section]) {
    const value = values[field.name]?.trim() ?? '';
    if (!value) continue;
    output[field.name] = field.list
      ? value
          .split(field.name === 'technologies' ? /[,\n]+/ : /\n+/)
          .map((part) => part.trim())
          .filter(Boolean)
      : value;
  }
  return output;
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${apiUrl}/me/profile${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { 'content-type': 'application/json' }),
      ...init?.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? 'Profile request failed.');
  return body;
}

export function ProfileWorkspace() {
  const [records, setRecords] = useState<ProfileRecord[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [versions, setVersions] = useState<
    Array<{
      version: number;
      createdAt: string;
      changeSummary: string;
      snapshot: unknown;
    }>
  >([]);
  const [currentVersion, setCurrentVersion] = useState(0);
  const [section, setSection] = useState<Section>('skills');
  const [values, setValues] = useState<Record<string, string>>({});
  const [verificationState, setVerificationState] =
    useState<ProfileRecord['verificationState']>('user_confirmed');
  const [supportingRecordId, setSupportingRecordId] = useState('');
  const [editingRecord, setEditingRecord] = useState<ProfileRecord | null>(
    null,
  );
  const [naturalText, setNaturalText] = useState('');
  const [retainOriginal, setRetainOriginal] = useState(false);
  const [itemEdits, setItemEdits] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const [profile, proposalResult, history] = await Promise.all([
      request(''),
      request('/proposals'),
      request('/versions'),
    ]);
    setRecords(profile.records);
    setCurrentVersion(profile.version);
    setProposals(proposalResult.proposals);
    setVersions(history.versions);
  }
  useEffect(() => {
    refresh().catch(() => setMessage('Could not load your master profile.'));
  }, []);

  function clearForm() {
    setEditingRecord(null);
    setValues({});
    setVerificationState('user_confirmed');
    setSupportingRecordId('');
  }
  function startEdit(record: ProfileRecord) {
    setEditingRecord(record);
    setSection(record.section);
    setValues(fromRecord(record.data));
    setVerificationState(record.verificationState);
    setSupportingRecordId(record.supportingRecordId ?? '');
  }

  async function submitManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const result = await request('/proposals', {
        method: 'POST',
        body: JSON.stringify({
          items: [
            {
              section,
              action: editingRecord ? 'update' : 'add',
              ...(editingRecord ? { recordId: editingRecord.id } : {}),
              data: toRecord(section, values),
              verificationState,
              ...(verificationState === 'evidence_supported'
                ? { supportingRecordId }
                : {}),
            },
          ],
        }),
      });
      clearForm();
      setMessage(`Proposal ${result.proposalId} is ready for review.`);
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not create proposal.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function proposeDelete(record: ProfileRecord) {
    try {
      await request('/proposals', {
        method: 'POST',
        body: JSON.stringify({
          items: [
            {
              section: record.section,
              action: 'delete',
              recordId: record.id,
              verificationState: record.verificationState,
            },
          ],
        }),
      });
      setMessage('Removal proposal created. The profile has not changed yet.');
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Could not create removal proposal.',
      );
    }
  }

  async function submitNatural(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await request('/proposals/natural-language', {
        method: 'POST',
        body: JSON.stringify({ text: naturalText }),
      });
      setNaturalText('');
      setMessage(
        result.clarification ?? 'Structured proposal created for review.',
      );
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not parse the update.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function importResume(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('resume') as File | null;
    if (!file) return;
    setBusy(true);
    try {
      const response = await fetch(`${apiUrl}/me/profile/resume-import`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'content-type': file.type || 'application/octet-stream',
          'x-file-name': encodeURIComponent(file.name),
          'x-retain-original': String(retainOriginal),
        },
        body: file,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(result.error ?? 'Resume import failed.');
      form.reset();
      setMessage(
        `Extracted ${result.extractedCount} provisional item(s). Review them below; none are committed yet.`,
      );
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Resume import failed.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function reviewItem(
    proposalId: string,
    itemId: string,
    decision: 'approve' | 'reject',
  ) {
    try {
      const edit = itemEdits[itemId];
      if (decision === 'approve' && edit) {
        await request(`/proposals/${proposalId}/items/${itemId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            data: JSON.parse(edit),
            verificationState: 'user_confirmed',
          }),
        });
      }
      const result = await request(`/proposals/${proposalId}/${decision}`, {
        method: 'POST',
        body: JSON.stringify({ itemIds: [itemId] }),
      });
      setMessage(
        decision === 'approve'
          ? `Approved change; profile version ${result.version} was created.`
          : 'Change rejected.',
      );
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not review change.',
      );
    }
  }

  async function reviewBatch(
    proposalId: string,
    decision: 'approve' | 'reject',
  ) {
    try {
      const result = await request(`/proposals/${proposalId}/${decision}`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setMessage(
        decision === 'approve'
          ? `Approved batch; profile version ${result.version} was created.`
          : 'Batch rejected.',
      );
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not review batch.',
      );
    }
  }

  return (
    <section className="profile-workspace" aria-labelledby="profile-heading">
      <div className="profile-heading-row">
        <div>
          <p className="eyebrow">SOURCE OF TRUTH</p>
          <h2 id="profile-heading">Master career profile</h2>
        </div>
        <span className="profile-version">Version {currentVersion}</span>
      </div>
      <p className="profile-intro">
        Facts stay in review proposals until you approve them. Resume extraction
        remains marked as extracted until you confirm it.
      </p>
      <div className="profile-grid">
        <form className="profile-panel profile-form" onSubmit={submitManual}>
          <h3>{editingRecord ? 'Propose an edit' : 'Add a profile fact'}</h3>
          <label>
            Section
            <select
              value={section}
              onChange={(event) => {
                setSection(event.target.value as Section);
                setValues({});
              }}
            >
              {sectionNames.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          {fields[section].map((field) => (
            <label key={field.name}>
              {field.label}
              {field.multiline ? (
                <textarea
                  value={values[field.name] ?? ''}
                  onChange={(event) =>
                    setValues({ ...values, [field.name]: event.target.value })
                  }
                  rows={3}
                />
              ) : (
                <input
                  value={values[field.name] ?? ''}
                  onChange={(event) =>
                    setValues({ ...values, [field.name]: event.target.value })
                  }
                />
              )}
            </label>
          ))}
          <label>
            Claim status
            <select
              value={verificationState}
              onChange={(event) =>
                setVerificationState(
                  event.target.value as ProfileRecord['verificationState'],
                )
              }
            >
              <option value="user_confirmed">User confirmed</option>
              <option value="evidence_supported">
                Supported by another profile fact
              </option>
            </select>
          </label>
          {verificationState === 'evidence_supported' && (
            <label>
              Supporting experience or project
              <select
                value={supportingRecordId}
                onChange={(event) => setSupportingRecordId(event.target.value)}
                required
              >
                <option value="">Select a supporting fact</option>
                {records
                  .filter((record) =>
                    ['experiences', 'internships', 'projects'].includes(
                      record.section,
                    ),
                  )
                  .map((record) => (
                    <option key={record.id} value={record.id}>
                      {record.section}:{' '}
                      {String(
                        record.data.title ?? record.data.name ?? record.id,
                      )}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <div className="profile-actions">
            <button className="primary-button" disabled={busy}>
              {editingRecord ? 'Propose edit' : 'Propose fact'}
            </button>
            {editingRecord && (
              <button
                className="secondary-button"
                type="button"
                onClick={clearForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        <div className="profile-panel">
          <h3>Import a resume</h3>
          <p>
            PDF, DOCX, TXT, or Markdown. Text is extracted locally. Imported
            claims are provisional.
          </p>
          <form className="profile-form" onSubmit={importResume}>
            <label>
              Resume file
              <input
                type="file"
                name="resume"
                accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                required
              />
            </label>
            <label className="profile-check">
              <input
                type="checkbox"
                checked={retainOriginal}
                onChange={(event) => setRetainOriginal(event.target.checked)}
              />{' '}
              Retain the original uploaded file in my private workspace
            </label>
            <button className="secondary-button" disabled={busy}>
              Extract for review
            </button>
          </form>
          <form className="profile-form natural-form" onSubmit={submitNatural}>
            <h3>Natural-language update</h3>
            <p>
              Supported clear additions: “Add skill: …” and “Add project: … —
              …”. Other or ambiguous requests stay in clarification.
            </p>
            <label>
              What should change?
              <textarea
                value={naturalText}
                onChange={(event) => setNaturalText(event.target.value)}
                maxLength={10000}
                required
                rows={3}
              />
            </label>
            <button className="secondary-button" disabled={busy}>
              Create proposal
            </button>
          </form>
        </div>
      </div>
      {message && (
        <p className="profile-message" role="status">
          {message}
        </p>
      )}
      <div className="profile-panel">
        <h3>Current profile</h3>
        {records.length === 0 ? (
          <p>No approved profile facts yet.</p>
        ) : (
          <div className="profile-record-list">
            {records.map((record) => (
              <article className="profile-record" key={record.id}>
                <div>
                  <span className="profile-tag">{record.section}</span>
                  <span
                    className={`profile-tag verification-${record.verificationState}`}
                  >
                    {record.verificationState.replace('_', ' ')}
                  </span>
                </div>
                <pre>{JSON.stringify(record.data, null, 2)}</pre>
                <small>
                  Added in version {record.createdVersion}; last changed in
                  version {record.updatedVersion}
                </small>
                <div className="profile-actions">
                  <button
                    className="secondary-button"
                    onClick={() => startEdit(record)}
                  >
                    Propose edit
                  </button>
                  <button
                    className="text-button danger-button"
                    onClick={() => proposeDelete(record)}
                  >
                    Propose removal
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      <div className="profile-panel">
        <h3>Review proposals</h3>
        {proposals.length === 0 ? (
          <p>No pending proposals.</p>
        ) : (
          proposals.map((proposal) => (
            <article className="profile-proposal" key={proposal.id}>
              <div className="profile-heading-row">
                <strong>
                  {proposal.sourceType.replace('_', ' ')} ·{' '}
                  {proposal.status.replace('_', ' ')}
                </strong>
                <span>{new Date(proposal.createdAt).toLocaleString()}</span>
              </div>
              {proposal.requestText && <p>{proposal.requestText}</p>}
              {proposal.clarification && (
                <p className="profile-message">
                  Clarification needed: {proposal.clarification}
                </p>
              )}
              {Object.entries(
                proposal.items
                  .filter((item) => item.status === 'pending')
                  .reduce<Record<string, typeof proposal.items>>(
                    (groups, item) => {
                      (groups[item.section] ??= []).push(item);
                      return groups;
                    },
                    {},
                  ),
              ).map(([groupSection, items]) => (
                <section className="proposal-section" key={groupSection}>
                  <h4>{groupSection}</h4>
                  {items.map((item) => (
                    <div className="proposal-item" key={item.id}>
                      <div className="profile-heading-row">
                        <strong>
                          {item.action} · {item.section}
                        </strong>
                        <span
                          className={`profile-tag verification-${item.verificationState}`}
                        >
                          {item.verificationState.replace('_', ' ')}
                        </span>
                      </div>
                      {item.originalData && (
                        <>
                          <small>Original</small>
                          <pre>
                            {JSON.stringify(item.originalData, null, 2)}
                          </pre>
                        </>
                      )}
                      {item.action !== 'delete' && (
                        <label>
                          Proposed data
                          <textarea
                            value={
                              itemEdits[item.id] ??
                              JSON.stringify(item.proposedData, null, 2)
                            }
                            onChange={(event) =>
                              setItemEdits({
                                ...itemEdits,
                                [item.id]: event.target.value,
                              })
                            }
                            rows={5}
                          />
                        </label>
                      )}
                      <div className="profile-actions">
                        <button
                          className="primary-button"
                          onClick={() =>
                            reviewItem(proposal.id, item.id, 'approve')
                          }
                        >
                          Approve this change
                        </button>
                        <button
                          className="secondary-button"
                          onClick={() =>
                            reviewItem(proposal.id, item.id, 'reject')
                          }
                        >
                          Reject this change
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              ))}
              {proposal.items.some((item) => item.status === 'pending') && (
                <div className="profile-actions">
                  <button
                    className="primary-button"
                    onClick={() => reviewBatch(proposal.id, 'approve')}
                  >
                    Approve remaining batch
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => reviewBatch(proposal.id, 'reject')}
                  >
                    Reject remaining batch
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </div>
      <div className="profile-panel">
        <h3>Profile history</h3>
        {versions.length === 0 ? (
          <p>Approved changes create the first version.</p>
        ) : (
          versions.map((version) => (
            <details className="profile-history" key={version.version}>
              <summary>
                Version {version.version} ·{' '}
                {new Date(version.createdAt).toLocaleString()} ·{' '}
                {version.changeSummary}
              </summary>
              <pre>{JSON.stringify(version.snapshot, null, 2)}</pre>
            </details>
          ))
        )}
      </div>
    </section>
  );
}
