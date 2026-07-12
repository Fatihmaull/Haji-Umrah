const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate PDF Invoice
 * @param {Object} data - Data tagihan (pembayaran, jamaah, dll)
 * @returns {Promise<string>} - Path file PDF
 */
const generateInvoicePDF = (data) => {
  return new Promise((resolve, reject) => {
    try {
      const { 
        no_invoice,
        tanggal_pembayaran,
        jamaah_nama,
        paket_nama,
        jumlah,
        metode
      } = data;

      const invoicesDir = path.join(__dirname, '../../uploads/invoices');
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }

      const fileName = `INV-${no_invoice}.pdf`;
      const filePath = path.join(invoicesDir, fileName);
      
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);
      
      doc.pipe(stream);

      // --- Header ---
      doc
        .fillColor('#444444')
        .fontSize(20)
        .text('INVOICE', 50, 50, { align: 'right' })
        .fontSize(10)
        .text(`No Invoice: ${no_invoice}`, { align: 'right' })
        .text(`Tanggal: ${new Date(tanggal_pembayaran).toLocaleDateString('id-ID')}`, { align: 'right' });

      // --- Company Info ---
      doc
        .fillColor('#000000')
        .fontSize(14)
        .text('PT Bahana Optimal Mandiri', 50, 50)
        .fontSize(10)
        .text('Jl. Raya Haji dan Umrah No 123')
        .text('Jakarta, Indonesia')
        .text('finance@bahanapartnership.com');

      doc.moveDown(3);
      
      // --- Customer Info ---
      doc
        .fontSize(12)
        .text('Ditagihkan Kepada:', 50)
        .fontSize(10)
        .text(jamaah_nama)
        .text(`Paket: ${paket_nama || 'Umrah/Haji'}`);
        
      doc.moveDown(2);

      // --- Table Header ---
      const tableTop = 250;
      doc.font('Helvetica-Bold');
      doc.text('Deskripsi Pembayaran', 50, tableTop);
      doc.text('Metode', 350, tableTop);
      doc.text('Jumlah (Rp)', 450, tableTop, { align: 'right' });
      
      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, tableTop + 15)
        .lineTo(550, tableTop + 15)
        .stroke();

      // --- Table Content ---
      doc.font('Helvetica');
      const itemTop = tableTop + 25;
      
      doc.text('Pembayaran Paket Umrah/Haji', 50, itemTop);
      doc.text(metode || 'Transfer', 350, itemTop);
      doc.text(jumlah.toLocaleString('id-ID'), 450, itemTop, { align: 'right' });

      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, itemTop + 15)
        .lineTo(550, itemTop + 15)
        .stroke();

      // --- Total ---
      doc.font('Helvetica-Bold');
      doc.text('Total Pembayaran', 350, itemTop + 30);
      doc.text(jumlah.toLocaleString('id-ID'), 450, itemTop + 30, { align: 'right' });

      // --- Footer / Sign ---
      doc.moveDown(4);
      doc.font('Helvetica');
      doc.text('Hormat Kami,', 50);
      doc.moveDown(3);
      doc.text('Finance Dept', 50);

      doc.end();

      stream.on('finish', () => resolve(fileName));
      stream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateInvoicePDF };
