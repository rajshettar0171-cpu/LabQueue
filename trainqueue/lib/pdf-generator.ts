import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format } from 'date-fns'

interface SessionHistoryRow {
    date: string
    project: string
    workstation: string
    duration: string
    epochs: number
    checkpoints: number
    status: string
}

export function generateSessionHistoryPDF(
    userName: string,
    email: string,
    sessions: SessionHistoryRow[]
) {
    const doc = new jsPDF()

    // Header
    doc.setFontSize(20)
    doc.text('TrainQueue - Session History', 14, 20)

    // User info
    doc.setFontSize(11)
    doc.text(`User: ${userName}`, 14, 30)
    doc.text(`Email: ${email}`, 14, 35)
    doc.text(`Generated: ${format(new Date(), 'PPpp')}`, 14, 40)

    doc.line(14, 45, 196, 45)

    // Table
    autoTable(doc, {
        startY: 50,
        head: [['Date', 'Project', 'Workstation', 'Duration', 'Epochs', 'Checkpoints', 'Status']],
        body: sessions.map(s => [
            s.date,
            s.project,
            s.workstation,
            s.duration,
            s.epochs.toString(),
            s.checkpoints.toString(),
            s.status
        ]),
        theme: 'grid',
        headStyles: { fillColor: [20, 184, 166] }, // Teal
        styles: { fontSize: 9 }
    })

    // Footer
    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.text(
            `Page ${i} of ${pageCount}`,
            doc.internal.pageSize.width / 2,
            doc.internal.pageSize.height - 10,
            { align: 'center' }
        )
    }

    return doc
}

export function downloadPDF(doc: jsPDF, filename: string) {
    doc.save(filename)
}
