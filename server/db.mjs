import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { SEED_ACCOUNTS, SEED_OUTPATIENTS } from './seedData.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const DB_PATH = path.join(DATA_DIR, 'bv_phoi_thanh_hoa.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS staff_accounts (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    phone TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS outpatients (
    id TEXT PRIMARY KEY,
    queue_number TEXT NOT NULL,
    full_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    gender TEXT NOT NULL,
    phone TEXT NOT NULL,
    cccd TEXT NOT NULL,
    street_detail TEXT NOT NULL,
    commune TEXT NOT NULL,
    province TEXT NOT NULL,
    address TEXT NOT NULL,
    payment_type TEXT NOT NULL,
    bhyt_code TEXT,
    disease_group TEXT NOT NULL,
    clinic_room TEXT NOT NULL,
    status TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    check_in_time TEXT NOT NULL,
    chief_complaint TEXT NOT NULL,
    allergies TEXT NOT NULL,
    smoking_history TEXT NOT NULL,
    assigned_doctor TEXT NOT NULL,
    assigned_nurse TEXT NOT NULL,
    screening_json TEXT NOT NULL,
    vitals_json TEXT,
    vital_history_json TEXT NOT NULL,
    lab_results_json TEXT NOT NULL,
    visit_logs_json TEXT NOT NULL,
    treatment_json TEXT NOT NULL,
    follow_up_json TEXT NOT NULL,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    deleted_at TEXT,
    deleted_by TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    target_id TEXT,
    detail TEXT NOT NULL
  );
`);

export function mapAccountRow(row) {
  return {
    id: row.id,
    username: row.username,
    password: row.password,
    fullName: row.full_name,
    role: row.role,
    title: row.title,
    department: row.department,
    phone: row.phone,
    active: Boolean(row.active),
    createdAt: row.created_at,
  };
}

export function mapPatientRow(row) {
  return {
    id: row.id,
    queueNumber: row.queue_number,
    fullName: row.full_name,
    dob: row.dob,
    gender: row.gender,
    phone: row.phone,
    cccd: row.cccd,
    addressDetail: {
      streetDetail: row.street_detail,
      commune: row.commune,
      province: row.province,
    },
    address: row.address,
    paymentType: row.payment_type,
    bhytCode: row.bhyt_code || undefined,
    diseaseGroup: row.disease_group,
    clinicRoom: row.clinic_room,
    status: row.status,
    visitDate: row.visit_date,
    checkInTime: row.check_in_time,
    chiefComplaint: row.chief_complaint,
    allergies: row.allergies,
    smokingHistory: row.smoking_history,
    assignedDoctor: row.assigned_doctor,
    assignedNurse: row.assigned_nurse,
    screening: JSON.parse(row.screening_json),
    vitals: row.vitals_json ? JSON.parse(row.vitals_json) : undefined,
    vitalHistory: JSON.parse(row.vital_history_json),
    labResults: JSON.parse(row.lab_results_json),
    visitLogs: JSON.parse(row.visit_logs_json),
    treatment: JSON.parse(row.treatment_json),
    followUp: JSON.parse(row.follow_up_json),
    deletedAt: row.deleted_at || undefined,
    deletedBy: row.deleted_by || undefined,
  };
}

export function upsertAccount(acc) {
  const stmt = db.prepare(`
    INSERT INTO staff_accounts (
      id, username, password, full_name, role, title, department, phone, active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      password = excluded.password,
      full_name = excluded.full_name,
      role = excluded.role,
      title = excluded.title,
      department = excluded.department,
      phone = excluded.phone,
      active = excluded.active
  `);
  stmt.run(
    acc.id,
    acc.username,
    acc.password,
    acc.fullName,
    acc.role,
    acc.title,
    acc.department,
    acc.phone,
    acc.active ? 1 : 0,
    acc.createdAt || new Date().toISOString().slice(0, 10)
  );
}

export function upsertPatient(p, isDeleted = false) {
  const stmt = db.prepare(`
    INSERT INTO outpatients (
      id, queue_number, full_name, dob, gender, phone, cccd,
      street_detail, commune, province, address,
      payment_type, bhyt_code, disease_group, clinic_room, status,
      visit_date, check_in_time, chief_complaint, allergies, smoking_history,
      assigned_doctor, assigned_nurse,
      screening_json, vitals_json, vital_history_json, lab_results_json,
      visit_logs_json, treatment_json, follow_up_json,
      is_deleted, deleted_at, deleted_by, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?
    )
    ON CONFLICT(id) DO UPDATE SET
      queue_number = excluded.queue_number,
      full_name = excluded.full_name,
      dob = excluded.dob,
      gender = excluded.gender,
      phone = excluded.phone,
      cccd = excluded.cccd,
      street_detail = excluded.street_detail,
      commune = excluded.commune,
      province = excluded.province,
      address = excluded.address,
      payment_type = excluded.payment_type,
      bhyt_code = excluded.bhyt_code,
      disease_group = excluded.disease_group,
      clinic_room = excluded.clinic_room,
      status = excluded.status,
      visit_date = excluded.visit_date,
      check_in_time = excluded.check_in_time,
      chief_complaint = excluded.chief_complaint,
      allergies = excluded.allergies,
      smoking_history = excluded.smoking_history,
      assigned_doctor = excluded.assigned_doctor,
      assigned_nurse = excluded.assigned_nurse,
      screening_json = excluded.screening_json,
      vitals_json = excluded.vitals_json,
      vital_history_json = excluded.vital_history_json,
      lab_results_json = excluded.lab_results_json,
      visit_logs_json = excluded.visit_logs_json,
      treatment_json = excluded.treatment_json,
      follow_up_json = excluded.follow_up_json,
      is_deleted = excluded.is_deleted,
      deleted_at = excluded.deleted_at,
      deleted_by = excluded.deleted_by,
      updated_at = excluded.updated_at
  `);

  stmt.run(
    p.id,
    p.queueNumber,
    p.fullName,
    p.dob,
    p.gender,
    p.phone,
    p.cccd,
    p.addressDetail?.streetDetail || '',
    p.addressDetail?.commune || '',
    p.addressDetail?.province || 'Tỉnh Thanh Hóa',
    p.address,
    p.paymentType,
    p.bhytCode || null,
    p.diseaseGroup,
    p.clinicRoom,
    p.status,
    p.visitDate,
    p.checkInTime,
    p.chiefComplaint,
    p.allergies,
    p.smokingHistory,
    p.assignedDoctor,
    p.assignedNurse,
    JSON.stringify(p.screening),
    p.vitals ? JSON.stringify(p.vitals) : null,
    JSON.stringify(p.vitalHistory || []),
    JSON.stringify(p.labResults || []),
    JSON.stringify(p.visitLogs || []),
    JSON.stringify(p.treatment),
    JSON.stringify(p.followUp),
    isDeleted ? 1 : 0,
    p.deletedAt || null,
    p.deletedBy || null,
    new Date().toISOString()
  );
}

export function addAuditLog(actorName, actorRole, action, targetId, detail) {
  const stmt = db.prepare(`
    INSERT INTO audit_logs (timestamp, actor_name, actor_role, action, target_id, detail)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const now = new Date();
  const ts = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}/${String(
    now.getMonth() + 1
  ).padStart(2, '0')}/${now.getFullYear()}`;
  stmt.run(ts, actorName, actorRole, action, targetId || null, detail);
}

export function seedIfEmpty() {
  const accCount = db
    .prepare('SELECT COUNT(*) as cnt FROM staff_accounts')
    .get().cnt;
  if (accCount === 0) {
    for (const acc of SEED_ACCOUNTS) {
      upsertAccount(acc);
    }
  }

  const patCount = db
    .prepare('SELECT COUNT(*) as cnt FROM outpatients')
    .get().cnt;
  if (patCount === 0) {
    for (const p of SEED_OUTPATIENTS) {
      upsertPatient(p, false);
    }
    addAuditLog(
      'Hệ thống SQLite',
      'admin',
      'KHOI_TAO_CSDL',
      null,
      `Khởi tạo cơ sở dữ liệu SQLite với ${SEED_OUTPATIENTS.length} hồ sơ và ${SEED_ACCOUNTS.length} tài khoản mẫu.`
    );
  }
}

export function getBootstrapData() {
  const accounts = db
    .prepare('SELECT * FROM staff_accounts ORDER BY id ASC')
    .all()
    .map(mapAccountRow);

  const patients = db
    .prepare('SELECT * FROM outpatients WHERE is_deleted = 0 ORDER BY updated_at DESC, id DESC')
    .all()
    .map(mapPatientRow);

  const deletedPatients = db
    .prepare('SELECT * FROM outpatients WHERE is_deleted = 1 ORDER BY updated_at DESC')
    .all()
    .map(mapPatientRow);

  const auditLogs = db
    .prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 40')
    .all();

  return {
    dbFile: path.basename(DB_PATH),
    dbPath: DB_PATH,
    accounts,
    patients,
    deletedPatients,
    auditLogs,
  };
}

export function resetAllToSeed(actorName) {
  db.exec('DELETE FROM staff_accounts; DELETE FROM outpatients;');
  for (const acc of SEED_ACCOUNTS) {
    upsertAccount(acc);
  }
  for (const p of SEED_OUTPATIENTS) {
    upsertPatient(p, false);
  }
  addAuditLog(
    actorName || 'Admin',
    'admin',
    'KHOI_PHUC_MAU',
    null,
    'Khôi phục toàn bộ cơ sở dữ liệu SQLite về bộ dữ liệu mẫu Bệnh viện Phổi Thanh Hóa.'
  );
}

seedIfEmpty();
