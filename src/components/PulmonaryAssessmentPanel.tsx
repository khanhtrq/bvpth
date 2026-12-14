import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Shield } from 'lucide-react';
import { OutpatientRecord, PulmonaryScores } from '../types/patient';
import { TODAY_ISO, formatDateVN } from '../utils/medical';

interface PulmonaryAssessmentPanelProps {
  patient: OutpatientRecord;
  canEdit: boolean;
  onSaveScores: (scores: PulmonaryScores, summaryLog: string) => void;
}

const CAT_QUESTIONS = [
  { low: 'Tôi hoàn toàn không ho', high: 'Tôi ho liên tục' },
  { low: 'Phổi không có đờm', high: 'Phổi có rất nhiều đờm' },
  { low: 'Không hề nặng ngực', high: 'Cảm giác nặng ngực rất nhiều' },
  { low: 'Không khó thở khi lên dốc/cầu thang', high: 'Rất khó thở khi lên dốc/cầu thang' },
  { low: 'Không bị hạn chế sinh hoạt tại nhà', high: 'Rất hạn chế mọi việc tại nhà' },
  { low: 'Tự tin rời khỏi nhà dù mắc bệnh phổi', high: 'Không hề tự tin khi ra khỏi nhà' },
  { low: 'Tôi ngủ rất ngon giấc', high: 'Tôi không ngủ ngon do bệnh phổi' },
  { low: 'Tôi tràn đầy năng lượng', high: 'Tôi hoàn toàn không còn sức lực' },
];

const ACT_QUESTIONS = [
  'Trong 4 tuần qua, bệnh hen cản trở công việc/sinh hoạt của bạn ở mức độ nào?',
  'Trong 4 tuần qua, tần suất bạn bị khó thở là bao nhiêu?',
  'Trong 4 tuần qua, triệu chứng hen (khò khè, ho, tức ngực) có làm bạn thức giấc ban đêm không?',
  'Trong 4 tuần qua, bạn dùng thuốc xịt cắt cơn (Salbutamol/Ventolin) thường xuyên thế nào?',
  'Bạn tự đánh giá mức độ kiểm soát bệnh hen của mình trong 4 tuần qua?',
];

