import jsPDF from "jspdf";

interface CertificateData {
  recipientName: string;
  courseName: string;
  completionDate: string;
  certificateId: string;
  instructorName?: string;
}

export const generateCertificatePDF = (data: CertificateData): void => {
  const { recipientName, courseName, completionDate, certificateId, instructorName } = data;
  
  // Create PDF in landscape orientation
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Background color - Navy blue
  doc.setFillColor(30, 58, 95); // #1e3a5f
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Inner white certificate area
  const margin = 15;
  const innerWidth = pageWidth - (margin * 2);
  const innerHeight = pageHeight - (margin * 2);
  
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, margin, innerWidth, innerHeight, 3, 3, "F");

  // Gold decorative border
  doc.setDrawColor(201, 162, 39); // #c9a227 - Gold
  doc.setLineWidth(2);
  doc.roundedRect(margin + 5, margin + 5, innerWidth - 10, innerHeight - 10, 2, 2, "S");
  
  // Inner border
  doc.setLineWidth(0.5);
  doc.roundedRect(margin + 8, margin + 8, innerWidth - 16, innerHeight - 16, 1, 1, "S");

  // Corner decorations
  const cornerSize = 15;
  const corners = [
    { x: margin + 10, y: margin + 10 },
    { x: pageWidth - margin - 10 - cornerSize, y: margin + 10 },
    { x: margin + 10, y: pageHeight - margin - 10 - cornerSize },
    { x: pageWidth - margin - 10 - cornerSize, y: pageHeight - margin - 10 - cornerSize }
  ];
  
  doc.setFillColor(201, 162, 39);
  corners.forEach(corner => {
    doc.circle(corner.x + cornerSize/2, corner.y + cornerSize/2, 3, "F");
  });

  // Header - IZYCOM Logo text
  doc.setTextColor(30, 58, 95);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("IZYCOM CONSULTS LTD", pageWidth / 2, margin + 25, { align: "center" });
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Professional Training & Development", pageWidth / 2, margin + 32, { align: "center" });

  // Decorative line
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(1);
  doc.line(pageWidth / 2 - 40, margin + 38, pageWidth / 2 + 40, margin + 38);

  // Certificate of Completion text
  doc.setTextColor(201, 162, 39);
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICATE OF COMPLETION", pageWidth / 2, margin + 55, { align: "center" });

  // "This is to certify that" text
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("This is to certify that", pageWidth / 2, margin + 70, { align: "center" });

  // Recipient name
  doc.setTextColor(30, 58, 95);
  doc.setFontSize(32);
  doc.setFont("helvetica", "bold");
  doc.text(recipientName, pageWidth / 2, margin + 88, { align: "center" });

  // Underline for name
  const nameWidth = doc.getTextWidth(recipientName);
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - nameWidth / 2, margin + 92, pageWidth / 2 + nameWidth / 2, margin + 92);

  // "has successfully completed" text
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("has successfully completed the course", pageWidth / 2, margin + 105, { align: "center" });

  // Course name
  doc.setTextColor(30, 58, 95);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  
  // Handle long course names
  const maxCourseWidth = innerWidth - 60;
  const courseNameLines = doc.splitTextToSize(courseName, maxCourseWidth);
  let courseY = margin + 120;
  courseNameLines.forEach((line: string) => {
    doc.text(line, pageWidth / 2, courseY, { align: "center" });
    courseY += 10;
  });

  // Date and certificate details
  const detailsY = margin + 145;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  
  // Completion date
  doc.text("Date of Completion", pageWidth / 2 - 60, detailsY, { align: "center" });
  doc.setTextColor(30, 58, 95);
  doc.setFont("helvetica", "bold");
  doc.text(completionDate, pageWidth / 2 - 60, detailsY + 8, { align: "center" });
  
  // Certificate ID
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.text("Certificate ID", pageWidth / 2 + 60, detailsY, { align: "center" });
  doc.setTextColor(30, 58, 95);
  doc.setFont("helvetica", "bold");
  doc.text(certificateId.toUpperCase(), pageWidth / 2 + 60, detailsY + 8, { align: "center" });

  // Signature lines
  const signatureY = pageHeight - margin - 35;
  
  // Left signature (Program Director)
  doc.setDrawColor(30, 58, 95);
  doc.setLineWidth(0.3);
  doc.line(margin + 40, signatureY, margin + 100, signatureY);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Program Director", margin + 70, signatureY + 6, { align: "center" });
  
  // Right signature (Instructor if available)
  doc.line(pageWidth - margin - 100, signatureY, pageWidth - margin - 40, signatureY);
  doc.text(instructorName ? "Course Instructor" : "IZYCOM Consults Ltd", pageWidth - margin - 70, signatureY + 6, { align: "center" });

  // Footer with verification URL
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text("Verify this certificate at: portal.izycom.org/verify/" + certificateId, pageWidth / 2, pageHeight - margin - 12, { align: "center" });

  // Save the PDF
  const fileName = `IZYCOM_Certificate_${recipientName.replace(/\s+/g, "_")}_${certificateId}.pdf`;
  doc.save(fileName);
};
