import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { INITIAL_ACCOUNTS, INITIAL_OUTPATIENTS } from './data/mockData';
import {
  ActiveTab,
  OutpatientRecord,
  StaffAccount,
  VitalSigns,
} from './types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO, formatDateVN } from './utils/medical';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { ReceptionView } from './components/ReceptionView';
import { VitalsView } from './components/VitalsView';
import { RecordsView } from './components/RecordsView';
import { AppointmentsView } from './components/AppointmentsView';
import { ReportsView } from './components/ReportsView';
import { AccountsView } from './components/AccountsView';
import { LoginScreen } from './components/LoginModal';
import { PrintSlip } from './components/PrintSlip';

const PATIENTS_STORAGE_KEY = 'bv_phoi_thanh_hoa_outpatients_v3';
const DELETED_PATIENTS_STORAGE_KEY = 'bv_phoi_thanh_hoa_deleted_v3';
const ACCOUNTS_STORAGE_KEY = 'bv_phoi_thanh_hoa_accounts_v3';
const SESSION_STORAGE_KEY = 'bv_phoi_thanh_hoa_session_v3';

export default function App() {
  const [patients, setPatients] = useState<OutpatientRecord[]>(() => {
    try {
      const saved = localStorage.getItem(PATIENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_OUTPATIENTS;
  });

  const [accounts, setAccounts] = useState<StaffAccount[]>(() => {
    try {
      const saved = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_ACCOUNTS;
  });

  const [deletedPatients, setDeletedPatients] = useState<OutpatientRecord[]>(() => {
    try {
      const saved = localStorage.getItem(DELETED_PATIENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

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
  const [printPatient, setPrintPatient] = useState<OutpatientRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === currentUserId) || null,
    [accounts, currentUserId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // ignore
    }
  }, [patients]);

  useEffect(() => {
    try {
      localStorage.setItem(
        DELETED_PATIENTS_STORAGE_KEY,
        JSON.stringify(deletedPatients)
      );
    } catch {
      // ignore
    }
  }, [deletedPatients]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3400);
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

  const handleRegisterPatient = (record: OutpatientRecord) => {
    setPatients((prev) => [record, ...prev]);
    setSelectedRecordId(record.id);
    showToast(
      `Đã tiếp đón ${record.fullName} — STT ${record.queueNumber} (${record.addressDetail.commune}, ${record.addressDetail.province})`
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

  const handleSaveVitals = (
    patientId: string,
    vitals: VitalSigns,
    moveToDoctor: boolean
  ) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          vitals,
          status: moveToDoctor ? 'cho_kham_bs' : p.status,
          visitLogs: [
            {
              id: `log-${Date.now()}`,
              date: TODAY_ISO,
              type: 'dieu_duong',
              author: currentUser.fullName,
              summary: `Đo sinh hiệu: SpO₂ ${vitals.spo2}%, Mạch ${vitals.pulse} l/p, HA ${vitals.bpSys}/${vitals.bpDia} mmHg, Nhịp thở ${vitals.respRate} l/p, Cân nặng ${vitals.weight} kg.`,
            },
            ...p.visitLogs,
          ],
        };
      })
    );
    showToast(
      moveToDoctor
        ? 'Đã lưu sinh hiệu và chuyển người bệnh sang hàng chờ khám Bác sĩ'
        : 'Đã lưu tạm dấu hiệu sinh tồn'
    );
  };

  const handleUpdatePatient = (updated: OutpatientRecord) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    showToast(`Đã lưu thay đổi bệnh án ngoại trú cho ${updated.fullName}`);
  };

  const handleDeletePatient = (patientId: string) => {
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
    if (selectedRecordId === patientId) {
      setSelectedRecordId(null);
    }
    showToast(
      `Đã chuyển hồ sơ ${target.id} — ${target.fullName} vào Thùng rác (chỉ Admin khôi phục được)`
    );
  };

  const handleRestorePatient = (patientId: string) => {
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
    showToast(`Đã khôi phục hồ sơ ${restored.id} — ${restored.fullName}`);
  };

  const handlePermanentDeletePatient = (patientId: string) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền xóa vĩnh viễn hồ sơ.');
      return;
    }
    const target = deletedPatients.find((p) => p.id === patientId);
    setDeletedPatients((prev) => prev.filter((p) => p.id !== patientId));
    showToast(
      target
        ? `Đã xóa vĩnh viễn hồ sơ ${target.id} — ${target.fullName}`
        : 'Đã xóa vĩnh viễn hồ sơ'
    );
  };

  const handleLogCallReminder = (
    patientId: string,
    note: string,
    newDate?: string
  ) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const nextDate = newDate || p.followUp.nextAppointmentDate;
        const nextStatus =
          newDate && newDate > TODAY_ISO
            ? 'sap_toi'
            : newDate === TODAY_ISO
              ? 'hom_nay'
              : p.followUp.status;
        return {
          ...p,
          followUp: {
            ...p.followUp,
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
            ...p.visitLogs,
          ],
        };
      })
    );
    showToast('Đã lưu nhật ký gọi điện nhắc lịch tái khám');
  };

  const handleCheckInAppointment = (patientId: string) => {
    const now = new Date();
    const checkInTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              visitDate: TODAY_ISO,
              checkInTime,
              status: 'cho_sinh_hieu',
              followUp: { ...p.followUp, status: 'da_den' },
              visitLogs: [
                {
                  id: `log-${Date.now()}`,
                  date: TODAY_ISO,
                  type: 'dieu_duong',
                  author: currentUser.fullName,
                  summary: 'Người bệnh đến tái khám theo lịch hẹn — Chuyển đo sinh hiệu.',
                },
                ...p.visitLogs,
              ],
            }
          : p
      )
    );
    setSelectedVitalId(patientId);
    setActiveTab('vitals');
    showToast('Đã tiếp đón người bệnh tái khám vào hàng chờ đo sinh hiệu hôm nay');
  };

  const handlePrintPatient = (patient: OutpatientRecord) => {
    setPrintPatient(patient);
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  const handleAddAccount = (account: StaffAccount) => {
    setAccounts((prev) => [...prev, account]);
    showToast(
      `Đã tạo tài khoản ${account.fullName} (${ROLE_PERMISSIONS[account.role].label})`
    );
  };

  const handleUpdateAccount = (updated: StaffAccount, previousName?: string) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a))
    );
    // Sync renamed staff name across assigned patient records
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
    showToast(`Đã cập nhật thông tin tài khoản ${updated.fullName}`);
  };

  const handleDeleteAccount = (accountId: string, reassignToName?: string) => {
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
            visitLogs: [
              {
                id: `log-${Date.now()}-${p.id}`,
                date: TODAY_ISO,
                type: 'dieu_duong',
                author: currentUser.fullName,
                summary: `Bàn giao phụ trách hồ sơ từ ${target.fullName} sang ${reassignToName}.`,
              },
              ...p.visitLogs,
            ],
          };
        })
      );
    }

    showToast(
      reassignToName
        ? `Đã xóa tài khoản ${target.fullName} và bàn giao hồ sơ sang ${reassignToName}`
        : `Đã xóa tài khoản ${target.fullName} khỏi hệ thống`
    );
  };

  const handleToggleAccountActive = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, active: !a.active } : a))
    );
    showToast('Đã cập nhật trạng thái hoạt động của tài khoản nhân sự');
  };

  const handleImportBackup = (
    nextPatients: OutpatientRecord[],
    nextAccounts: StaffAccount[]
  ) => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền nạp bản sao lưu.');
      return;
    }
    setPatients(nextPatients);
    setAccounts(nextAccounts);
    setDeletedPatients([]);
    if (!nextAccounts.some((a) => a.id === currentUserId)) {
      setCurrentUserId(nextAccounts[0]?.id || null);
    }
    showToast(
      `Đã phục hồi thành công ${nextPatients.length} hồ sơ và ${nextAccounts.length} tài khoản!`
    );
  };

  const handleResetSampleData = () => {
    if (!ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords) {
      showToast('Chỉ tài khoản Quản trị (Admin) mới có quyền khôi phục dữ liệu mẫu.');
      return;
    }
    setPatients(INITIAL_OUTPATIENTS);
    setAccounts(INITIAL_ACCOUNTS);
    setDeletedPatients([]);
    setCurrentUserId(INITIAL_ACCOUNTS[0].id);
    localStorage.removeItem(PATIENTS_STORAGE_KEY);
    localStorage.removeItem(DELETED_PATIENTS_STORAGE_KEY);
    localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
    showToast('Đã khôi phục bộ dữ liệu mẫu Bệnh viện Phổi Thanh Hóa');
  };

  return (
    <>
      <div className="app-shell no-print">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          patients={patients}
          accountsCount={accounts.length}
          currentUser={currentUser}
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
                onPrintPatient={handlePrintPatient}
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
                onPrintPatient={handlePrintPatient}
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

      <PrintSlip patient={printPatient} />

      {toast && (
        <div className="toast no-print" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