export const PulmonaryAssessmentPanel: React.FC<PulmonaryAssessmentPanelProps> = ({
  patient,
  canEdit,
  onSaveScores,
}) => {
  const existing = patient.treatment.pulmonaryScores || {};

  // TB DOTS Tracker state
  const [tbMonth, setTbMonth] = useState<1 | 2 | 3 | 4 | 5 | 6>(
    existing.tbCurrentMonth || 1
  );
  const [m2, setM2] = useState<'chua_lam' | 'am_tinh' | 'duong_tinh'>(
    existing.tbSputumMilestones?.month2 || 'chua_lam'
  );
  const [m5, setM5] = useState<'chua_lam' | 'am_tinh' | 'duong_tinh'>(
    existing.tbSputumMilestones?.month5 || 'chua_lam'
  );
  const [m6, setM6] = useState<'chua_lam' | 'am_tinh' | 'duong_tinh'>(
    existing.tbSputumMilestones?.month6 || 'chua_lam'
  );

  // CAT Calculator (8 items, 0-5 each -> 0-40)
  const [catAnswers, setCatAnswers] = useState<number[]>(() => {
    const base = existing.catScore ? Math.round(existing.catScore / 8) : 2;
    return Array(8).fill(Math.min(5, Math.max(0, base)));
  });

  // ACT Calculator (5 items, 1-5 each -> 5-25)
  const [actAnswers, setActAnswers] = useState<number[]>(() => {
    const base = existing.actScore ? Math.round(existing.actScore / 5) : 4;
    return Array(5).fill(Math.min(5, Math.max(1, base)));
  });

  useEffect(() => {
    const s = patient.treatment.pulmonaryScores || {};
    setTbMonth(s.tbCurrentMonth || 1);
    setM2(s.tbSputumMilestones?.month2 || 'chua_lam');
    setM5(s.tbSputumMilestones?.month5 || 'chua_lam');
    setM6(s.tbSputumMilestones?.month6 || 'chua_lam');
    const cBase = s.catScore !== undefined ? Math.round(s.catScore / 8) : 2;
    setCatAnswers(Array(8).fill(Math.min(5, Math.max(0, cBase))));
    const aBase = s.actScore !== undefined ? Math.round(s.actScore / 5) : 4;
    setActAnswers(Array(5).fill(Math.min(5, Math.max(1, aBase))));
  }, [patient.id]);

  const catTotal = catAnswers.reduce((s, v) => s + v, 0);
  const actTotal = actAnswers.reduce((s, v) => s + v, 0);

  const catInterpretation =
    catTotal < 10
      ? { label: 'Ảnh hưởng nhẹ (<10)', badge: 'badge-other' }
      : catTotal <= 20
        ? { label: 'Ảnh hưởng trung bình (10–20)', badge: 'badge-copd' }
        : catTotal <= 30
          ? { label: 'Ảnh hưởng nặng (21–30)', badge: 'badge-tb' }
          : { label: 'Ảnh hưởng rất nặng (>30)', badge: 'badge-tb' };

  const actInterpretation =
    actTotal === 25
      ? { label: 'Kiểm soát hoàn toàn (25đ)', badge: 'badge-other' }
      : actTotal >= 20
        ? { label: 'Kiểm soát tốt (20–24đ)', badge: 'badge-asthma' }
        : { label: 'Chưa kiểm soát (≤19đ — cần xem lại bậc điều trị)', badge: 'badge-tb' };

  const saveTB = () => {
    onSaveScores(
      {
        ...existing,
        tbCurrentMonth: tbMonth,
        tbSputumMilestones: { month2: m2, month5: m5, month6: m6 },
      },
      `Cập nhật lộ trình Lao DOTS: Tháng ${tbMonth}/6 (Mốc đờm T2: ${m2}, T5: ${m5}, T6: ${m6}).`
    );
  };

  const saveCAT = () => {
    onSaveScores(
      { ...existing, catScore: catTotal, catUpdatedAt: TODAY_ISO },
      `Đánh giá thang điểm CAT (COPD): ${catTotal}/40 điểm — ${catInterpretation.label}.`
    );
  };

  const saveACT = () => {
    onSaveScores(
      { ...existing, actScore: actTotal, actUpdatedAt: TODAY_ISO },
      `Đánh giá thang điểm ACT (Hen phế quản): ${actTotal}/25 điểm — ${actInterpretation.label}.`
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {!canEdit && (
        <div className="alert-banner warning" style={{ fontSize: 12.5 }}>
          <Shield size={15} />
          <span>Chế độ chỉ xem. Vui lòng dùng tài khoản Điều dưỡng, Bác sĩ hoặc Quản trị để lưu thang điểm.</span>
        </div>
      )}

      {/* TB DOTS 6-MONTH TRACKER */}
      {(patient.diseaseGroup === 'lao' || existing.tbCurrentMonth) && (
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-surface-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
              <ClipboardCheck size={17} color="var(--primary)" />
              <span>Lộ trình điều trị Lao ngoại trú 6 tháng (DOTS — 2RHZE / 4RHE)</span>
            </div>
            <span className="badge badge-other tabular">
              Đang ở Tháng {tbMonth}/6 ({tbMonth <= 2 ? 'Giai đoạn Tấn công' : 'Giai đoạn Duy trì'})
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
              gap: 8,
            }}
          >
            {([1, 2, 3, 4, 5, 6] as const).map((m) => {
              const reached = m <= tbMonth;
              const isCurrent = m === tbMonth;
              return (
                <button
                  key={m}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setTbMonth(m)}
                  style={{
                    padding: '10px 6px',
                    borderRadius: 8,
                    border: `1.5px solid ${
                      isCurrent
                        ? 'var(--primary)'
                        : reached
                          ? 'var(--success-border)'
                          : 'var(--border-light)'
                    }`,
                    background: isCurrent
                      ? 'var(--primary)'
                      : reached
                        ? 'var(--success-bg)'
                        : '#ffffff',
                    color: isCurrent ? '#ffffff' : 'var(--text-main)',
                    cursor: canEdit ? 'pointer' : 'default',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>Tháng {m}</div>
                  <div style={{ fontSize: 10.5, opacity: 0.9 }}>
                    {m <= 2 ? 'RHZE (Tấn công)' : 'RHE (Duy trì)'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label>Mốc XN đờm cuối Tháng 2</label>
              <select
                disabled={!canEdit}
                value={m2}
                onChange={(e) => setM2(e.target.value as typeof m2)}
              >
                <option value="chua_lam">Chưa làm</option>
                <option value="am_tinh">AFB Âm tính (Đạt)</option>
                <option value="duong_tinh">AFB Dương tính (Cảnh báo)</option>
              </select>
            </div>
            <div className="form-field">
              <label>Mốc XN đờm Tháng 5</label>
              <select
                disabled={!canEdit}
                value={m5}
                onChange={(e) => setM5(e.target.value as typeof m5)}
              >
                <option value="chua_lam">Chưa làm</option>
                <option value="am_tinh">AFB Âm tính (Đạt)</option>
                <option value="duong_tinh">AFB Dương tính (Nghi thất bại)</option>
              </select>
            </div>
            <div className="form-field">
              <label>Mốc XN đờm cuối Tháng 6</label>
              <select
                disabled={!canEdit}
                value={m6}
                onChange={(e) => setM6(e.target.value as typeof m6)}
              >
                <option value="chua_lam">Chưa làm</option>
                <option value="am_tinh">AFB Âm tính (Khỏi bệnh)</option>
                <option value="duong_tinh">AFB Dương tính</option>
              </select>
            </div>
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={saveTB}>
                <CheckCircle2 size={14} /> Lưu tiến độ Lao DOTS
              </button>
            </div>
          )}
        </div>
      )}

      {/* COPD CAT CALCULATOR */}
      {(patient.diseaseGroup === 'copd' || patient.diseaseGroup === 'ho_hap_khac') && (
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-surface-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: 14 }}>
                Bảng điểm đánh giá COPD — CAT (COPD Assessment Test, 0–40 điểm)
              </strong>
              {existing.catUpdatedAt && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Lần lưu gần nhất ({formatDateVN(existing.catUpdatedAt)}):{' '}
                  <strong>{existing.catScore}/40 điểm</strong>
                </div>
              )}
            </div>
            <span className={`badge ${catInterpretation.badge} tabular`}>
              Tổng hiện tại: {catTotal}/40 — {catInterpretation.label}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {CAT_QUESTIONS.map((q, idx) => (
              <div
                key={idx}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  background: '#ffffff',
                  border: '1px solid var(--border-light)',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  gap: 10,
                  alignItems: 'center',
                  fontSize: 12.5,
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>
                  {idx + 1}. {q.low}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0, 1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      disabled={!canEdit}
                      onClick={() =>
                        setCatAnswers((prev) =>
                          prev.map((v, i) => (i === idx ? score : v))
                        )
                      }
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        border: '1px solid var(--border-strong)',
                        background:
                          catAnswers[idx] === score ? 'var(--primary)' : '#ffffff',
                        color: catAnswers[idx] === score ? '#ffffff' : 'var(--text-main)',
                        fontWeight: 700,
                        cursor: canEdit ? 'pointer' : 'default',
                      }}
                    >
                      {score}
                    </button>
                  ))}
                </div>
                <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{q.high}</span>
              </div>
            ))}
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={saveCAT}>
                <CheckCircle2 size={14} /> Lưu điểm CAT ({catTotal}/40) vào bệnh án
              </button>
            </div>
          )}
        </div>
      )}

      {/* ASTHMA ACT CALCULATOR */}
      {(patient.diseaseGroup === 'hen' || patient.diseaseGroup === 'ho_hap_khac') && (
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-surface-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: 14 }}>
                Bảng điểm kiểm soát Hen phế quản — ACT (Asthma Control Test, 5–25 điểm)
              </strong>
              {existing.actUpdatedAt && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Lần lưu gần nhất ({formatDateVN(existing.actUpdatedAt)}):{' '}
                  <strong>{existing.actScore}/25 điểm</strong>
                </div>
              )}
            </div>
            <span className={`badge ${actInterpretation.badge} tabular`}>
              Tổng hiện tại: {actTotal}/25 — {actInterpretation.label}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ACT_QUESTIONS.map((q, idx) => (
              <div
                key={idx}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  background: '#ffffff',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  fontSize: 12.5,
                }}
              >
                <span style={{ flex: 1, minWidth: 220 }}>
                  <strong>Câu {idx + 1}:</strong> {q}
                </span>
                <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Kém</span>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      disabled={!canEdit}
                      onClick={() =>
                        setActAnswers((prev) =>
                          prev.map((v, i) => (i === idx ? score : v))
                        )
                      }
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        border: '1px solid var(--border-strong)',
                        background:
                          actAnswers[idx] === score ? 'var(--primary)' : '#ffffff',
                        color: actAnswers[idx] === score ? '#ffffff' : 'var(--text-main)',
                        fontWeight: 700,
                        cursor: canEdit ? 'pointer' : 'default',
                      }}
                    >
                      {score}
                    </button>
                  ))}
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tốt</span>
                </div>
              </div>
            ))}
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={saveACT}>
                <CheckCircle2 size={14} /> Lưu điểm ACT ({actTotal}/25) vào bệnh án
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
