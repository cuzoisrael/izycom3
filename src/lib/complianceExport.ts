import jsPDF from "jspdf";
import { type ComplianceTask, type RegulatoryDeadline, MONTH_NAMES, COUNTRIES } from "./complianceData";

export function exportComplianceCSV(
  tasks: ComplianceTask[],
  deadlines: RegulatoryDeadline[],
  countryCode: string,
  year: number,
  completedKeys: Set<string>
) {
  const country = COUNTRIES.find(c => c.code === countryCode);
  const rows: string[][] = [
    ["IZYCOM CONSULTS LTD - GRC COMPLIANCE CALENDAR " + year],
    ["Country: " + (country?.name || countryCode)],
    [],
    ["Month", "Task", "Frequency", "Frameworks", "Category", "Status"],
  ];

  // Annual tasks by month
  for (let m = 1; m <= 12; m++) {
    const monthTasks = tasks.filter(t => t.month === m);
    monthTasks.forEach(t => {
      const key = `${t.key}-${year}-${m}-`;
      rows.push([
        MONTH_NAMES[m - 1],
        t.title,
        t.frequency,
        t.frameworks.join("; "),
        t.category,
        completedKeys.has(key) ? "Completed" : "Pending",
      ]);
    });
  }

  // Quarterly
  rows.push([]);
  rows.push(["QUARTERLY TASKS"]);
  tasks.filter(t => t.frequency === "quarterly").forEach(t => {
    rows.push(["All Quarters", t.title, "Quarterly", t.frameworks.join("; "), t.category, ""]);
  });

  // Monthly
  rows.push([]);
  rows.push(["MONTHLY TASKS"]);
  tasks.filter(t => t.frequency === "monthly").forEach(t => {
    rows.push(["Every Month", t.title, "Monthly", t.frameworks.join("; "), t.category, ""]);
  });

  // Ongoing
  rows.push([]);
  rows.push(["ONGOING TASKS"]);
  tasks.filter(t => t.frequency === "ongoing").forEach(t => {
    rows.push(["Ongoing", t.title, "Ongoing", t.frameworks.join("; "), t.category, ""]);
  });

  // Deadlines
  rows.push([]);
  rows.push(["REGULATORY DEADLINES"]);
  rows.push(["Framework", "Requirement", "Deadline"]);
  deadlines.forEach(d => {
    rows.push([d.framework, d.requirement, d.deadline]);
  });

  const csv = rows.map(r => r.map(c => `"${(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IZYCOM_Compliance_Calendar_${year}_${countryCode}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCompliancePDF(
  tasks: ComplianceTask[],
  deadlines: RegulatoryDeadline[],
  countryCode: string,
  year: number,
  completedKeys: Set<string>
) {
  const country = COUNTRIES.find(c => c.code === countryCode);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  let y = 20;

  const addHeader = () => {
    doc.setFillColor(30, 58, 95);
    doc.rect(0, 0, pw, 50, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("GRC COMPLIANCE CALENDAR " + year, pw / 2, 20, { align: "center" });
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("IZYCOM CONSULTS LTD", pw / 2, 30, { align: "center" });
    doc.setFontSize(10);
    doc.text(`${country?.flag || ""} ${country?.name || countryCode} — Frameworks: ${country?.frameworks.join(", ") || ""}`, pw / 2, 40, { align: "center" });
    y = 60;
  };

  const checkPage = (needed: number) => {
    if (y + needed > ph - 20) {
      doc.addPage();
      y = 20;
    }
  };

  const drawSectionHeader = (title: string) => {
    checkPage(15);
    doc.setFillColor(30, 58, 95);
    doc.roundedRect(15, y, pw - 30, 8, 1, 1, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(title, 20, y + 5.5);
    y += 12;
  };

  const drawTask = (task: ComplianceTask, completed: boolean) => {
    checkPage(10);
    // Checkbox
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.3);
    doc.rect(20, y - 3, 4, 4);
    if (completed) {
      doc.setFillColor(34, 139, 34);
      doc.rect(20.5, y - 2.5, 3, 3, "F");
    }
    // Title
    doc.setTextColor(completed ? 150 : 30, completed ? 150 : 30, completed ? 150 : 30);
    doc.setFontSize(9);
    doc.setFont("helvetica", completed ? "normal" : "bold");
    doc.text(task.title, 28, y);
    // Frameworks
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text(task.frameworks.join(" | ") + " — " + task.category, 28, y + 4);
    y += 9;
  };

  addHeader();

  // Annual tasks by month
  for (let m = 1; m <= 12; m++) {
    const monthTasks = tasks.filter(t => t.month === m);
    if (monthTasks.length === 0) continue;
    drawSectionHeader(MONTH_NAMES[m - 1].toUpperCase());
    monthTasks.forEach(t => {
      const key = `${t.key}-${year}-${m}-`;
      drawTask(t, completedKeys.has(key));
    });
    y += 3;
  }

  // Quarterly
  const qTasks = tasks.filter(t => t.frequency === "quarterly");
  if (qTasks.length > 0) {
    drawSectionHeader("QUARTERLY ACTIVITIES");
    qTasks.forEach(t => drawTask(t, false));
    y += 3;
  }

  // Monthly
  const mTasks = tasks.filter(t => t.frequency === "monthly");
  if (mTasks.length > 0) {
    drawSectionHeader("MONTHLY ACTIVITIES");
    mTasks.forEach(t => drawTask(t, false));
    y += 3;
  }

  // Ongoing
  const oTasks = tasks.filter(t => t.frequency === "ongoing");
  if (oTasks.length > 0) {
    drawSectionHeader("ONGOING ACTIVITIES");
    oTasks.forEach(t => drawTask(t, false));
    y += 3;
  }

  // Deadlines
  drawSectionHeader("REGULATORY DEADLINES");
  deadlines.forEach(d => {
    checkPage(8);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 58, 95);
    doc.text(d.framework, 20, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);
    doc.text(d.requirement, 55, y);
    doc.setTextColor(100, 100, 100);
    doc.text(d.deadline, pw - 20, y, { align: "right" });
    y += 6;
  });

  // Footer on last page
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text(`Generated by IZYCOM Consults Ltd — ${new Date().toLocaleDateString()}`, pw / 2, ph - 10, { align: "center" });

  doc.save(`IZYCOM_Compliance_Calendar_${year}_${countryCode}.pdf`);
}
