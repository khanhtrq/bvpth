import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  ClipboardList,
  FileText,
  FlaskConical,
  Pill,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { HospitalFormType, OutpatientRecord } from '../types/patient';
import { LungEmblem } from './LungEmblem';
import {
  DISEASE_GROUP_META,
  MMRC_LABELS,
  TODAY_ISO,
  calculateAge,
  calculateBMI,
  formatDateVN,
} from '../utils/medical';

export interface PrintFormConfig {
  patient: OutpatientRecord;
  formType: HospitalFormType;
  selectedLabOrders: string[];
  labOrderNote: string;
  prepChecklist: string[];
  dotsDaysSupply: number;
}

const PULMONARY_LAB_ORDER_PRESETS = [
  'Soi đờm trực tiếp tìm AFB (2 mẫu: tại chỗ & sáng sớm)',
  'Xét nghiệm GeneXpert MTB/RIF (đờm — phát hiện Lao & kháng Rifampicin)',
  'Nuôi cấy vi khuẩn Lao (MGIT) & Kháng sinh đồ',
  'Chụp X-quang ngực thẳng kỹ thuật số',
  'Chụp cắt lớp vi tính (CLVT / CT) lồng ngực',
  'Đo chức năng hô hấp (Hô hấp ký + Test hồi phục phế quản)',
  'Sinh hóa máu theo dõi độc tính gan/thận (AST, ALT, Bilirubin, Creatinin, Acid Uric)',
  'Tổng phân tích tế bào máu ngoại vi (CTM) & Đường máu đói',
  'Tư vấn & xét nghiệm sàng lọc HIV tự nguyện',
];

const FOLLOWUP_PREP_PRESETS = [
  'Mang theo thẻ BHYT / CCCD gắn chip và Sổ khám bệnh ngoại trú',
  'Mang theo vỉ thuốc đã uống hoặc bình xịt/hít cũ để Điều dưỡng kiểm tra kỹ thuật',
  'Lấy mẫu đờm khạc sâu buổi sáng sớm vào lọ sạch trước khi ăn sáng (nếu hẹn XN đờm)',
  'Nhịn ăn sáng từ 22h tối hôm trước nếu có chỉ định xét nghiệm máu / men gan',
];

export function getTbDoseByWeight(weightKg?: number): string {
  if (!weightKg) return 'Theo cân nặng thực tế (cần cân người bệnh trước khi phát thuốc)';
  if (weightKg < 38) return '2 viên RHZE hoặc RHE / ngày (nhóm cân nặng 30–37 kg)';
  if (weightKg <= 54) return '3 viên RHZE hoặc RHE / ngày (nhóm cân nặng 38–54 kg)';
  if (weightKg <= 70) return '4 viên RHZE hoặc RHE / ngày (nhóm cân nặng 55–70 kg)';
  return '5 viên RHZE hoặc RHE / ngày (nhóm cân nặng > 70 kg)';
}

interface HospitalFormsModalProps {
  patient: OutpatientRecord;
  onClose: () => void;
  onExecutePrint: (config: PrintFormConfig) => void;
}

