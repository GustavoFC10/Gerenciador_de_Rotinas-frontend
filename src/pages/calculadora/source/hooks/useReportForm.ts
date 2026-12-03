import { useState, type ChangeEvent } from "react";

type ReportFormState = {
  nomeEmpresario: string;
  nomeEmpresa: string;
  data: string;
  local: string;
  nomeAssinante: string;
  funcaoAssinante: string;
};

export function useReportForm() {
  const [reportForm, setReportForm] = useState<ReportFormState>({
    nomeEmpresario: "",
    nomeEmpresa: "",
    data: "",
    local: "",
    nomeAssinante: "",
    funcaoAssinante: "",
  });

  function handleReportChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setReportForm((previous) => ({ ...previous, [name]: value }));
  }

  return {
    reportForm,
    handleReportChange,
  };
}
