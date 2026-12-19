import {
  AuditLogEntry,
  OutpatientRecord,
  StaffAccount,
} from '../types/patient';

export interface BootstrapResponse {
  dbFile: string;
  dbPath: string;
  accounts: StaffAccount[];
  patients: OutpatientRecord[];
  deletedPatients: OutpatientRecord[];
  auditLogs: AuditLogEntry[];
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  actorId?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (actorId) {
    headers['X-Actor-Id'] = actorId;
  }
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) errMsg = data.error;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }
  return res.json() as Promise<T>;
}

export const sqliteApi = {
  bootstrap: () => requestJson<BootstrapResponse>('/api/bootstrap'),

  createPatient: (record: OutpatientRecord, actorId: string) =>
    requestJson('/api/patients', {
      method: 'POST',
      body: JSON.stringify(record),
    }, actorId),

  updatePatient: (record: OutpatientRecord, actorId: string) =>
    requestJson(`/api/patients/${encodeURIComponent(record.id)}`, {
      method: 'PUT',
      body: JSON.stringify(record),
    }, actorId),

  softDeletePatient: (patientId: string, deletedAt: string, actorId: string) =>
    requestJson(`/api/patients/${encodeURIComponent(patientId)}/soft-delete`, {
      method: 'POST',
      body: JSON.stringify({ deletedAt }),
    }, actorId),

  restorePatient: (record: OutpatientRecord, actorId: string) =>
    requestJson(`/api/patients/${encodeURIComponent(record.id)}/restore`, {
      method: 'POST',
      body: JSON.stringify(record),
    }, actorId),

  permanentDeletePatient: (patientId: string, actorId: string) =>
    requestJson(`/api/patients/${encodeURIComponent(patientId)}`, {
      method: 'DELETE',
    }, actorId),

  createAccount: (account: StaffAccount, actorId: string) =>
    requestJson('/api/accounts', {
      method: 'POST',
      body: JSON.stringify(account),
    }, actorId),

  updateAccount: (
    account: StaffAccount,
    previousName: string | undefined,
    actorId: string
  ) =>
    requestJson(`/api/accounts/${encodeURIComponent(account.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ account, previousName }),
    }, actorId),

  deleteAccount: (
    accountId: string,
    reassignToName: string | undefined,
    actorId: string
  ) =>
    requestJson(`/api/accounts/${encodeURIComponent(accountId)}`, {
      method: 'DELETE',
      body: JSON.stringify({ reassignToName }),
    }, actorId),

  importBackup: (
    patients: OutpatientRecord[],
    accounts: StaffAccount[],
    actorId: string
  ) =>
    requestJson<BootstrapResponse>('/api/backup/import', {
      method: 'POST',
      body: JSON.stringify({ patients, accounts }),
    }, actorId),

  resetSample: (actorId: string) =>
    requestJson<BootstrapResponse>('/api/reset-sample', {
      method: 'POST',
    }, actorId),
};
