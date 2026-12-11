import { Booking } from '../types';

/**
 * Escapes a single CSV cell value per RFC 4180.
 * Wraps values containing commas, quotes, or line breaks in double quotes
 * and doubles any embedded quote characters.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value).replace(/\r\n|\r|\n/g, ' ');
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Formats an array of Booking objects from state into a well-structured CSV string.
 */
export function formatBookingsToCsv(bookings: Booking[]): string {
  const headers = [
    'Reference Number',
    'Client Name',
    'Phone',
    'Email',
    'Company',
    'Event Type',
    'Event Date',
    'End Date',
    'Duration (Days)',
    'Location',
    'Venue Type',
    'Guest Count',
    'Selected Services',
    'Power Requirement',
    'Estimated Total (UGX)',
    'Amount Paid (UGX)',
    'Balance Due (UGX)',
    'Payment Status',
    'Booking Status',
    'Created At',
    'Custom Requests',
    'Admin Notes',
  ];

  const rows = bookings.map((b) => {
    const estimatedTotal = Number(b.estimatedTotal ?? 0);
    const amountPaid = Number(b.amountPaid ?? 0);
    const balanceDue =
      b.balanceDue !== undefined ? Number(b.balanceDue) : Math.max(0, estimatedTotal - amountPaid);

    return [
      b.referenceNumber,
      b.clientName,
      b.phone,
      b.email,
      b.companyName || '',
      b.eventType,
      b.eventDate,
      b.endDate || b.eventDate,
      b.durationDays ?? 1,
      b.location || '',
      b.venueType || '',
      b.guestCount ?? 0,
      Array.isArray(b.selectedServices) ? b.selectedServices.join(' | ') : '',
      b.powerRequirement || '',
      estimatedTotal,
      amountPaid,
      balanceDue,
      b.paymentStatus || 'unpaid',
      b.status,
      b.createdAt || '',
      b.customRequests || '',
      b.notes || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser file download for a formatted CSV string using a UTF-8 BOM Blob.
 */
export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Formats bookings from state into CSV and initiates download.
 * Returns the number of exported booking records.
 */
export function downloadBookingsCsv(bookings: Booking[], customFilename?: string): number {
  const csv = formatBookingsToCsv(bookings);
  const dateStamp = new Date().toISOString().split('T')[0];
  const filename = customFilename || `SBL_Events_All_Bookings_${dateStamp}.csv`;
  downloadCsvFile(csv, filename);
  return bookings.length;
}
