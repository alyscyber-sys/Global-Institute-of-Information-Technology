export type StudentProfile={id:string;username:string;email:string|null;display_name:string;department:string;student_number:string;programme_code:string;programme_name:string;year_of_study:number;study_mode:string}
export type StudentDashboard={profile:StudentProfile;enrolments:{code:string;title:string;credits:number;status:string;academic_year:string;semester:string}[];timetable:{code:string;title:string;day_of_week:number;starts_at:string;ends_at:string;venue:string;lecturer_name:string|null}[];invoices:StudentInvoice[];finance:{billed:number;paid:number}}
export type StudentInvoice={id:string;invoice_number:string;description:string;academic_year:string;semester:string;amount_ugx:number;paid_ugx:number;due_date:string|null;status:string}
export type StudentCourse={offering_id:string;code:string;title:string;credits:number;department:string;academic_year:string;semester:string;capacity:number|null;registration_open:boolean;enrolment_status:string|null}
export type StudentCurriculumUnit={curriculum_id:string;year_of_study:number;semester_order:number;semester_name:string;is_core:boolean;code:string;title:string;credits:number;department:string;offering_id:string|null;offering_academic_year:string|null;offering_semester:string|null;registration_open:boolean|null;enrolment_status:string|null;has_published_result:boolean}
export type StudentResult={code:string;title:string;credits:number;academic_year:string;semester:string;assessment_name:string;mark:number|null;grade:string|null;published_at:string|null}
export async function studentApi<T>(path:string,init?:RequestInit):Promise<T>{
 let response:Response
 try{response=await fetch('/api/student'+path,{...init,credentials:'include',headers:{Accept:'application/json','Content-Type':'application/json',...init?.headers}})}
 catch{throw new Error('The GIIT student service is unavailable. Please retry shortly.')}
 const data=await response.json().catch(()=>({error:'Unexpected server response'}))
 if(!response.ok)throw new Error(data.error||'The student request could not be completed.')
 return data as T
}
export const ugx=(value:number)=>new Intl.NumberFormat('en-UG',{style:'currency',currency:'UGX',maximumFractionDigits:0}).format(value)
export const dayName=(day:number)=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][day-1]||'';
