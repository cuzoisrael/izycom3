// Static compliance calendar data with country/framework mapping

export type ComplianceFrequency = "annual" | "quarterly" | "monthly" | "ongoing";

export interface ComplianceTask {
  key: string;
  title: string;
  description?: string;
  month?: number; // 1-12 for annual tasks
  frequency: ComplianceFrequency;
  frameworks: string[];
  countries: string[]; // ISO codes: US, GB, EU, NG, AE, GLOBAL
  category: string;
}

export interface Country {
  code: string;
  name: string;
  flag: string;
  frameworks: string[];
}

export const COUNTRIES: Country[] = [
  { code: "US", name: "United States", flag: "🇺🇸", frameworks: ["SOX", "HIPAA", "PCI DSS", "NIST CSF", "CCPA", "FISMA"] },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", frameworks: ["UK GDPR", "PCI DSS", "ISO 27001", "UK Bribery Act", "FCA"] },
  { code: "EU", name: "European Union", flag: "🇪🇺", frameworks: ["GDPR", "NIS2", "DORA", "PCI DSS", "ISO 27001", "CSRD"] },
  { code: "NG", name: "Nigeria", flag: "🇳🇬", frameworks: ["NDPR", "NESREA", "CBN Guidelines", "ISO 27001", "FCPA", "Oil & Gas Content Act"] },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", frameworks: ["UAE PDPL", "NESA", "ADGM", "DIFC", "ISO 27001", "PCI DSS"] },
  { code: "CA", name: "Canada", flag: "🇨🇦", frameworks: ["PIPEDA", "PHIPA", "PCI DSS", "ISO 27001", "OSFI B-13", "CASL"] },
  { code: "AU", name: "Australia", flag: "🇦🇺", frameworks: ["Privacy Act", "APRA CPS 234", "Essential Eight", "PCI DSS", "ISO 27001", "SOCI Act"] },
  { code: "IN", name: "India", flag: "🇮🇳", frameworks: ["DPDP Act", "IT Act 2000", "RBI Guidelines", "SEBI", "ISO 27001", "PCI DSS"] },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", frameworks: ["POPIA", "King IV", "ISO 27001", "PCI DSS", "ECTA", "NCA"] },
  { code: "SG", name: "Singapore", flag: "🇸🇬", frameworks: ["PDPA", "MAS TRM", "Cybersecurity Act", "ISO 27001", "PCI DSS", "CSRO"] },
];

export const FRAMEWORK_COLORS: Record<string, string> = {
  "GDPR": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "UK GDPR": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "SOX": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "HIPAA": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "PCI DSS": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  "ISO 27001": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  "NIST CSF": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  "NDPR": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  "NESREA": "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300",
  "NIS2": "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  "DORA": "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  "UAE PDPL": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "NESA": "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  "CBN Guidelines": "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  "CCPA": "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/30 dark:text-fuchsia-300",
  "UK Bribery Act": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "FCPA": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "Oil & Gas Content Act": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "CSRD": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "FISMA": "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  "FCA": "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  "ADGM": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "DIFC": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  // Canada
  "PIPEDA": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "PHIPA": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "OSFI B-13": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  "CASL": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  // Australia
  "Privacy Act": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "APRA CPS 234": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "Essential Eight": "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  "SOCI Act": "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  // India
  "DPDP Act": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  "IT Act 2000": "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  "RBI Guidelines": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  "SEBI": "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  // South Africa
  "POPIA": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "King IV": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "ECTA": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  "NCA": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  // Singapore
  "PDPA": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "MAS TRM": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  "Cybersecurity Act": "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  "CSRO": "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
};

