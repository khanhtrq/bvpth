import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, UserPlus } from 'lucide-react';
import {
  ClinicRoom,
  DiseaseGroup,
  Gender,
  OutpatientRecord,
  PaymentType,
} from '../types/patient';
import {
  DISEASE_GROUP_META,
  TODAY_ISO,
  VISIT_STATUS_META,
  calculateAge,
} from '../utils/medical';

interface ReceptionViewProps {
  patients: OutpatientRecord[];
  onRegisterPatient: (record: OutpatientRecord) => void;
  onSelectForVitals: (patientId: string) => void;
}

const ROOMS: ClinicRoom[] = [
  'PK 01 - Khám Lao (Phân luồng riêng)',
  'PK 02 - Quản lý COPD & Hen phế quản',
  'PK 03 - Hô hấp Tổng quát',
  'PK 04 - Hậu lao & Phục hồi chức năng',
];

export const ReceptionView: React.FC<ReceptionViewProps> = ({
  patients,
  onRegisterPatient,
  onSelectForVitals,
}) => {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('1975-05-15');
  const [gender, setGender] = useState<Gender>('Nam');
  const [phone, setPhone] = useState('');
  const [cccd, setCccd] = useState('');
  const [address, setAddress] = useState('TP. Thanh Hóa, Tỉnh Thanh Hóa');
  const [paymentType, setPaymentType] = useState<PaymentType>('BHYT');
  const [bhytCode, setBhytCode] = useState('');
  const [diseaseGroup, setDiseaseGroup] = useState<DiseaseGroup>('ho_hap_khac');
  const [clinicRoom, setClinicRoom] = useState<ClinicRoom>('PK 03 - Hô hấp Tổng quát');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [allergies, setAllergies] = useState('Chưa ghi nhận');
  const [smokingHistory, setSmokingHistory] = useState('Không hút thuốc');

  // Respiratory & TB infection-control screening flags
  const [coughOver2Weeks, setCoughOver2Weeks] = useState(false);
  const [hemoptysis, setHemoptysis] = useState(false);
  const [eveningFever, setEveningFever] = useState(false);
  const [weightLoss, setWeightLoss] = useState(false);
  const [tbContact, setTbContact] = useState(false);

  const isSuspectedTB = useMemo(
    () =>
      diseaseGroup === 'lao' ||
      hemoptysis ||
      (coughOver2Weeks && (eveningFever || weightLoss || tbContact)),
    [diseaseGroup, hemoptysis, coughOver2Weeks, eveningFever, weightLoss, tbContact]
  );

  const handleDiseaseChange = (val: DiseaseGroup) => {
    setDiseaseGroup(val);
    setClinicRoom(DISEASE_GROUP_META[val].defaultRoom);
  };

  const toggleScreening = (
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    nextVal: boolean,
    forceTbIfHighRisk?: boolean
  ) => {
    setter(nextVal);
    if (nextVal && forceTbIfHighRisk) {
      setDiseaseGroup('lao');
      setClinicRoom('PK 01 - Khám Lao (Phân luồng riêng)');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    const effectiveGroup: DiseaseGroup = isSuspectedTB ? 'lao' : diseaseGroup;
    const effectiveRoom: ClinicRoom = isSuspectedTB
      ? 'PK 01 - Khám Lao (Phân luồng riêng)'
      : clinicRoom;

    const prefixMap: Record<DiseaseGroup, string> = {
      lao: 'L',
      copd: 'C',
      hen: 'H',
      ho_hap_khac: 'K',
    };
    const prefix = prefixMap[effectiveGroup];
    const samePrefixCount =
      patients.filter((p) => p.queueNumber.startsWith(prefix)).length + 1;
    const queueNumber = `${prefix}${String(samePrefixCount).padStart(2, '0')}`;
    const nextIdNum = 260107 + patients.length;

    const now = new Date();
    const checkInTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const newRecord: OutpatientRecord = {
      id: `BVP-${nextIdNum}`,
      queueNumber,
      fullName: fullName.trim(),
      dob,
      gender,
      phone: phone.trim() || 'Chưa cập nhật',
      cccd: cccd.trim() || 'Chưa cập nhật',
      address: address.trim(),
      paymentType,
      bhytCode: paymentType === 'BHYT' ? bhytCode.trim() : undefined,
      diseaseGroup: effectiveGroup,
      clinicRoom: effectiveRoom,
      status: 'cho_sinh_hieu',
      visitDate: TODAY_ISO,
      checkInTime,
      chiefComplaint:
        chiefComplaint.trim() ||
        (isSuspectedTB ? 'Sàng lọc triệu chứng nghi Lao phổi' : 'Khám chuyên khoa hô hấp'),
      allergies: allergies.trim() || 'Chưa ghi nhận',
      smokingHistory: smokingHistory.trim() || 'Không',
      screening: {
        coughOver2Weeks,
        hemoptysis,
        eveningFever,
        weightLoss,
        tbContact,
        isolationRequired: isSuspectedTB,
      },
      vitalHistory: [],
      treatment: {
        icd10: effectiveGroup === 'lao' ? 'Z03.0' : 'R05',
        diagnosis:
          effectiveGroup === 'lao'
            ? 'Nghi Lao phổi / Chờ bác sĩ khám & cận lâm sàng'
            : 'Chờ bác sĩ khám xác định chẩn đoán',
        regimenName: 'Chờ chỉ định của bác sĩ',
        phase: 'Mới tiếp đón',
        startDate: TODAY_ISO,
        medications: [],
        adherencePercent: 100,
        nextDispenseDate: '2026-12-28',
        doctorNotes: '',
        nursingCareChecklist: isSuspectedTB
          ? [
              { id: 'n1', label: 'Phát khẩu trang y tế & hướng dẫn lối đi phân luồng Lao', done: true },
              { id: 'n2', label: 'Hướng dẫn lấy mẫu đờm xét nghiệm tại buồng riêng', done: false },
            ]
          : [
              { id: 'n1', label: 'Đo sinh hiệu, SpO₂ và đánh giá mức độ khó thở mMRC', done: false },
              { id: 'n2', label: 'Hướng dẫn quy trình khám và lấy kết quả cận lâm sàng', done: false },
            ],
      },
      followUp: {
        nextAppointmentDate: '2026-12-28',
        reason: 'Tái khám theo hẹn của bác sĩ',
        status: 'sap_toi',
        riskLevel: 'thap',
      },
      assignedDoctor: 'BS.CKI Nguyễn Văn Hùng',
      assignedNurse: 'ĐD. Khánh Trịnh',
    };

    onRegisterPatient(newRecord);
    setFullName('');
    setPhone('');
    setCccd('');
    setBhytCode('');
    setChiefComplaint('');
    setCoughOver2Weeks(false);
    setHemoptysis(false);
    setEveningFever(false);
    setWeightLoss(false);
    setTbContact(false);
  };

  const todayPatients = patients.filter((p) => p.visitDate === TODAY_ISO);

  return (
    <div className="grid-main-side">
      {/* Registration Form */}
      <form className="card" onSubmit={handleSubmit}>
        <div className="card-header">
          <div>
            <div className="card-title">
              <UserPlus size={18} color="var(--primary)" />
              <span>Đăng ký tiếp đón người bệnh ngoại trú</span>
            </div>
            <div className="card-subtitle">
              Hệ thống tự động cảnh báo và điều phối luồng khám Lao riêng biệt khi có yếu tố nghi ngờ
            </div>
          </div>
        </div>

        <div className="form-grid" style={{ marginBottom: 14 }}>
          <div className="form-field">
            <label htmlFor="fullName">Họ và tên người bệnh *</label>
            <input
              id="fullName"
              required
              placeholder="VD: Nguyễn Văn An"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="dob">Ngày sinh</label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="gender">Giới tính</label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="phone">Số điện thoại liên hệ</label>
            <input
              id="phone"
              placeholder="09xx xxx xxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="paymentType">Đối tượng thanh toán</label>
            <select
              id="paymentType"
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value as PaymentType)}
            >
              <option value="BHYT">Bảo hiểm y tế (BHYT)</option>
              <option value="VienPhi">Viện phí tự túc</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="bhytCode">
              {paymentType === 'BHYT' ? 'Mã thẻ BHYT (15 ký tự)' : 'Số CCCD'}
            </label>
            {paymentType === 'BHYT' ? (
              <input
                id="bhytCode"
                placeholder="VD: DN43838..."
                value={bhytCode}
                onChange={(e) => setBhytCode(e.target.value)}
              />
            ) : (
              <input
                id="cccd"
                placeholder="038..."
                value={cccd}
                onChange={(e) => setCccd(e.target.value)}
              />
            )}
          </div>

          <div className="form-field full">
            <label htmlFor="address">Địa chỉ thường trú</label>
            <input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </div>

        {/* Respiratory Screening Box */}
        <div
          style={{
            padding: 14,
            borderRadius: 10,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-surface-soft)',
            marginBottom: 14,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldAlert size={16} color="var(--primary)" />
            <span>Sàng lọc triệu chứng hô hấp & kiểm soát nhiễm khuẩn Lao</span>
          </div>

          <div className="checkbox-grid">
            <label className={`checkbox-card ${coughOver2Weeks ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={coughOver2Weeks}
                onChange={(e) => toggleScreening(setCoughOver2Weeks, e.target.checked)}
              />
              <span>Ho khạc đờm kéo dài ≥ 2 tuần</span>
            </label>

            <label className={`checkbox-card ${hemoptysis ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={hemoptysis}
                onChange={(e) => toggleScreening(setHemoptysis, e.target.checked, true)}
              />
              <span>Ho ra máu (ưu tiên phân luồng ngay)</span>
            </label>

            <label className={`checkbox-card ${eveningFever ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={eveningFever}
                onChange={(e) => toggleScreening(setEveningFever, e.target.checked)}
              />
              <span>Sốt nhẹ về chiều / ra mồ hôi đêm</span>
            </label>

            <label className={`checkbox-card ${weightLoss ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={weightLoss}
                onChange={(e) => toggleScreening(setWeightLoss, e.target.checked)}
              />
              <span>Gầy sút cân không rõ nguyên nhân</span>
            </label>

            <label className={`checkbox-card ${tbContact ? 'checked' : ''}`} style={{ gridColumn: '1 / -1' }}>
              <input
                type="checkbox"
                checked={tbContact}
                onChange={(e) => toggleScreening(setTbContact, e.target.checked)}
              />
              <span>Có tiếp xúc gần với người mắc bệnh Lao phổi</span>
            </label>
          </div>

          {isSuspectedTB && (
            <div className="alert-banner critical" style={{ marginTop: 10 }}>
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>CẢNH BÁO PHÂN LUỒNG KIỂM SOÁT NHIỄM KHUẨN:</strong> Người bệnh có yếu tố
                nghi Lao. Hệ thống tự động định tuyến về{' '}
                <strong>PK 01 - Khám Lao (Phân luồng riêng)</strong>. Vui lòng phát khẩu trang y tế
                ngay tại quầy tiếp đón.
              </div>
            </div>
          )}
        </div>

        <div className="form-grid" style={{ marginBottom: 14 }}>
          <div className="form-field">
            <label htmlFor="diseaseGroup">Nhóm quản lý chuyên khoa</label>
            <select
              id="diseaseGroup"
              value={isSuspectedTB ? 'lao' : diseaseGroup}
              onChange={(e) => handleDiseaseChange(e.target.value as DiseaseGroup)}
            >
              <option value="lao">Lao phổi / Nghi lao</option>
              <option value="copd">COPD (Bệnh phổi tắc nghẽn mạn)</option>
              <option value="hen">Hen phế quản</option>
              <option value="ho_hap_khac">Hô hấp tổng quát / Hậu lao</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="clinicRoom">Phòng khám tiếp nhận</label>
            <select
              id="clinicRoom"
              value={isSuspectedTB ? 'PK 01 - Khám Lao (Phân luồng riêng)' : clinicRoom}
              onChange={(e) => setClinicRoom(e.target.value as ClinicRoom)}
            >
              {ROOMS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="allergies">Tiền sử dị ứng thuốc / thức ăn</label>
            <input
              id="allergies"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="smoking">Tiền sử hút thuốc lá / thuốc lào</label>
            <input
              id="smoking"
              value={smokingHistory}
              onChange={(e) => setSmokingHistory(e.target.value)}
            />
          </div>

          <div className="form-field full">
            <label htmlFor="chiefComplaint">Lý do đến khám</label>
            <textarea
              id="chiefComplaint"
              rows={2}
              placeholder="VD: Khó thở khi gắng sức, tái khám lĩnh thuốc COPD tháng 12..."
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={16} /> Cấp số thứ tự & Chuyển bàn Sinh hiệu
          </button>
        </div>
      </form>

      {/* Right Column: Today's Registered List */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Đã tiếp đón hôm nay ({todayPatients.length})</div>
            <div className="card-subtitle">Nhấn "Đo sinh hiệu" để chuyển nhanh cho Điều dưỡng</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {todayPatients.map((p) => (
            <div
              key={p.id}
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--border-light)',
                background: 'var(--bg-surface-soft)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="queue-chip tabular">{p.queueNumber}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.fullName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {calculateAge(p.dob)} tuổi • {p.gender} • {p.checkInTime} •{' '}
                      {p.paymentType === 'BHYT' ? 'BHYT' : 'Viện phí'}
                    </div>
                  </div>
                </div>
                <span className={`badge ${VISIT_STATUS_META[p.status].badgeClass}`}>
                  {VISIT_STATUS_META[p.status].label}
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <strong>Phòng:</strong> {p.clinicRoom}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                  {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                </span>
                {p.status === 'cho_sinh_hieu' && (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => onSelectForVitals(p.id)}
                  >
                    Đo sinh hiệu ngay
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
