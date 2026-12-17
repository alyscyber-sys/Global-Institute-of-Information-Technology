export function makeFinancePdf(lines: string[]): Buffer {
 const safe = lines.map(line => line.normalize('NFKD').replace(/[^\x20-\x7E]/g, '?').replace(/([\\()])/g, '\\$1').slice(0, 110))
 const body = ['BT','/F1 18 Tf','50 790 Td']
 safe.forEach((line,index)=>{ if(index===0) body.push(`(${line}) Tj`); else body.push('0 -22 Td',`/F1 ${index<3?12:10} Tf`,`(${line}) Tj`) })
 body.push('ET')
 const stream=body.join('\n')
 const objects=[
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  `<< /Length ${Buffer.byteLength(stream,'ascii')} >>\nstream\n${stream}\nendstream`
 ]
 let pdf='%PDF-1.4\n'
 const offsets=[0]
 for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf,'ascii'));pdf+=`${i+1} 0 obj\n${objects[i]}\nendobj\n`}
 const xref=Buffer.byteLength(pdf,'ascii')
 pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`
 for(let i=1;i<offsets.length;i++)pdf+=String(offsets[i]).padStart(10,'0')+' 00000 n \n'
 pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
 return Buffer.from(pdf,'ascii')
}