export const COMPLIANCE_TASKS: ComplianceTask[] = [
  // JANUARY
  { key: "jan-security-training", title: "Annual security awareness training kickoff", month: 1, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Training" },
  { key: "jan-policy-review", title: "Review and update information security policies", month: 1, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Policy" },
  { key: "jan-sox-q4", title: "SOX controls testing - Q4 review", month: 1, frequency: "annual", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "jan-vendor-attestations", title: "Vendor compliance attestations collection", month: 1, frequency: "annual", frameworks: ["ISO 27001", "SOX"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "jan-cyber-insurance", title: "Annual cyber insurance policy review", month: 1, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Risk" },
  { key: "jan-password-policy", title: "Password policy enforcement review", month: 1, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Access Control" },
  { key: "jan-acl-review", title: "Review access control lists", month: 1, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Access Control" },

  // FEBRUARY
  { key: "feb-gdpr-audit", title: "GDPR annual compliance audit", month: 2, frequency: "annual", frameworks: ["GDPR"], countries: ["EU", "GB"], category: "Audit" },
  { key: "feb-ndpr-audit", title: "NDPR annual compliance review", month: 2, frequency: "annual", frameworks: ["NDPR"], countries: ["NG"], category: "Audit" },
  { key: "feb-uae-pdpl-review", title: "UAE PDPL compliance assessment", month: 2, frequency: "annual", frameworks: ["UAE PDPL"], countries: ["AE"], category: "Audit" },
  { key: "feb-dpia", title: "Data protection impact assessments review", month: 2, frequency: "annual", frameworks: ["GDPR", "NDPR", "UAE PDPL"], countries: ["EU", "GB", "NG", "AE"], category: "Privacy" },
  { key: "feb-bcp-test", title: "Business continuity plan testing", month: 2, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "feb-dr-drill", title: "Disaster recovery drill", month: 2, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "feb-retention-review", title: "Review data retention and disposal policies", month: 2, frequency: "annual", frameworks: ["GDPR", "NDPR"], countries: ["GLOBAL"], category: "Data Management" },
  { key: "feb-ir-review", title: "Security incident response plan review", month: 2, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "feb-physical-security", title: "Physical security assessment", month: 2, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Physical Security" },

  // MARCH
  { key: "mar-sox-q1", title: "SOX controls testing - Q1", month: 3, frequency: "annual", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "mar-risk-assessment", title: "Risk assessment update", month: 3, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Risk" },
  { key: "mar-vendor-security", title: "Third-party vendor security reviews", month: 3, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "mar-pentest", title: "Penetration testing (annual)", month: 3, frequency: "annual", frameworks: ["PCI DSS", "ISO 27001"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "mar-encryption", title: "Review encryption protocols", month: 3, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Security" },
  { key: "mar-mobile-security", title: "Mobile device security review", month: 3, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Security" },
  { key: "mar-q1-reporting", title: "End of Q1 compliance reporting", month: 3, frequency: "annual", frameworks: ["SOX"], countries: ["GLOBAL"], category: "Reporting" },

  // APRIL
  { key: "apr-hipaa-risk", title: "HIPAA security risk analysis (annual)", month: 4, frequency: "annual", frameworks: ["HIPAA"], countries: ["US"], category: "Audit" },
  { key: "apr-privacy-policy", title: "Privacy policy updates and publication", month: 4, frequency: "annual", frameworks: ["GDPR", "CCPA", "NDPR", "UAE PDPL"], countries: ["GLOBAL"], category: "Privacy" },
  { key: "apr-background-checks", title: "Employee background checks renewal", month: 4, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "HR" },
  { key: "apr-ir-procedures", title: "Review incident response procedures", month: 4, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "apr-data-classification", title: "Data classification review", month: 4, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Data Management" },
  { key: "apr-vuln-assessment", title: "Vulnerability assessment", month: 4, frequency: "annual", frameworks: ["PCI DSS", "NIST CSF"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "apr-compliance-training", title: "Compliance training - mid-year refresher", month: 4, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Training" },

  // MAY
  { key: "may-iso-audit", title: "ISO 27001 internal audit", month: 5, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Audit" },
  { key: "may-metrics-review", title: "Information security metrics review", month: 5, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "may-backup-test", title: "Backup and recovery testing", month: 5, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "may-baa-review", title: "Review business associate agreements (HIPAA)", month: 5, frequency: "annual", frameworks: ["HIPAA"], countries: ["US"], category: "Third Party" },
  { key: "may-emergency-procedures", title: "Update emergency response procedures", month: 5, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "may-awareness-month", title: "Security awareness month activities", month: 5, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Training" },
  { key: "may-antimalware", title: "Review anti-malware protection", month: 5, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Security" },

  // JUNE
  { key: "jun-sox-q2", title: "SOX controls testing - Q2", month: 6, frequency: "annual", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "jun-pci-q2-scan", title: "PCI DSS quarterly vulnerability scans", month: 6, frequency: "annual", frameworks: ["PCI DSS"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "jun-mid-year-review", title: "Mid-year compliance posture review", month: 6, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "jun-risk-register", title: "Update risk register", month: 6, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Risk" },
  { key: "jun-dpa-review", title: "Review data processing agreements (GDPR)", month: 6, frequency: "annual", frameworks: ["GDPR"], countries: ["EU", "GB"], category: "Privacy" },
  { key: "jun-awareness-assessment", title: "Security awareness training assessment", month: 6, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Training" },
  { key: "jun-q2-reporting", title: "End of Q2 compliance reporting", month: 6, frequency: "annual", frameworks: ["SOX"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "jun-nis2-review", title: "NIS2 Directive compliance review", month: 6, frequency: "annual", frameworks: ["NIS2"], countries: ["EU"], category: "Audit" },

  // JULY
  { key: "jul-audit-log-review", title: "Annual audit log reviews", month: 7, frequency: "annual", frameworks: ["ISO 27001", "SOX"], countries: ["GLOBAL"], category: "Audit" },
  { key: "jul-ir-plan-update", title: "Review and update incident response plan", month: 7, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "jul-bia-update", title: "Business impact analysis update", month: 7, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "jul-tprm", title: "Third-party risk assessment", month: 7, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "jul-physical-access", title: "Review physical access controls", month: 7, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Physical Security" },
  { key: "jul-network-assessment", title: "Network security assessment", month: 7, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Security" },
  { key: "jul-gap-analysis", title: "Compliance gap analysis", month: 7, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Audit" },
  { key: "jul-nesrea-review", title: "NESREA environmental compliance review", month: 7, frequency: "annual", frameworks: ["NESREA"], countries: ["NG"], category: "Environmental" },
  { key: "jul-nesa-review", title: "NESA cybersecurity compliance check", month: 7, frequency: "annual", frameworks: ["NESA"], countries: ["AE"], category: "Security" },

  // AUGUST
  { key: "aug-policy-annual", title: "Information security policy annual review", month: 8, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Policy" },
  { key: "aug-training-refresher", title: "Employee security training - annual refresher", month: 8, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Training" },
  { key: "aug-breach-procedures", title: "Review data breach notification procedures", month: 8, frequency: "annual", frameworks: ["GDPR", "NDPR", "HIPAA"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "aug-awareness-materials", title: "Update security awareness materials", month: 8, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Training" },
  { key: "aug-vendor-mgmt", title: "Vendor management review", month: 8, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "aug-sod-review", title: "Review separation of duties controls", month: 8, frequency: "annual", frameworks: ["SOX", "ISO 27001"], countries: ["GLOBAL"], category: "Access Control" },
  { key: "aug-reg-change", title: "Regulatory change assessment", month: 8, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Compliance" },
  { key: "aug-cbn-review", title: "CBN Guidelines compliance assessment", month: 8, frequency: "annual", frameworks: ["CBN Guidelines"], countries: ["NG"], category: "Financial" },

  // SEPTEMBER
  { key: "sep-sox-q3", title: "SOX controls testing - Q3", month: 9, frequency: "annual", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "sep-pci-q3-scan", title: "PCI DSS quarterly vulnerability scans", month: 9, frequency: "annual", frameworks: ["PCI DSS"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "sep-pia", title: "Annual privacy impact assessment", month: 9, frequency: "annual", frameworks: ["GDPR", "CCPA", "NDPR"], countries: ["GLOBAL"], category: "Privacy" },
  { key: "sep-retention-schedules", title: "Review retention schedules", month: 9, frequency: "annual", frameworks: ["GDPR"], countries: ["GLOBAL"], category: "Data Management" },
  { key: "sep-bcp-review", title: "Business continuity plan review", month: 9, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "sep-incident-metrics", title: "Security incident metrics review", month: 9, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "sep-q3-reporting", title: "End of Q3 compliance reporting", month: 9, frequency: "annual", frameworks: ["SOX"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "sep-dora-review", title: "DORA digital operational resilience review", month: 9, frequency: "annual", frameworks: ["DORA"], countries: ["EU"], category: "Audit" },

  // OCTOBER
  { key: "oct-awareness-month", title: "Cybersecurity Awareness Month activities", month: 10, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Training" },
  { key: "oct-security-assessment", title: "Annual security assessment", month: 10, frequency: "annual", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "oct-cert-review", title: "Review all compliance certifications", month: 10, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Compliance" },
  { key: "oct-emergency-contacts", title: "Update emergency contact lists", month: 10, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Business Continuity" },
  { key: "oct-tabletop", title: "Annual tabletop exercise", month: 10, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "oct-access-cert", title: "Review access certification process", month: 10, frequency: "annual", frameworks: ["SOX", "ISO 27001"], countries: ["GLOBAL"], category: "Access Control" },
  { key: "oct-year-end-prep", title: "Prepare for year-end audits", month: 10, frequency: "annual", frameworks: ["SOX", "ISO 27001"], countries: ["GLOBAL"], category: "Audit" },

  // NOVEMBER
  { key: "nov-pre-audit", title: "Pre-audit readiness assessment", month: 11, frequency: "annual", frameworks: ["ISO 27001", "SOX"], countries: ["GLOBAL"], category: "Audit" },
  { key: "nov-policy-review", title: "Review all policies and procedures", month: 11, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Policy" },
  { key: "nov-risk-treatment", title: "Annual risk treatment plan review", month: 11, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Risk" },
  { key: "nov-docs-update", title: "Update compliance documentation", month: 11, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Documentation" },
  { key: "nov-vendor-compliance", title: "Year-end vendor compliance review", month: 11, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "nov-monitoring-review", title: "Review monitoring and alerting systems", month: 11, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Security" },
  { key: "nov-metrics-compilation", title: "Compliance metrics compilation", month: 11, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },

  // DECEMBER
  { key: "dec-sox-q4", title: "SOX controls testing - Q4", month: 12, frequency: "annual", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "dec-pci-q4-scan", title: "PCI DSS quarterly vulnerability scans", month: 12, frequency: "annual", frameworks: ["PCI DSS"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "dec-annual-review", title: "Annual compliance program review", month: 12, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "dec-board-reporting", title: "Board reporting on compliance status", month: 12, frequency: "annual", frameworks: ["SOX", "ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "dec-next-year-plan", title: "Next year's compliance plan development", month: 12, frequency: "annual", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Planning" },
  { key: "dec-holiday-security", title: "Holiday security reminders", month: 12, frequency: "annual", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Training" },
  { key: "dec-year-end-reporting", title: "End of year compliance reporting", month: 12, frequency: "annual", frameworks: ["SOX", "ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "dec-csrd-reporting", title: "CSRD sustainability reporting deadline", month: 12, frequency: "annual", frameworks: ["CSRD"], countries: ["EU"], category: "ESG" },

  // CANADA-SPECIFIC
  { key: "feb-pipeda-review", title: "PIPEDA annual compliance review", month: 2, frequency: "annual", frameworks: ["PIPEDA"], countries: ["CA"], category: "Privacy" },
  { key: "apr-phipa-audit", title: "PHIPA health information audit", month: 4, frequency: "annual", frameworks: ["PHIPA"], countries: ["CA"], category: "Audit" },
  { key: "jun-osfi-review", title: "OSFI B-13 technology risk assessment", month: 6, frequency: "annual", frameworks: ["OSFI B-13"], countries: ["CA"], category: "Risk" },
  { key: "sep-casl-compliance", title: "CASL anti-spam compliance review", month: 9, frequency: "annual", frameworks: ["CASL"], countries: ["CA"], category: "Compliance" },
  { key: "nov-pipeda-breach", title: "PIPEDA breach record annual review", month: 11, frequency: "annual", frameworks: ["PIPEDA"], countries: ["CA"], category: "Incident Response" },

  // AUSTRALIA-SPECIFIC
  { key: "jan-apra-234", title: "APRA CPS 234 information security compliance", month: 1, frequency: "annual", frameworks: ["APRA CPS 234"], countries: ["AU"], category: "Audit" },
  { key: "mar-essential-eight", title: "Essential Eight maturity assessment", month: 3, frequency: "annual", frameworks: ["Essential Eight"], countries: ["AU"], category: "Security Testing" },
  { key: "jun-privacy-act", title: "Privacy Act annual compliance review", month: 6, frequency: "annual", frameworks: ["Privacy Act"], countries: ["AU"], category: "Privacy" },
  { key: "aug-soci-review", title: "SOCI Act critical infrastructure review", month: 8, frequency: "annual", frameworks: ["SOCI Act"], countries: ["AU"], category: "Security" },
  { key: "oct-notifiable-breaches", title: "Notifiable Data Breaches scheme review", month: 10, frequency: "annual", frameworks: ["Privacy Act"], countries: ["AU"], category: "Incident Response" },

  // INDIA-SPECIFIC
  { key: "feb-dpdp-review", title: "DPDP Act annual compliance assessment", month: 2, frequency: "annual", frameworks: ["DPDP Act"], countries: ["IN"], category: "Privacy" },
  { key: "apr-rbi-guidelines", title: "RBI cybersecurity framework assessment", month: 4, frequency: "annual", frameworks: ["RBI Guidelines"], countries: ["IN"], category: "Audit" },
  { key: "jul-it-act-audit", title: "IT Act 2000 compliance audit", month: 7, frequency: "annual", frameworks: ["IT Act 2000"], countries: ["IN"], category: "Audit" },
  { key: "sep-sebi-review", title: "SEBI cybersecurity framework review", month: 9, frequency: "annual", frameworks: ["SEBI"], countries: ["IN"], category: "Security" },
  { key: "nov-cert-in-report", title: "CERT-In incident reporting review", month: 11, frequency: "annual", frameworks: ["IT Act 2000"], countries: ["IN"], category: "Incident Response" },

  // SOUTH AFRICA-SPECIFIC
  { key: "mar-popia-audit", title: "POPIA annual compliance audit", month: 3, frequency: "annual", frameworks: ["POPIA"], countries: ["ZA"], category: "Privacy" },
  { key: "may-king-iv", title: "King IV governance review", month: 5, frequency: "annual", frameworks: ["King IV"], countries: ["ZA"], category: "Governance" },
  { key: "jul-ecta-review", title: "ECTA electronic communications review", month: 7, frequency: "annual", frameworks: ["ECTA"], countries: ["ZA"], category: "Compliance" },
  { key: "sep-nca-review", title: "NCA consumer protection review", month: 9, frequency: "annual", frameworks: ["NCA"], countries: ["ZA"], category: "Compliance" },
  { key: "nov-popia-breach", title: "POPIA breach notification procedures review", month: 11, frequency: "annual", frameworks: ["POPIA"], countries: ["ZA"], category: "Incident Response" },

  // SINGAPORE-SPECIFIC
  { key: "jan-pdpa-review", title: "PDPA annual compliance review", month: 1, frequency: "annual", frameworks: ["PDPA"], countries: ["SG"], category: "Privacy" },
  { key: "apr-mas-trm", title: "MAS TRM technology risk assessment", month: 4, frequency: "annual", frameworks: ["MAS TRM"], countries: ["SG"], category: "Risk" },
  { key: "jun-cybersecurity-act", title: "Cybersecurity Act CII assessment", month: 6, frequency: "annual", frameworks: ["Cybersecurity Act"], countries: ["SG"], category: "Security" },
  { key: "aug-csro-review", title: "CSRO cybersecurity readiness review", month: 8, frequency: "annual", frameworks: ["CSRO"], countries: ["SG"], category: "Security" },
  { key: "oct-pdpa-dpo", title: "PDPA Data Protection Officer review", month: 10, frequency: "annual", frameworks: ["PDPA"], countries: ["SG"], category: "Governance" },

  // QUARTERLY
  { key: "q-sox-testing", title: "SOX controls testing", frequency: "quarterly", frameworks: ["SOX"], countries: ["US"], category: "Audit" },
  { key: "q-pci-scans", title: "PCI DSS vulnerability scans", frequency: "quarterly", frameworks: ["PCI DSS"], countries: ["GLOBAL"], category: "Security Testing" },
  { key: "q-kpi-reporting", title: "Compliance KPI reporting", frequency: "quarterly", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "q-risk-review", title: "Risk assessment review", frequency: "quarterly", frameworks: ["ISO 27001", "NIST CSF"], countries: ["GLOBAL"], category: "Risk" },
  { key: "q-mgmt-review", title: "Management review meetings", frequency: "quarterly", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Governance" },
  { key: "q-audit-remediation", title: "Audit findings remediation tracking", frequency: "quarterly", frameworks: ["ISO 27001", "SOX"], countries: ["GLOBAL"], category: "Audit" },

  // MONTHLY
  { key: "m-patch-mgmt", title: "Security patch management", frequency: "monthly", frameworks: ["NIST CSF", "ISO 27001"], countries: ["GLOBAL"], category: "Security" },
  { key: "m-access-reviews", title: "Access reviews", frequency: "monthly", frameworks: ["ISO 27001", "SOX"], countries: ["GLOBAL"], category: "Access Control" },
  { key: "m-incident-review", title: "Security incident review", frequency: "monthly", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "m-training-tracking", title: "Compliance training tracking", frequency: "monthly", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Training" },
  { key: "m-vendor-monitoring", title: "Vendor performance monitoring", frequency: "monthly", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Third Party" },
  { key: "m-security-metrics", title: "Security metrics reporting", frequency: "monthly", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Reporting" },
  { key: "m-policy-exceptions", title: "Policy exception reviews", frequency: "monthly", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Policy" },

  // ONGOING
  { key: "o-awareness-comms", title: "Security awareness communications", frequency: "ongoing", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Training" },
  { key: "o-vuln-mgmt", title: "Vulnerability management", frequency: "ongoing", frameworks: ["NIST CSF", "PCI DSS"], countries: ["GLOBAL"], category: "Security" },
  { key: "o-change-mgmt", title: "Change management compliance", frequency: "ongoing", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Governance" },
  { key: "o-log-monitoring", title: "Log monitoring and review", frequency: "ongoing", frameworks: ["NIST CSF", "PCI DSS"], countries: ["GLOBAL"], category: "Security" },
  { key: "o-incident-mgmt", title: "Incident management", frequency: "ongoing", frameworks: ["NIST CSF"], countries: ["GLOBAL"], category: "Incident Response" },
  { key: "o-exception-approval", title: "Exception approval process", frequency: "ongoing", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Governance" },
  { key: "o-doc-maintenance", title: "Documentation maintenance", frequency: "ongoing", frameworks: ["ISO 27001"], countries: ["GLOBAL"], category: "Documentation" },
];

export interface RegulatoryDeadline {
  framework: string;
  requirement: string;
  deadline: string;
  countries: string[];
}

export const REGULATORY_DEADLINES: RegulatoryDeadline[] = [
  { framework: "GDPR", requirement: "Data protection impact assessments", deadline: "As needed", countries: ["EU", "GB"] },
  { framework: "GDPR", requirement: "Breach notification", deadline: "Within 72 hours", countries: ["EU", "GB"] },
  { framework: "GDPR", requirement: "Data subject requests", deadline: "Within 30 days", countries: ["EU", "GB"] },
  { framework: "NDPR", requirement: "Data breach notification", deadline: "Within 72 hours", countries: ["NG"] },
  { framework: "NDPR", requirement: "Annual data audit filing", deadline: "March 15th", countries: ["NG"] },
  { framework: "NDPR", requirement: "Data subject access requests", deadline: "Within 30 days", countries: ["NG"] },
  { framework: "SOX", requirement: "Quarterly testing", deadline: "End of each quarter", countries: ["US"] },
  { framework: "SOX", requirement: "Annual assessment", deadline: "Fiscal year end", countries: ["US"] },
  { framework: "SOX", requirement: "Management certification", deadline: "Quarterly", countries: ["US"] },
  { framework: "HIPAA", requirement: "Security risk analysis", deadline: "Annual", countries: ["US"] },
  { framework: "HIPAA", requirement: "Policies review", deadline: "Annual", countries: ["US"] },
  { framework: "HIPAA", requirement: "Training", deadline: "Annual + upon hire", countries: ["US"] },
  { framework: "PCI DSS", requirement: "Quarterly scans", deadline: "End of each quarter", countries: ["GLOBAL"] },
  { framework: "PCI DSS", requirement: "Annual penetration test", deadline: "Once per year", countries: ["GLOBAL"] },
  { framework: "PCI DSS", requirement: "Annual self-assessment", deadline: "Once per year", countries: ["GLOBAL"] },
  { framework: "ISO 27001", requirement: "Internal audit", deadline: "Annual", countries: ["GLOBAL"] },
  { framework: "ISO 27001", requirement: "Management review", deadline: "Minimum annual", countries: ["GLOBAL"] },
  { framework: "ISO 27001", requirement: "Risk assessment", deadline: "Annual or as needed", countries: ["GLOBAL"] },
  { framework: "UAE PDPL", requirement: "Data breach notification", deadline: "Without delay", countries: ["AE"] },
  { framework: "UAE PDPL", requirement: "Data protection assessment", deadline: "Before high-risk processing", countries: ["AE"] },
  { framework: "NIS2", requirement: "Incident reporting (initial)", deadline: "Within 24 hours", countries: ["EU"] },
  { framework: "NIS2", requirement: "Incident reporting (full)", deadline: "Within 72 hours", countries: ["EU"] },
  { framework: "NESREA", requirement: "Environmental audit report", deadline: "Annual", countries: ["NG"] },
  { framework: "CBN Guidelines", requirement: "IT risk assessment", deadline: "Annual", countries: ["NG"] },
  { framework: "NESA", requirement: "Critical infrastructure assessment", deadline: "Annual", countries: ["AE"] },
  { framework: "CCPA", requirement: "Consumer request response", deadline: "Within 45 days", countries: ["US"] },
  { framework: "DORA", requirement: "ICT risk management framework review", deadline: "Annual", countries: ["EU"] },
  { framework: "CSRD", requirement: "Sustainability reporting", deadline: "Fiscal year end", countries: ["EU"] },
  // Canada
  { framework: "PIPEDA", requirement: "Breach notification to OPC", deadline: "As soon as feasible", countries: ["CA"] },
  { framework: "PIPEDA", requirement: "Breach record retention", deadline: "24 months", countries: ["CA"] },
  { framework: "PIPEDA", requirement: "Access requests", deadline: "Within 30 days", countries: ["CA"] },
  { framework: "OSFI B-13", requirement: "Technology risk self-assessment", deadline: "Annual", countries: ["CA"] },
  { framework: "CASL", requirement: "Consent review and documentation", deadline: "Ongoing", countries: ["CA"] },
  // Australia
  { framework: "Privacy Act", requirement: "Notifiable data breach report", deadline: "Within 30 days", countries: ["AU"] },
  { framework: "Privacy Act", requirement: "Privacy impact assessment", deadline: "Before new projects", countries: ["AU"] },
  { framework: "APRA CPS 234", requirement: "Information security capability assessment", deadline: "Annual", countries: ["AU"] },
  { framework: "APRA CPS 234", requirement: "Incident notification to APRA", deadline: "Within 72 hours", countries: ["AU"] },
  { framework: "Essential Eight", requirement: "Maturity model assessment", deadline: "Annual", countries: ["AU"] },
  { framework: "SOCI Act", requirement: "Critical infrastructure risk management", deadline: "Annual", countries: ["AU"] },
  // India
  { framework: "DPDP Act", requirement: "Data breach notification to Board", deadline: "Without delay", countries: ["IN"] },
  { framework: "DPDP Act", requirement: "Data principal rights response", deadline: "As prescribed", countries: ["IN"] },
  { framework: "IT Act 2000", requirement: "CERT-In incident reporting", deadline: "Within 6 hours", countries: ["IN"] },
  { framework: "RBI Guidelines", requirement: "Cyber security audit", deadline: "Annual", countries: ["IN"] },
  { framework: "RBI Guidelines", requirement: "Incident reporting to RBI", deadline: "Within 6 hours", countries: ["IN"] },
  { framework: "SEBI", requirement: "Cyber security framework review", deadline: "Annual", countries: ["IN"] },
  // South Africa
  { framework: "POPIA", requirement: "Breach notification to Information Regulator", deadline: "As soon as reasonably possible", countries: ["ZA"] },
  { framework: "POPIA", requirement: "Data subject access request", deadline: "Within 30 days", countries: ["ZA"] },
  { framework: "POPIA", requirement: "Impact assessment", deadline: "Before processing", countries: ["ZA"] },
  { framework: "King IV", requirement: "IT governance report", deadline: "Annual", countries: ["ZA"] },
  { framework: "ECTA", requirement: "Electronic communications compliance", deadline: "Ongoing", countries: ["ZA"] },
  // Singapore
  { framework: "PDPA", requirement: "Data breach notification to PDPC", deadline: "Within 3 days", countries: ["SG"] },
  { framework: "PDPA", requirement: "Access and correction requests", deadline: "Within 30 days", countries: ["SG"] },
  { framework: "MAS TRM", requirement: "Technology risk management review", deadline: "Annual", countries: ["SG"] },
  { framework: "MAS TRM", requirement: "Incident reporting to MAS", deadline: "Within 1 hour", countries: ["SG"] },
  { framework: "Cybersecurity Act", requirement: "CII compliance audit", deadline: "Annual", countries: ["SG"] },
  { framework: "Cybersecurity Act", requirement: "Cybersecurity incident reporting", deadline: "Within 2 hours", countries: ["SG"] },
];

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function getTasksForCountry(countryCode: string): ComplianceTask[] {
  return COMPLIANCE_TASKS.filter(t =>
    t.countries.includes("GLOBAL") || t.countries.includes(countryCode)
  );
}

export function getDeadlinesForCountry(countryCode: string): RegulatoryDeadline[] {
  return REGULATORY_DEADLINES.filter(d =>
    d.countries.includes("GLOBAL") || d.countries.includes(countryCode)
  );
}
