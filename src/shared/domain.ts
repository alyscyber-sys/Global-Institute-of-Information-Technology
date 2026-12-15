/** Preview-domain calculations only. Institution-approved rules must be supplied by a server. */
export function creditTotal(courses: {code:string;credits:number}[], selected:string[]) {
  return courses.filter(c=>selected.includes(c.code)).reduce((sum,c)=>sum+c.credits,0)
}
export function validateCreditRange(credits:number, minimum:number, maximum:number): string | null {
  if(!Number.isFinite(minimum)||!Number.isFinite(maximum)||minimum<0||maximum<minimum) return 'The credit policy is invalid. Contact Registry.'
  if(!Number.isFinite(credits)||credits<minimum||credits>maximum) return `Select between ${minimum} and ${maximum} credits.`
  return null
}
export function validMarks(ids:string[], marks:Record<string,string>) {
  return ids.every(id=>marks[id]!==undefined && marks[id].trim()!=='' && Number.isFinite(Number(marks[id])) && Number(marks[id])>=0 && Number(marks[id])<=100)
}
export function weightedGpa(records:{credits:number;points:number}[]):number|null {
  if(!records.length || records.some(r=>!Number.isFinite(r.credits)||!Number.isFinite(r.points)||r.credits<=0||r.points<0)) return null
  return records.reduce((sum,r)=>sum+r.credits*r.points,0)/records.reduce((sum,r)=>sum+r.credits,0)
}
export function invoiceTotals(records:{amount:number;paid:number}[]) {
  if(records.some(r=>!Number.isSafeInteger(r.amount)||!Number.isSafeInteger(r.paid)||r.amount<0||r.paid<0||r.paid>r.amount)) throw new Error('Invalid invoice amounts')
  const billed=records.reduce((s,r)=>s+r.amount,0), paid=records.reduce((s,r)=>s+r.paid,0)
  if(!Number.isSafeInteger(billed)||!Number.isSafeInteger(paid)) throw new Error('Invoice totals exceed safe integer range')
  return { billed, paid, balance:billed-paid }
}
export function validDateRange(start:string,end:string) {
  const valid=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value
  return valid(start)&&valid(end)&&end>=start
}
