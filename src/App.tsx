import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { INITIAL_OUTPATIENTS } from './data/mockData';
import { ActiveTab, OutpatientRecord, UserRole, VitalSigns } from './types/patient';
import { ROLE_META, TODAY_ISO, formatDateVN } from './utils/medical';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { ReceptionView } from './components/ReceptionView';
import { VitalsView } from './components/VitalsView';
import { RecordsView } from './components/RecordsView';
import { AppointmentsView } from './components/AppointmentsView';
import { ReportsView } from './components/ReportsView';
import { PatientDetailModal } from './components/PatientDetailModal';
import { PrintSlip } from './components/PrintSlip';

const STORAGE_KEY = 'bv_phoi_thanh_hoa_outpatients_v1';

export default function App() {
  const [patients, setPatients] = useState<OutpatientRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial sample dataset
    }
    return INITIAL_OUTPATIENTS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [role, setRole] = useState<UserRole>('dieu_duong');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVitalId, setSelectedVitalId] = useState<string | null>(null);
  const [modalPatientId, setModalPatientId] = useState<string | null>(null);
  const [printPatient, setPrintPatient] = useState<OutpatientRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // Ignore storage quota issues
    }
  }, [patients]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3200);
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
        (p.bhytCode || '').toLowerCase().includes(q) ||
        p.treatment.diagnosis.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  const handleRegisterPatient = (record: OutpatientRecord) => {
    setPatients((prev) => [record, ...prev]);
    showToast(
      `Đã tiếp đón ${record.fullName} — Số thứ tự ${record.queueNumber} (${record.clinicRoom})`
    );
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
        };
      })
    );
    showToast(
      moveToDoctor
        ? 'Đã lưu dấu hiệu sinh tồn và chuyển người bệnh vào hàng chờ khám Bác sĩ'
        : 'Đã lưu tạm dấu hiệu sinh tồn'
    );
  };

  const handleUpdatePatient = (updated: OutpatientRecord) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    showToast(`Đã cập nhật hồ sơ ngoại trú cho ${updated.fullName}`);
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

  const handleResetSampleData = () => {
    setPatients(INITIAL_OUTPATIENTS);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Đã khôi phục toàn bộ dữ liệu mẫu Bệnh viện Phổi Thanh Hóa');
  };

  const modalPatient = modalPatientId
    ? patients.find((p) => p.id === modalPatientId) || null
    : null;

  return (
    <>
      <div className="app-shell no-print">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          patients={patients}
        />

        <div className="main-area">
          <Topbar
            activeTab={activeTab}
            role={role}
            onRoleChange={(nextRole) => {
              setRole(nextRole);
              showToast(`Đã chuyển sang vai trò: ${ROLE_META[nextRole].label}`);
            }}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main className="content-wrap">
            {activeTab === 'dashboard' && (
              <DashboardView
                patients={filteredPatients}
                role={role}
                onNavigate={setActiveTab}
                onOpenPatient={(p) => setModalPatientId(p.id)}
                onSelectForVitals={handleSelectForVitals}
              />
            )}

            {activeTab === 'reception' && (
              <ReceptionView
                patients={filteredPatients}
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
                staffName={ROLE_META[role].staffName}
              />
            )}

            {activeTab === 'records' && (
              <RecordsView
                patients={filteredPatients}
                onOpenPatient={(p) => setModalPatientId(p.id)}
                onPrintPatient={handlePrintPatient}
              />
            )}

            {activeTab === 'appointments' && (
              <AppointmentsView
                patients={filteredPatients}
                onLogCallReminder={handleLogCallReminder}
                onCheckInAppointment={handleCheckInAppointment}
                onOpenPatient={(p) => setModalPatientId(p.id)}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                patients={filteredPatients}
                onResetSampleData={handleResetSampleData}
                onExportToast={showToast}
              />
            )}
          </main>
        </div>
      </div>

      {modalPatient && (
        <PatientDetailModal
          patient={modalPatient}
          role={role}
          onClose={() => setModalPatientId(null)}
          onUpdatePatient={handleUpdatePatient}
          onPrint={handlePrintPatient}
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
