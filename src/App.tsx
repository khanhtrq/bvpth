import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { INITIAL_ACCOUNTS, INITIAL_OUTPATIENTS } from './data/mockData';
import {
  ActiveTab,
  AuditLogEntry,
  OutpatientRecord,
  StaffAccount,
  VitalSigns,
} from './types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO, formatDateVN } from './utils/medical';
import { sqliteApi } from './utils/api';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DashboardView } from './components/DashboardView';
import { ReceptionView } from './components/ReceptionView';
import { VitalsView } from './components/VitalsView';
import { RecordsView } from './components/RecordsView';
import { AppointmentsView } from './components/AppointmentsView';
import { ReportsView } from './components/ReportsView';
import { AccountsView } from './components/AccountsView';
import { LoginScreen } from './components/LoginModal';
import { HospitalFormsModal, PrintFormConfig } from './components/HospitalFormsModal';
import { PrintSlip } from './components/PrintSlip';

const SESSION_STORAGE_KEY = 'bv_phoi_thanh_hoa_session_v4';
const FALLBACK_PATIENTS_KEY = 'bv_phoi_thanh_hoa_web_patients_v4';
const FALLBACK_DELETED_KEY = 'bv_phoi_thanh_hoa_web_deleted_v4';
const FALLBACK_ACCOUNTS_KEY = 'bv_phoi_thanh_hoa_web_accounts_v4';