export const HospitalFormsModal: React.FC<HospitalFormsModalProps> = ({
  patient,
  onClose,
  onExecutePrint,
}) => {
  const defaultType: HospitalFormType =
    patient.diseaseGroup === 'lao'
      ? 'tb_dots_card'
      : patient.diseaseGroup === 'copd' || patient.diseaseGroup === 'hen'
        ? 'action_plan'
        : 'summary';

  const [formType, setFormType] = useState<HospitalFormType>(defaultType);
  const [selectedLabOrders, setSelectedLabOrders] = useState<string[]>(() =>
    patient.diseaseGroup === 'lao'
      ? [
          PULMONARY_LAB_ORDER_PRESETS[0],
          PULMONARY_LAB_ORDER_PRESETS[1],
          PULMONARY_LAB_ORDER_PRESETS[3],
          PULMONARY_LAB_ORDER_PRESETS[6],
        ]
      : [
          PULMONARY_LAB_ORDER_PRESETS[3],
          PULMONARY_LAB_ORDER_PRESETS[5],
        ]
  );
  const [labOrderNote, setLabOrderNote] = useState(
    patient.diseaseGroup === 'lao'
      ? 'Lưu ý lấy đờm tại buồng thông thoáng riêng biệt theo quy trình kiểm soát nhiễm khuẩn.'
      : 'Đo hô hấp ký trước và sau test giãn phế quản Salbutamol 400mcg.'
  );
  const [prepChecklist, setPrepChecklist] = useState<string[]>(
    patient.diseaseGroup === 'lao'
      ? FOLLOWUP_PREP_PRESETS
      : [FOLLOWUP_PREP_PRESETS[0], FOLLOWUP_PREP_PRESETS[1]]
  );
  const [dotsDaysSupply, setDotsDaysSupply] = useState(30);

  useEffect(() => {
    setFormType(defaultType);
  }, [patient.id]);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const formTabs: { id: HospitalFormType; label: string; icon: React.ReactNode }[] = [
    { id: 'summary', label: '1. Tóm tắt Bệnh án', icon: <FileText size={14} /> },
    { id: 'lab_order', label: '2. Phiếu Chỉ định CLS Phổi', icon: <FlaskConical size={14} /> },
    { id: 'tb_dots_card', label: '3. Phiếu Cấp thuốc Lao DOTS', icon: <Pill size={14} /> },
    { id: 'action_plan', label: '4. Kế hoạch Hành động COPD/Hen', icon: <ShieldCheck size={14} /> },
    { id: 'appointment_slip', label: '5. Giấy Hẹn Tái khám', icon: <CalendarClock size={14} /> },
  ];

  const config: PrintFormConfig = {
    patient,
    formType,
    selectedLabOrders,
    labOrderNote,
    prepChecklist,
    dotsDaysSupply,
  };

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ width: 'min(980px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <ClipboardList size={19} color="var(--primary-dark)" />
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                Biểu mẫu & Phiếu khám chuyên khoa — Bệnh viện Phổi Thanh Hóa
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Người bệnh: <strong>{patient.fullName}</strong> ({patient.id}) •{' '}
                {DISEASE_GROUP_META[patient.diseaseGroup].label}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        {/* Form selector bar */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            padding: '10px 18px',
            borderBottom: '1px solid var(--border-light)',
            background: 'var(--bg-surface-soft)',
            flexWrap: 'wrap',
          }}
        >
          {formTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`filter-chip ${formType === t.id ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={() => setFormType(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="modal-body">
          {/* Optional custom controls per form */}
          {formType === 'lab_order' && (
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <strong style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>
                Tích chọn các xét nghiệm / cận lâm sàng cần in trên Phiếu chỉ định:
              </strong>
              <div className="checkbox-grid">
                {PULMONARY_LAB_ORDER_PRESETS.map((item) => (
                  <label key={item} className="checkbox-card">
                    <input
                      type="checkbox"
                      checked={selectedLabOrders.includes(item)}
                      onChange={() =>
                        toggleItem(selectedLabOrders, setSelectedLabOrders, item)
                      }
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <div className="form-field" style={{ marginTop: 10 }}>
                <label>Lời dặn lấy mẫu / Lưu ý kỹ thuật</label>
                <input
                  value={labOrderNote}
                  onChange={(e) => setLabOrderNote(e.target.value)}
                />
              </div>
            </div>
          )}

          {formType === 'tb_dots_card' && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-accent-soft)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 13 }}>
                <strong>Gợi ý liều thuốc chống Lao theo cân nặng ({patient.vitals?.weight || 'chưa cân'} kg):</strong>{' '}
                {getTbDoseByWeight(patient.vitals?.weight)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Số ngày cấp thuốc:</label>
                <select
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: '1px solid var(--border-strong)',
                    background: '#ffffff',
                  }}
                  value={dotsDaysSupply}
                  onChange={(e) => setDotsDaysSupply(Number(e.target.value))}
                >
                  <option value={14}>14 ngày (2 tuần)</option>
                  <option value={28}>28 ngày (4 tuần)</option>
                  <option value={30}>30 ngày (1 tháng)</option>
                </select>
              </div>
            </div>
          )}

          {formType === 'appointment_slip' && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <strong style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>
                Dặn dò chuẩn bị trước buổi tái khám (hiển thị trên Giấy hẹn):
              </strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {FOLLOWUP_PREP_PRESETS.map((item) => (
                  <label key={item} className="checkbox-card">
                    <input
                      type="checkbox"
                      checked={prepChecklist.includes(item)}
                      onChange={() => toggleItem(prepChecklist, setPrepChecklist, item)}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Visual Live Form Preview */}
          <div
            style={{
              padding: 20,
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              background: '#ffffff',
            }}
          >
            <HospitalFormDocument config={config} />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Đóng
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onExecutePrint(config)}
          >
            <Printer size={15} /> In biểu mẫu này / Lưu PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export const HospitalFormDocument: React.FC<{ config: PrintFormConfig }> = ({
  config,
}) => {
  const { patient, formType, selectedLabOrders, labOrderNote, prepChecklist, dotsDaysSupply } =
    config;
  const bmi = patient.vitals
    ? calculateBMI(patient.vitals.weight, patient.vitals.height)
    : null;

  const titles: Record<HospitalFormType, string> = {
    summary: 'Tóm Tắt Bệnh Án Ngoại Trú & Phiếu Theo Dõi Sinh Hiệu',
    lab_order: 'Phiếu Chỉ Định Cận Lâm Sàng Chuyên Khoa Phổi',
    tb_dots_card: 'Phiếu Khám & Cấp Thuốc Lao Ngoại Trú (Theo Dõi DOTS)',
    action_plan: 'Đơn Thuốc Ngoại Trú & Kế Hoạch Hành Động COPD / Hen Phế Quản',
    appointment_slip: 'Giấy Hẹn Tái Khám Ngoại Trú Chuyên Khoa Phổi',
  };

  return (
    <div style={{ color: '#111', fontSize: 13, lineHeight: 1.55 }}>
      {/* Hospital Official Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid #163024',
          paddingBottom: 10,
          marginBottom: 14,
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LungEmblem size={64} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 12 }}>SỞ Y TẾ TỈNH THANH HÓA</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#104f33' }}>
              BỆNH VIỆN PHỔI THANH HÓA
            </div>
            <div style={{ fontSize: 11.5 }}>
              Khoa Khám bệnh & Quản lý Người bệnh Ngoại trú
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 12 }}>
          <div>
            <strong>Mã Hồ sơ:</strong> {patient.id} • <strong>STT:</strong> {patient.queueNumber}
          </div>
          <div>
            <strong>Ngày lập:</strong> {formatDateVN(TODAY_ISO)}
          </div>
          <div>{patient.clinicRoom}</div>
        </div>
      </div>

      <h2
        style={{
          textAlign: 'center',
          fontSize: 15.5,
          fontWeight: 700,
          marginBottom: 14,
          textTransform: 'uppercase',
          color: '#104f33',
        }}
      >
        {titles[formType]}
      </h2>

      {/* Shared Patient Identification Block */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '4px 16px',
          marginBottom: 12,
          padding: 10,
          border: '1px solid #c8ddd0',
          borderRadius: 6,
          background: '#fafdfb',
        }}
      >
        <div>
          <strong>Họ và tên:</strong> {patient.fullName}
        </div>
        <div>
          <strong>Tuổi / Giới:</strong> {calculateAge(patient.dob)} tuổi ({patient.gender})
        </div>
        <div>
          <strong>Đối tượng:</strong>{' '}
          {patient.paymentType === 'BHYT'
            ? `BHYT (${patient.bhytCode || '—'})`
            : 'Viện phí'}
        </div>
        <div>
          <strong>Điện thoại:</strong> {patient.phone}
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <strong>Địa chỉ:</strong> {patient.address}
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <strong>Chẩn đoán:</strong> [{patient.treatment.icd10}] {patient.treatment.diagnosis}
        </div>
      </div>

      {/* FORM 1: OUTPATIENT SUMMARY */}
      {formType === 'summary' && (
        <>
          <div style={{ border: '1px solid #bbb', padding: 10, marginBottom: 10, borderRadius: 6 }}>
            <div style={{ fontWeight: 700, marginBottom: 5 }}>I. DẤU HIỆU SINH TỒN</div>
            {patient.vitals ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
                <div>SpO₂: <strong>{patient.vitals.spo2}%</strong></div>
                <div>Mạch: {patient.vitals.pulse} l/p</div>
                <div>HA: {patient.vitals.bpSys}/{patient.vitals.bpDia} mmHg</div>
                <div>Nhịp thở: {patient.vitals.respRate} l/p</div>
                <div>Nhiệt độ: {patient.vitals.temperature}°C</div>
                <div>Cân nặng / BMI: {patient.vitals.weight}kg ({bmi?.value})</div>
                <div style={{ gridColumn: '1 / -1' }}>
                  Khó thở mMRC: {MMRC_LABELS[patient.vitals.mmrcScore]}
                </div>
              </div>
            ) : (
              <div>Chưa đo sinh hiệu.</div>
            )}
          </div>

          <div style={{ border: '1px solid #bbb', padding: 10, marginBottom: 10, borderRadius: 6 }}>
            <div style={{ fontWeight: 700, marginBottom: 5 }}>II. PHÁC ĐỒ & ĐƠN THUỐC NGOẠI TRÚ</div>
            <div><strong>Phác đồ:</strong> {patient.treatment.regimenName}</div>
            {patient.treatment.medications.length > 0 && (
              <ul style={{ marginLeft: 18, marginTop: 4 }}>
                {patient.treatment.medications.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            )}
            {patient.labResults.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <strong>Cận lâm sàng gần nhất:</strong>
                <ul style={{ marginLeft: 18, marginTop: 3 }}>
                  {patient.labResults.slice(0, 3).map((l) => (
                    <li key={l.id}>
                      [{formatDateVN(l.date)}] {l.testName}: {l.result}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div style={{ marginTop: 6 }}>
              <strong>Hẹn tái khám:</strong> {formatDateVN(patient.followUp.nextAppointmentDate)} —{' '}
              {patient.followUp.reason}
            </div>
          </div>
        </>
      )}

      {/* FORM 2: PULMONARY LAB ORDER */}
      {formType === 'lab_order' && (
        <div style={{ border: '1px solid #bbb', padding: 12, marginBottom: 12, borderRadius: 6 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>
            DANH MỤC CHỈ ĐỊNH XÉT NGHIỆM / CHẨN ĐOÁN HÌNH ẢNH ({selectedLabOrders.length} mục)
          </div>
          <ol style={{ marginLeft: 20, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {selectedLabOrders.map((item, idx) => (
              <li key={idx}>
                <strong>{item}</strong>
              </li>
            ))}
          </ol>
          {labOrderNote && (
            <div style={{ marginTop: 10, padding: 8, background: '#f5fbf7', border: '1px solid #cde2d5', borderRadius: 4 }}>
              <strong>Hướng dẫn lấy mẫu & kỹ thuật:</strong> {labOrderNote}
            </div>
          )}
        </div>
      )}

      {/* FORM 3: TB DOTS DISPENSING CARD */}
      {formType === 'tb_dots_card' && (
        <>
          <div style={{ border: '1px solid #bbb', padding: 12, marginBottom: 10, borderRadius: 6 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              I. THÔNG TIN PHÁC ĐỒ CHỐNG LAO & LĨNH THUỐC NGOẠI TRÚ
            </div>
            <div><strong>Phác đồ áp dụng:</strong> {patient.treatment.regimenName}</div>
            <div>
              <strong>Giai đoạn hiện tại:</strong> {patient.treatment.phase || 'Đang theo dõi'} •{' '}
              <strong>Cân nặng:</strong> {patient.vitals?.weight || '—'} kg
            </div>
            <div>
              <strong>Liều khuyến nghị theo cân nặng:</strong>{' '}
              {getTbDoseByWeight(patient.vitals?.weight)}
            </div>
            <div>
              <strong>Số ngày cấp thuốc đợt này:</strong> {dotsDaysSupply} ngày •{' '}
              <strong>Ngày lĩnh thuốc kế tiếp:</strong>{' '}
              {formatDateVN(patient.followUp.nextAppointmentDate)}
            </div>
            <div style={{ marginTop: 6 }}>
              <strong>Chi tiết thuốc cấp phát:</strong>
              <ul style={{ marginLeft: 18, marginTop: 3 }}>
                {patient.treatment.medications.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ border: '1px solid #bbb', padding: 10, marginBottom: 10, borderRadius: 6 }}>
            <div style={{ fontWeight: 700, marginBottom: 5 }}>
              II. DẶN DÒ PHÒNG LÂY NHIỄM & DẤU HIỆU CẦN ĐẾN VIỆN NGAY
            </div>
            <ul style={{ marginLeft: 18 }}>
              <li>Uống thuốc đúng giờ (tốt nhất trước ăn sáng 1 giờ), KHÔNG tự ý ngừng thuốc khi thấy đỡ ho.</li>
              <li>Đeo khẩu trang y tế khi tiếp xúc người khác, khạc đờm vào cốc có nắp đậy và mở cửa thông thoáng.</li>
              <li>
                <strong>Báo ngay cho Bác sĩ/Điều dưỡng nếu có:</strong> Vàng da, vàng mắt, buồn nôn nôn nhiều, nổi mẩn ngứa toàn thân, mờ mắt hoặc tê bì tay chân.
              </li>
            </ul>
          </div>
        </>
      )}

      {/* FORM 4: COPD / ASTHMA ACTION PLAN */}
      {formType === 'action_plan' && (
        <>
          <div style={{ border: '1px solid #bbb', padding: 10, marginBottom: 10, borderRadius: 6 }}>
            <div style={{ fontWeight: 700, marginBottom: 5 }}>I. THUỐC DUY TRÌ & CẮT CƠN HẰNG NGÀY</div>
            <ul style={{ marginLeft: 18 }}>
              {patient.treatment.medications.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
            <div style={{ marginTop: 6, fontSize: 12 }}>
              <strong>Kỹ thuật điều dưỡng nhắc lại:</strong> Lắc kỹ bình xịt định liều (MDI), thở ra hết trước khi hít sâu chậm, nín thở 10 giây; súc miệng & nhổ bỏ ngay sau khi hít thuốc có ICS.
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginBottom: 10 }}>
            <div style={{ padding: 8, borderRadius: 6, background: '#e8f7ee', border: '1px solid #9fd4b4' }}>
              <strong style={{ color: '#146c43' }}>● VÙNG XANH — ỔN ĐỊNH:</strong> Thở dễ, ít ho đờm, ngủ ngon, sinh hoạt bình thường → Tiếp tục dùng thuốc dự phòng hằng ngày theo đơn & tập thở chúm môi.
            </div>
            <div style={{ padding: 8, borderRadius: 6, background: '#fef6e4', border: '1px solid #f0c975' }}>
              <strong style={{ color: '#9a5b04' }}>● VÙNG VÀNG — CẢNH BÁO ĐỢT CẤP:</strong> Khó thở tăng, khò khè về đêm, đờm nhiều/đổi màu vàng xanh, phải xịt thuốc cắt cơn nhiều hơn → Dùng thuốc cắt cơn theo hướng dẫn và đi tái khám sớm tại BV Phổi Thanh Hóa.
            </div>
            <div style={{ padding: 8, borderRadius: 6, background: '#fdecec', border: '1px solid #f0a8a8' }}>
              <strong style={{ color: '#b42318' }}>● VÙNG ĐỎ — CẤP CỨU NGAY:</strong> Khó thở dữ dội nói không hết câu, tím môi/đầu ngón tay, SpO₂ &lt; 90%, không đáp ứng thuốc xịt cắt cơn → ĐẾN CẤP CỨU NGAY HOẶC GỌI 115!
            </div>
          </div>
        </>
      )}

      {/* FORM 5: APPOINTMENT SLIP */}
      {formType === 'appointment_slip' && (
        <div style={{ border: '1px solid #bbb', padding: 12, marginBottom: 12, borderRadius: 6 }}>
          <div style={{ fontSize: 14, marginBottom: 8 }}>
            <strong>Ngày hẹn tái khám:</strong>{' '}
            <span style={{ fontSize: 15, fontWeight: 700, color: '#104f33' }}>
              {formatDateVN(patient.followUp.nextAppointmentDate)}
            </span>{' '}
            (Giờ hành chính: 07h00 – 11h30 / 13h30 – 17h00)
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>Nội dung lần tái khám:</strong> {patient.followUp.reason}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>Địa điểm tiếp nhận:</strong> {patient.clinicRoom} — Bệnh viện Phổi Thanh Hóa
          </div>
          {prepChecklist.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <strong>Người bệnh cần chuẩn bị khi đến tái khám:</strong>
              <ul style={{ marginLeft: 18, marginTop: 4 }}>
                {prepChecklist.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Signatures */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          marginTop: 20,
          textAlign: 'center',
        }}
      >
        <div>
          <strong>ĐIỀU DƯỠNG PHỤ TRÁCH</strong>
          <div style={{ fontSize: 11.5, fontStyle: 'italic' }}>(Ký, ghi rõ họ tên)</div>
          <div style={{ marginTop: 44, fontWeight: 600 }}>{patient.assignedNurse}</div>
        </div>
        <div>
          <strong>BÁC SĨ KHÁM BỆNH</strong>
          <div style={{ fontSize: 11.5, fontStyle: 'italic' }}>(Ký, ghi rõ họ tên)</div>
          <div style={{ marginTop: 44, fontWeight: 600 }}>{patient.assignedDoctor}</div>
        </div>
      </div>
    </div>
  );
};
