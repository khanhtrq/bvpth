import fs from 'node:fs';
import http from 'node:http';
import {
  DB_PATH,
  addAuditLog,
  db,
  getBootstrapData,
  resetAllToSeed,
  upsertAccount,
  upsertPatient,
} from './db.mjs';

const PORT = Number(process.env.API_PORT || 3001);

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Actor-Id',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 10 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getActor(req) {
  const actorId = req.headers['x-actor-id'];
  if (!actorId) return null;
  const row = db
    .prepare('SELECT id, full_name, role, active FROM staff_accounts WHERE id = ?')
    .get(String(actorId));
  if (!row || !row.active) return null;
  return { id: row.id, fullName: row.full_name, role: row.role };
}

function requireAdmin(req, res) {
  const actor = getActor(req);
  if (!actor || actor.role !== 'admin') {
    sendJson(res, 403, {
      error: 'Chỉ tài khoản Quản trị viên (Admin) mới được phép thực hiện thao tác này.',
    });
    return null;
  }
  return actor;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Actor-Id',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        engine: 'SQLite 3 (node:sqlite)',
        dbFile: 'bv_phoi_thanh_hoa.db',
      });
    }

    // Bootstrap all app data
    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      return sendJson(res, 200, getBootstrapData());
    }

    // Download raw SQLite .db file (Admin only or open local download)
    if (req.method === 'GET' && pathname === '/api/backup/sqlite') {
      const fileBuf = fs.readFileSync(DB_PATH);
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': 'attachment; filename="bv_phoi_thanh_hoa.db"',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(fileBuf);
      return;
    }

    // Create or update patient
    if (req.method === 'POST' && pathname === '/api/patients') {
      const actor = getActor(req);
      const body = await readJsonBody(req);
      upsertPatient(body, false);
      addAuditLog(
        actor?.fullName || 'Nhân viên',
        actor?.role || 'dieu_duong',
        'TAO_HO_SO',
        body.id,
        `Tiếp đón & tạo hồ sơ ngoại trú ${body.fullName} (${body.clinicRoom}).`
      );
      return sendJson(res, 201, { ok: true, id: body.id });
    }

    if (req.method === 'PUT' && pathname.startsWith('/api/patients/')) {
      const actor = getActor(req);
      const id = decodeURIComponent(pathname.replace('/api/patients/', ''));
      const body = await readJsonBody(req);
      upsertPatient({ ...body, id }, false);
      addAuditLog(
        actor?.fullName || 'Nhân viên',
        actor?.role || 'dieu_duong',
        'CAP_NHAT_HO_SO',
        id,
        `Cập nhật hồ sơ ngoại trú ${body.fullName}.`
      );
      return sendJson(res, 200, { ok: true, id });
    }

    // Soft-delete patient (Admin only)
    if (req.method === 'POST' && pathname.endsWith('/soft-delete') && pathname.startsWith('/api/patients/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(
        pathname.replace('/api/patients/', '').replace('/soft-delete', '')
      );
      const body = await readJsonBody(req);
      db.prepare(
        'UPDATE outpatients SET is_deleted = 1, deleted_at = ?, deleted_by = ?, updated_at = ? WHERE id = ?'
      ).run(body.deletedAt, admin.fullName, new Date().toISOString(), id);
      addAuditLog(
        admin.fullName,
        admin.role,
        'XOA_HO_SO',
        id,
        `Chuyển hồ sơ ${id} vào Thùng rác.`
      );
      return sendJson(res, 200, { ok: true });
    }

    // Restore patient from recycle bin (Admin only)
    if (req.method === 'POST' && pathname.endsWith('/restore') && pathname.startsWith('/api/patients/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(
        pathname.replace('/api/patients/', '').replace('/restore', '')
      );
      const body = await readJsonBody(req);
      upsertPatient({ ...body, id, deletedAt: undefined, deletedBy: undefined }, false);
      addAuditLog(
        admin.fullName,
        admin.role,
        'KHOI_PHUC_HO_SO',
        id,
        `Khôi phục hồ sơ ${id} từ Thùng rác.`
      );
      return sendJson(res, 200, { ok: true });
    }

    // Permanent delete patient (Admin only)
    if (req.method === 'DELETE' && pathname.startsWith('/api/patients/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/patients/', ''));
      db.prepare('DELETE FROM outpatients WHERE id = ? AND is_deleted = 1').run(id);
      addAuditLog(
        admin.fullName,
        admin.role,
        'XOA_VINH_VIEN',
        id,
        `Xóa vĩnh viễn hồ sơ ${id} khỏi cơ sở dữ liệu SQLite.`
      );
      return sendJson(res, 200, { ok: true });
    }

    // Accounts CRUD (Admin only)
    if (req.method === 'POST' && pathname === '/api/accounts') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      upsertAccount(body);
      addAuditLog(
        admin.fullName,
        admin.role,
        'TAO_TAI_KHOAN',
        body.id,
        `Tạo tài khoản ${body.fullName} (${body.username} - ${body.role}).`
      );
      return sendJson(res, 201, { ok: true });
    }

    if (req.method === 'PUT' && pathname.startsWith('/api/accounts/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/accounts/', ''));
      const body = await readJsonBody(req);
      const { account, previousName } = body;
      upsertAccount({ ...account, id });
      if (previousName && previousName !== account.fullName) {
        db.prepare(
          'UPDATE outpatients SET assigned_doctor = ? WHERE assigned_doctor = ?'
        ).run(account.fullName, previousName);
        db.prepare(
          'UPDATE outpatients SET assigned_nurse = ? WHERE assigned_nurse = ?'
        ).run(account.fullName, previousName);
      }
      addAuditLog(
        admin.fullName,
        admin.role,
        'SUA_TAI_KHOAN',
        id,
        `Cập nhật tài khoản ${account.fullName} (${account.role}, hoạt động: ${account.active}).`
      );
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/accounts/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/accounts/', ''));
      if (id === admin.id) {
        return sendJson(res, 400, { error: 'Không thể tự xóa tài khoản đang đăng nhập.' });
      }
      const target = db
        .prepare('SELECT full_name FROM staff_accounts WHERE id = ?')
        .get(id);
      const body = await readJsonBody(req);
      if (target && body.reassignToName) {
        db.prepare(
          'UPDATE outpatients SET assigned_doctor = ? WHERE assigned_doctor = ?'
        ).run(body.reassignToName, target.full_name);
        db.prepare(
          'UPDATE outpatients SET assigned_nurse = ? WHERE assigned_nurse = ?'
        ).run(body.reassignToName, target.full_name);
      }
      db.prepare('DELETE FROM staff_accounts WHERE id = ?').run(id);
      addAuditLog(
        admin.fullName,
        admin.role,
        'XOA_TAI_KHOAN',
        id,
        `Xóa tài khoản ${target?.full_name || id}${
          body.reassignToName ? ` & bàn giao hồ sơ sang ${body.reassignToName}` : ''
        }.`
      );
      return sendJson(res, 200, { ok: true });
    }

    // Import JSON backup (Admin only)
    if (req.method === 'POST' && pathname === '/api/backup/import') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      if (!Array.isArray(body.patients) || !Array.isArray(body.accounts)) {
        return sendJson(res, 400, { error: 'Dữ liệu sao lưu không hợp lệ.' });
      }
      db.exec('DELETE FROM staff_accounts; DELETE FROM outpatients;');
      for (const acc of body.accounts) upsertAccount(acc);
      for (const p of body.patients) upsertPatient(p, false);
      addAuditLog(
        admin.fullName,
        admin.role,
        'NAP_SAO_LUU',
        null,
        `Phục hồi ${body.patients.length} hồ sơ & ${body.accounts.length} tài khoản từ file JSON.`
      );
      return sendJson(res, 200, getBootstrapData());
    }

    // Reset sample data (Admin only)
    if (req.method === 'POST' && pathname === '/api/reset-sample') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      resetAllToSeed(admin.fullName);
      return sendJson(res, 200, getBootstrapData());
    }

    return sendJson(res, 404, { error: 'API endpoint not found' });
  } catch (err) {
    console.error('[SQLite API Error]', err);
    return sendJson(res, 500, { error: err?.message || 'Internal Server Error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[SQLite API] Running at http://127.0.0.1:${PORT} (DB: ${DB_PATH})`);
});
