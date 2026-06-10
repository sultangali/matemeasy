import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

/** Stream a teacher analytics report as a PDF into `res`. */
export function streamAnalyticsPdf(res, analytics) {
  const doc = new PDFDocument({ margin: 48 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="matemeasy-report.pdf"');
  doc.pipe(res);

  doc.fontSize(22).text('MatemEasy — отчёт по классу', { align: 'left' });
  doc.moveDown(0.5);
  doc.fontSize(11).fillColor('#555')
    .text(`Учеников: ${analytics.studentCount}   ·   Средний балл класса: ${analytics.classAvg}%`);
  doc.moveDown();

  doc.fillColor('#000').fontSize(15).text('Средний балл по темам');
  doc.moveDown(0.3);
  analytics.byTopic.forEach((t) => {
    doc.fontSize(11).fillColor('#000').text(`${t.topic?.ru || t.topic?.kk || '—'}: ${t.avg}%`);
  });

  doc.moveDown().fontSize(15).text('Отстающие (<50%)');
  doc.moveDown(0.3);
  if (!analytics.laggards.length) doc.fontSize(11).fillColor('#555').text('Нет');
  analytics.laggards.forEach((s) => doc.fontSize(11).fillColor('#C13B3B').text(`${s.name}: ${s.avg}%`));

  doc.moveDown().fillColor('#000').fontSize(15).text('Топ учеников');
  doc.moveDown(0.3);
  analytics.top.forEach((s, i) => doc.fontSize(11).fillColor('#000').text(`${i + 1}. ${s.name}: ${s.avg ?? '—'}%`));

  doc.end();
}

/** Stream a teacher analytics report as an .xlsx into `res`. */
export async function streamAnalyticsXlsx(res, analytics) {
  const wb = new ExcelJS.Workbook();

  const topics = wb.addWorksheet('По темам');
  topics.columns = [
    { header: 'Тема', key: 'topic', width: 30 },
    { header: 'Средний балл, %', key: 'avg', width: 18 },
  ];
  analytics.byTopic.forEach((t) => topics.addRow({ topic: t.topic?.ru || t.topic?.kk || '—', avg: t.avg }));

  const students = wb.addWorksheet('Ученики');
  students.columns = [
    { header: 'Ученик', key: 'name', width: 28 },
    { header: 'Средний балл, %', key: 'avg', width: 18 },
    { header: 'Попыток', key: 'attempts', width: 12 },
    { header: 'XP', key: 'xp', width: 10 },
  ];
  analytics.top.forEach((s) => students.addRow(s));
  analytics.laggards.forEach((s) => students.addRow(s));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="matemeasy-report.xlsx"');
  await wb.xlsx.write(res);
  res.end();
}