export default function App() {
  const [patients, setPatients] = useState<OutpatientRecord[]>(INITIAL_OUTPATIENTS);
  const [deletedPatients, setDeletedPatients] = useState<OutpatientRecord[]>([]);
  const [accounts, setAccounts] = useState<StaffAccount[]>(INITIAL_ACCOUNTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbFileName, setDbFileName] = useState('bv_phoi_thanh_hoa.db');
  const [loadingDb, setLoadingDb] = useState(true);

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved === '__logged_out__') return null;
      if (saved) return saved;
    } catch {
      // ignore
    }
    return INITIAL_ACCOUNTS[0].id;
  });

  const [showSwitchAccountModal, setShowSwitchAccountModal] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVitalId, setSelectedVitalId] = useState<string | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [formsModalPatientId, setFormsModalPatientId] = useState<string | null>(null);
  const [printConfig, setPrintConfig] = useState<PrintFormConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const syncFromSqlite = async (silent = false) => {
    try {
      const data = await sqliteApi.bootstrap();
      setPatients(data.patients);
      setDeletedPatients(data.deletedPatients);
      setAccounts(data.accounts);
      setAuditLogs(data.auditLogs);
      setDbFileName(data.dbFile);
      setDbConnected(true);
    } catch {
      setDbConnected(false);
      // Load browser-saved demo state when running on static GitHub Pages
      try {
        const sp = localStorage.getItem(FALLBACK_PATIENTS_KEY);
        const sd = localStorage.getItem(FALLBACK_DELETED_KEY);
        const sa = localStorage.getItem(FALLBACK_ACCOUNTS_KEY);
        if (sp) {
          const parsed = JSON.parse(sp);
          if (Array.isArray(parsed)) setPatients(parsed);
        }
        if (sd) {
          const parsed = JSON.parse(sd);
          if (Array.isArray(parsed)) setDeletedPatients(parsed);
        }
        if (sa) {
          const parsed = JSON.parse(sa);
          if (Array.isArray(parsed) && parsed.length > 0) setAccounts(parsed);
        }
      } catch {
        // ignore storage errors
      }
      if (!silent) {
        showToast('Đang chạy ở chế độ Web Demo — dữ liệu lưu riêng trên trình duyệt của bạn');
      }
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    void syncFromSqlite(true);
  }, []);

  useEffect(() => {
    if (loadingDb || dbConnected) return;
    try {
      localStorage.setItem(FALLBACK_PATIENTS_KEY, JSON.stringify(patients));
      localStorage.setItem(FALLBACK_DELETED_KEY, JSON.stringify(deletedPatients));
      localStorage.setItem(FALLBACK_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [loadingDb, dbConnected, patients, deletedPatients, accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        currentUserId ? currentUserId : '__logged_out__'
      );
    } catch {
      // ignore
    }
  }, [currentUserId]);

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === currentUserId) || null,
    [accounts, currentUserId]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3500);
  };

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.queueNumber.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        (p.bhytCode || '').toLowerCase().includes(q) ||
        p.treatment.icd10.toLowerCase().includes(q) ||
        p.treatment.diagnosis.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  if (loadingDb) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-canvas)',
          color: 'var(--primary-dark)',
          fontWeight: 600,
        }}
      >
        Đang kết nối cơ sở dữ liệu SQLite Bệnh viện Phổi Thanh Hóa...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginScreen
        accounts={accounts}
        onLoginSuccess={(acc) => {
          setCurrentUserId(acc.id);
          setActiveTab('dashboard');
          showToast(
            `Đăng nhập thành công: ${acc.fullName} (${ROLE_PERMISSIONS[acc.role].label})`
          );
        }}
      />
    );
  }

  const handleRegisterPatient = async (record: OutpatientRecord) => {
    setPatients((prev) => [record, ...prev]);
    setSelectedRecordId(record.id);
    if (dbConnected) {
      try {
        await sqliteApi.createPatient(record, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast(`Lỗi lưu SQLite: ${(e as Error).message}`);
        return;
      }
    }
    showToast(
      `Đã lưu vào SQLite: ${record.fullName} — STT ${record.queueNumber} (${record.addressDetail.commune}, ${record.addressDetail.province})`
    );
  };

  const handleOpenPatientRecord = (patientId: string) => {
    setSelectedRecordId(patientId);
    setActiveTab('records');
  };

  const handleSelectForVitals = (patientId: string) => {
    setSelectedVitalId(patientId);
    setActiveTab('vitals');
  };

  const handleSaveVitals = async (
    patientId: string,
    vitals: VitalSigns,
    moveToDoctor: boolean
  ) => {
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;
    const updated: OutpatientRecord = {
      ...target,
      vitals,
      status: moveToDoctor ? 'cho_kham_bs' : target.status,
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: `Đo sinh hiệu: SpO₂ ${vitals.spo2}%, Mạch ${vitals.pulse} l/p, HA ${vitals.bpSys}/${vitals.bpDia} mmHg, Nhịp thở ${vitals.respRate} l/p, Cân nặng ${vitals.weight} kg.`,
        },
        ...target.visitLogs,
      ],
    };
    setPatients((prev) => prev.map((p) => (p.id === patientId ? updated : p)));
    if (dbConnected) {
      await sqliteApi.updatePatient(updated, currentUser.id).catch(() => {});
      void syncFromSqlite(true);
    }
    showToast(
      moveToDoctor
        ? 'Đã lưu sinh hiệu vào SQLite và chuyển hàng chờ khám Bác sĩ'
        : 'Đã lưu tạm dấu hiệu sinh tồn vào SQLite'
    );
  };

  const handleUpdatePatient = async (updated: OutpatientRecord) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    if (dbConnected) {
      await sqliteApi.updatePatient(updated, currentUser.id).catch(() => {});
      void syncFromSqlite(true);
    }
    showToast(`Đã lưu thay đổi bệnh án ${updated.fullName} vào SQLite`);
  };

  const handleDeletePatient = async (patientId: string) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền xóa hồ sơ.');
      return;
    }
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;
    const nowTime = `${new Date().toTimeString().slice(0, 5)} ${formatDateVN(TODAY_ISO)}`;
    const softDeleted: OutpatientRecord = {
      ...target,
      deletedAt: nowTime,
      deletedBy: currentUser.fullName,
    };
    setPatients((prev) => prev.filter((p) => p.id !== patientId));
    setDeletedPatients((prev) => [softDeleted, ...prev]);
    if (selectedRecordId === patientId) setSelectedRecordId(null);

    if (dbConnected) {
      try {
        await sqliteApi.softDeletePatient(patientId, nowTime, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(
      `Đã chuyển hồ sơ ${target.id} — ${target.fullName} vào Thùng rác (chỉ Admin khôi phục được)`
    );
  };

  const handleRestorePatient = async (patientId: string) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền khôi phục hồ sơ.');
      return;
    }
    const target = deletedPatients.find((p) => p.id === patientId);
    if (!target) return;
    const { deletedAt: _a, deletedBy: _b, ...cleanRecord } = target;
    const restored: OutpatientRecord = {
      ...cleanRecord,
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: `Khôi phục hồ sơ ngoại trú từ Thùng rác bởi Quản trị viên (${currentUser.fullName}).`,
        },
        ...cleanRecord.visitLogs,
      ],
    };
    setDeletedPatients((prev) => prev.filter((p) => p.id !== patientId));
    setPatients((prev) => [restored, ...prev]);
    setSelectedRecordId(restored.id);

    if (dbConnected) {
      try {
        await sqliteApi.restorePatient(restored, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(`Đã khôi phục hồ sơ ${restored.id} — ${restored.fullName} trong SQLite`);
  };

  const handlePermanentDeletePatient = async (patientId: string) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền xóa vĩnh viễn hồ sơ.');
      return;
    }
    const target = deletedPatients.find((p) => p.id === patientId);
    setDeletedPatients((prev) => prev.filter((p) => p.id !== patientId));
    if (dbConnected) {
      try {
        await sqliteApi.permanentDeletePatient(patientId, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(
      target
        ? `Đã xóa vĩnh viễn hồ sơ ${target.id} khỏi cơ sở dữ liệu SQLite`
        : 'Đã xóa vĩnh viễn hồ sơ'
    );
  };

  const handleLogCallReminder = async (
    patientId: string,
    note: string,
    newDate?: string
  ) => {
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;
    const nextDate = newDate || target.followUp.nextAppointmentDate;
    const nextStatus =
      newDate && newDate > TODAY_ISO
        ? 'sap_toi'
        : newDate === TODAY_ISO
          ? 'hom_nay'
          : target.followUp.status;
    const updated: OutpatientRecord = {
      ...target,
      followUp: {
        ...target.followUp,
        nextAppointmentDate: nextDate,
        status: nextStatus,
        lastContactedAt: formatDateVN(TODAY_ISO),
        contactNote: note,
      },
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'nhac_hen',
          author: currentUser.fullName,
          summary: `Gọi điện nhắc tái khám: ${note}`,
        },
        ...target.visitLogs,
      ],
    };
    setPatients((prev) => prev.map((p) => (p.id === patientId ? updated : p)));
    if (dbConnected) {
      await sqliteApi.updatePatient(updated, currentUser.id).catch(() => {});
      void syncFromSqlite(true);
    }
    showToast('Đã lưu nhật ký gọi điện nhắc lịch tái khám vào SQLite');
  };

  const handleCheckInAppointment = async (patientId: string) => {
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;
    const now = new Date();
    const checkInTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const updated: OutpatientRecord = {
      ...target,
      visitDate: TODAY_ISO,
      checkInTime,
      status: 'cho_sinh_hieu',
      followUp: { ...target.followUp, status: 'da_den' },
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: 'Người bệnh đến tái khám theo lịch hẹn — Chuyển đo sinh hiệu.',
        },
        ...target.visitLogs,
      ],
    };
    setPatients((prev) => prev.map((p) => (p.id === patientId ? updated : p)));
    if (dbConnected) {
      await sqliteApi.updatePatient(updated, currentUser.id).catch(() => {});
      void syncFromSqlite(true);
    }
    setSelectedVitalId(patientId);
    setActiveTab('vitals');
    showToast('Đã tiếp đón người bệnh tái khám vào hàng chờ đo sinh hiệu hôm nay');
  };

  const handleOpenFormsModal = (patient: OutpatientRecord) => {
    setFormsModalPatientId(patient.id);
  };

  const handleExecutePrint = (config: PrintFormConfig) => {
    setPrintConfig(config);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleAddAccount = async (account: StaffAccount) => {
    setAccounts((prev) => [...prev, account]);
    if (dbConnected) {
      try {
        await sqliteApi.createAccount(account, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(
      `Đã tạo tài khoản ${account.fullName} (${ROLE_PERMISSIONS[account.role].label}) trong SQLite`
    );
  };

  const handleUpdateAccount = async (
    updated: StaffAccount,
    previousName?: string
  ) => {
    setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    if (previousName && previousName !== updated.fullName) {
      setPatients((prev) =>
        prev.map((p) => ({
          ...p,
          assignedDoctor:
            p.assignedDoctor === previousName ? updated.fullName : p.assignedDoctor,
          assignedNurse:
            p.assignedNurse === previousName ? updated.fullName : p.assignedNurse,
        }))
      );
    }
    if (dbConnected) {
      try {
        await sqliteApi.updateAccount(updated, previousName, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(`Đã cập nhật thông tin tài khoản ${updated.fullName}`);
  };

  const handleDeleteAccount = async (
    accountId: string,
    reassignToName?: string
  ) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target || target.id === currentUser.id) return;

    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    if (reassignToName) {
      setPatients((prev) =>
        prev.map((p) => {
          const isDoc = p.assignedDoctor === target.fullName;
          const isNurse = p.assignedNurse === target.fullName;
          if (!isDoc && !isNurse) return p;
          return {
            ...p,
            assignedDoctor: isDoc ? reassignToName : p.assignedDoctor,
            assignedNurse: isNurse ? reassignToName : p.assignedNurse,
          };
        })
      );
    }

    if (dbConnected) {
      try {
        await sqliteApi.deleteAccount(accountId, reassignToName, currentUser.id);
        void syncFromSqlite(true);
      } catch (e) {
        showToast((e as Error).message);
        void syncFromSqlite(true);
        return;
      }
    }
    showToast(
      reassignToName
        ? `Đã xóa tài khoản ${target.fullName} và bàn giao hồ sơ sang ${reassignToName}`
        : `Đã xóa tài khoản ${target.fullName} khỏi SQLite`
    );
  };

  const handleToggleAccountActive = async (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    const updated = { ...target, active: !target.active };
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? updated : a)));
    if (dbConnected) {
      await sqliteApi.updateAccount(updated, undefined, currentUser.id).catch(() => {});
      void syncFromSqlite(true);
    }
    showToast('Đã cập nhật trạng thái hoạt động của tài khoản nhân sự');
  };

  const handleImportBackup = async (
    nextPatients: OutpatientRecord[],
    nextAccounts: StaffAccount[]
  ) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền nạp bản sao lưu.');
      return;
    }
    if (dbConnected) {
      try {
        const res = await sqliteApi.importBackup(
          nextPatients,
          nextAccounts,
          currentUser.id
        );
        setPatients(res.patients);
        setAccounts(res.accounts);
        setDeletedPatients(res.deletedPatients);
        setAuditLogs(res.auditLogs);
      } catch (e) {
        showToast((e as Error).message);
        return;
      }
    } else {
      setPatients(nextPatients);
      setAccounts(nextAccounts);
      setDeletedPatients([]);
    }
    if (!nextAccounts.some((a) => a.id === currentUserId)) {
      setCurrentUserId(nextAccounts[0]?.id || null);
    }
    showToast(
      `Đã phục hồi thành công ${nextPatients.length} hồ sơ và ${nextAccounts.length} tài khoản vào SQLite!`
    );
  };

  const handleResetSampleData = async () => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền khôi phục dữ liệu mẫu.');
      return;
    }
    if (dbConnected) {
      try {
        const res = await sqliteApi.resetSample(currentUser.id);
        setPatients(res.patients);
        setAccounts(res.accounts);
        setDeletedPatients(res.deletedPatients);
        setAuditLogs(res.auditLogs);
      } catch (e) {
        showToast((e as Error).message);
        return;
      }
    } else {
      setPatients(INITIAL_OUTPATIENTS);
      setAccounts(INITIAL_ACCOUNTS);
      setDeletedPatients([]);
    }
    setCurrentUserId(INITIAL_ACCOUNTS[0].id);
    showToast('Đã khôi phục bộ dữ liệu mẫu Bệnh viện Phổi Thanh Hóa trong SQLite');
  };

  const formsModalPatient = formsModalPatientId
    ? patients.find((p) => p.id === formsModalPatientId) || null
    : null;

  return (
    <>
      <div className="app-shell no-print">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          patients={patients}
          accountsCount={accounts.length}
          currentUser={currentUser}
          dbConnected={dbConnected}
          dbFileName={dbFileName}
        />

        <div className="main-area">
          <Topbar
            activeTab={activeTab}
            currentUser={currentUser}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenSwitchAccount={() => setShowSwitchAccountModal(true)}
            onLogout={() => {
              setCurrentUserId(null);
              setShowSwitchAccountModal(false);
            }}
          />

          <main className="content-wrap">
            {activeTab === 'dashboard' && (
              <DashboardView
                patients={filteredPatients}
                currentUser={currentUser}
                onNavigate={setActiveTab}
                onOpenPatientRecord={handleOpenPatientRecord}
                onSelectForVitals={handleSelectForVitals}
              />
            )}

            {activeTab === 'records' && (
              <RecordsView
                patients={filteredPatients}
                deletedPatients={deletedPatients}
                accounts={accounts}
                currentUser={currentUser}
                initialSelectedId={selectedRecordId}
                onUpdatePatient={handleUpdatePatient}
                onDeletePatient={handleDeletePatient}
                onRestorePatient={handleRestorePatient}
                onPermanentDeletePatient={handlePermanentDeletePatient}
                onPrintPatient={handleOpenFormsModal}
                onSelectForVitals={handleSelectForVitals}
                onNavigateReception={() => setActiveTab('reception')}
              />
            )}

            {activeTab === 'reception' && (
              <ReceptionView
                patients={filteredPatients}
                accounts={accounts}
                currentUser={currentUser}
                onRegisterPatient={handleRegisterPatient}
                onSelectForVitals={handleSelectForVitals}
              />
            )}

            {activeTab === 'vitals' && (
              <VitalsView
                patients={filteredPatients}
                selectedPatientId={selectedVitalId}
                onSelectPatient={setSelectedVitalId}
                onSaveVitals={handleSaveVitals}
                onPrintPatient={handleOpenFormsModal}
                currentUser={currentUser}
              />
            )}

            {activeTab === 'appointments' && (
              <AppointmentsView
                patients={filteredPatients}
                onLogCallReminder={handleLogCallReminder}
                onCheckInAppointment={handleCheckInAppointment}
                onOpenPatient={(p) => handleOpenPatientRecord(p.id)}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                patients={filteredPatients}
                accounts={accounts}
                auditLogs={auditLogs}
                dbConnected={dbConnected}
                dbFileName={dbFileName}
                currentUser={currentUser}
                onResetSampleData={handleResetSampleData}
                onImportBackup={handleImportBackup}
                onExportToast={showToast}
              />
            )}

            {activeTab === 'accounts' && (
              <AccountsView
                accounts={accounts}
                patients={patients}
                currentUser={currentUser}
                onAddAccount={handleAddAccount}
                onUpdateAccount={handleUpdateAccount}
                onDeleteAccount={handleDeleteAccount}
                onToggleActive={handleToggleAccountActive}
                onSwitchUser={(acc) => {
                  setCurrentUserId(acc.id);
                  showToast(
                    `Đã chuyển sang tài khoản: ${acc.fullName} (${ROLE_PERMISSIONS[acc.role].label})`
                  );
                }}
              />
            )}
          </main>
        </div>
      </div>

      {formsModalPatient && (
        <HospitalFormsModal
          patient={formsModalPatient}
          onClose={() => setFormsModalPatientId(null)}
          onExecutePrint={handleExecutePrint}
        />
      )}

      {showSwitchAccountModal && (
        <LoginScreen
          isModal
          accounts={accounts}
          onCancel={() => setShowSwitchAccountModal(false)}
          onLoginSuccess={(acc) => {
            setCurrentUserId(acc.id);
            setShowSwitchAccountModal(false);
            showToast(
              `Đã chuyển sang: ${acc.fullName} (${ROLE_PERMISSIONS[acc.role].label})`
            );
          }}
        />
      )}

      <PrintSlip config={printConfig} />

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        patients={patients}
        accountsCount={accounts.length}
        dbConnected={dbConnected}
        dbFileName={dbFileName}
      />

      {toast && (
        <div className="toast no-print" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
