import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a verified CareSync consultation PDF receipt
 * including the attending doctor's BMDC registration number.
 */
export function downloadPaymentReceiptPdf(receipt) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('CareSync Health Platform', 40, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Official Verified Consultation Payment Receipt', 40, 62);

  doc.setTextColor(15, 23, 42);
  let y = 122;

  const addRow = (label, value) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(label, 40, y);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(String(value || '—'), pageWidth - 230);
    doc.text(lines, 195, y);
    y += Math.max(20, lines.length * 14 + 6);
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Transaction & Booking Details', 40, y);
  y += 22;

  addRow('Booking Reference:', receipt.bookingReference);
  addRow('Stripe Transaction ID:', receipt.transactionId);
  addRow('Payment Status:', `${receipt.paymentStatus} (${receipt.gatewayMethod || 'Stripe'})`);
  addRow(
    'Paid At:',
    receipt.paidAt ? new Date(receipt.paidAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }) + ' (Asia/Dhaka)' : '—'
  );
  if (Number(receipt.discountAmount) > 0) {
    addRow(
      'Original Consultation Fee:',
      `${receipt.currency || 'BDT'} ${Number(receipt.originalFee || 0).toLocaleString('en-BD')}`
    );
    addRow(
      'Membership Discount:',
      `-${receipt.currency || 'BDT'} ${Number(receipt.discountAmount).toLocaleString('en-BD')} (${receipt.discountPercent}% - ${receipt.membershipPlanSnapshot})`
    );
  }
  addRow('Final Amount Paid:', `${receipt.currency || 'BDT'} ${Number(receipt.amount || 0).toLocaleString('en-BD')}`);

  y += 10;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);
  y += 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Attending Specialist & Visit Schedule', 40, y);
  y += 22;

  addRow('Doctor Name:', receipt.doctor?.name);
  addRow('Registration Number:', receipt.doctor?.registrationNumber || 'Verified BMDC');
  addRow('Department / Specialty:', `${receipt.department} — ${receipt.doctor?.specialty}`);
  addRow('Qualifications:', receipt.doctor?.qualifications);
  addRow('Clinic & Location:', `${receipt.doctor?.clinicName}, ${receipt.doctor?.location}`);
  addRow(
    'Appointment Window:',
    `${receipt.slot?.date || ''} · ${receipt.slot?.startTime || ''} - ${receipt.slot?.endTime || ''} (Asia/Dhaka)`
  );
  addRow('Consultation Mode:', receipt.mode);

  y += 10;
  doc.line(40, y, pageWidth - 40, y);
  y += 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Patient Information', 40, y);
  y += 22;

  addRow('Patient Name:', receipt.patient?.name);
  addRow('Patient Email:', receipt.patient?.email);
  addRow('Patient Phone:', receipt.patient?.phone || 'Not provided');

  y += 20;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'This receipt was generated electronically by CareSync after server-side Stripe payment verification.',
    40,
    y
  );

  doc.save(`CareSync-Receipt-${receipt.bookingReference || 'Visit'}.pdf`);
}

/**
 * Generates and downloads a PDF of the consultation prescription and clinical notes.
 */
export function downloadClinicalNotesPdf(appointment) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 82, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('CareSync Clinical Prescription & Notes', 40, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Booking Ref: ${appointment.bookingReference || '—'} · Date: ${appointment.slot?.date || '—'} (Asia/Dhaka)`,
    40,
    60
  );

  doc.setTextColor(15, 23, 42);
  let y = 115;

  const writeLineBlock = (label, text) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(label, 40, y);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(String(text || 'None recorded'), pageWidth - 80);
    doc.text(lines, 40, y);
    y += lines.length * 14 + 14;
  };

  const docName = appointment.doctor?.user?.name || 'Verified Specialist';
  const docReg = appointment.doctor?.registrationNumber || 'N/A';
  writeLineBlock(
    'Attending Doctor',
    `${docName} (${appointment.doctor?.qualifications || ''}) · Reg: ${docReg} · ${appointment.doctor?.clinicName || ''}`
  );
  writeLineBlock(
    'Patient',
    `${appointment.patient?.name || 'Patient'} · Symptoms: ${appointment.symptoms || '—'}`
  );
  writeLineBlock('Diagnosis', appointment.prescription?.diagnosis || 'Pending evaluation');

  // Medications
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Prescribed Medications', 40, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const meds = appointment.prescription?.medications || [];
  if (meds.length === 0) {
    doc.text('No medications prescribed.', 40, y);
    y += 22;
  } else {
    meds.forEach((med, idx) => {
      if (y > 740) {
        doc.addPage();
        y = 50;
      }
      const line = `${idx + 1}. ${med.name} — ${med.dosage} | ${med.frequency} | Duration: ${med.duration}`;
      const wrapped = doc.splitTextToSize(line, pageWidth - 80);
      doc.text(wrapped, 40, y);
      y += wrapped.length * 14 + 4;
    });
    y += 10;
  }

  writeLineBlock('Follow-up & Instructions', appointment.prescription?.instructions || 'Follow standard clinical advice.');
  if (appointment.prescription?.followUpDate) {
    writeLineBlock('Suggested Follow-up Date', appointment.prescription.followUpDate);
  }
  writeLineBlock('Consultation Notes', appointment.consultationNotes || 'No additional notes.');

  doc.save(`CareSync-Clinical-Notes-${appointment.bookingReference || 'Visit'}.pdf`);
}
