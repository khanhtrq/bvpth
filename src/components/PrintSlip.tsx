import React from 'react';
import { HospitalFormDocument, PrintFormConfig } from './HospitalFormsModal';

interface PrintSlipProps {
  config: PrintFormConfig | null;
}

export const PrintSlip: React.FC<PrintSlipProps> = ({ config }) => {
  if (!config) return null;

  return (
    <div className="print-only print-slip">
      <HospitalFormDocument config={config} />
    </div>
  );
};
