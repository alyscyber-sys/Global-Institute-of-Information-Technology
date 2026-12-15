// DEMONSTRATION DATA — clearly fictional. Every value here is configurable
// per institution and would come from the CMS / institution module in production.

export const institution = {
  name: 'Victoria Highlands University',
  short: 'VHU',
  city: 'Kampala, Uganda',
  email: 'info@vhu.ac.ug',
  phone: '+256 414 000 000',
  currentYear: '2025/2026',
  currentSemester: 'Semester II',
}

export type Level = 'Undergraduate' | 'Postgraduate' | 'Diploma' | 'Certificate'

export type Programme = {
  code: string
  name: string
  college: string
  level: Level
  years: number
  intake: string
  mode: 'Day' | 'Evening' | 'Weekend' | 'Distance'
  feesUgx: number
  minPoints: string
}

export const colleges = [
  'Computing & Information Sciences',
  'Agricultural & Environmental Sciences',
  'Business & Management Sciences',
  'Health Sciences',
  'Engineering, Design & Technology',
  'Humanities & Social Sciences',
  'Law',
  'Education',
]

export const programmes: Programme[] = [
  { code: 'BSCS', name: 'Bachelor of Science in Computer Science', college: 'Computing & Information Sciences', level: 'Undergraduate', years: 3, intake: 'August', mode: 'Day', feesUgx: 2_450_000, minPoints: '2 principal passes in Mathematics & a science' },
  { code: 'BSSE', name: 'Bachelor of Science in Software Engineering', college: 'Computing & Information Sciences', level: 'Undergraduate', years: 4, intake: 'August', mode: 'Day', feesUgx: 2_650_000, minPoints: '2 principal passes incl. Mathematics' },
  { code: 'BIST', name: 'Bachelor of Information Systems & Technology', college: 'Computing & Information Sciences', level: 'Undergraduate', years: 3, intake: 'August, January', mode: 'Evening', feesUgx: 2_100_000, minPoints: '2 principal passes' },
  { code: 'MSDS', name: 'Master of Science in Data Science', college: 'Computing & Information Sciences', level: 'Postgraduate', years: 2, intake: 'August', mode: 'Weekend', feesUgx: 4_800_000, minPoints: 'Second-class honours in a quantitative field' },
  { code: 'BAGR', name: 'Bachelor of Agriculture', college: 'Agricultural & Environmental Sciences', level: 'Undergraduate', years: 4, intake: 'August', mode: 'Day', feesUgx: 2_300_000, minPoints: '2 principal passes in Biology & Chemistry' },
  { code: 'BENV', name: 'Bachelor of Environmental Science', college: 'Agricultural & Environmental Sciences', level: 'Undergraduate', years: 3, intake: 'August', mode: 'Day', feesUgx: 2_200_000, minPoints: '2 principal passes in sciences' },
  { code: 'DAGB', name: 'Diploma in Agribusiness', college: 'Agricultural & Environmental Sciences', level: 'Diploma', years: 2, intake: 'August, January', mode: 'Day', feesUgx: 1_400_000, minPoints: 'UACE with 1 principal pass' },
  { code: 'BCOM', name: 'Bachelor of Commerce', college: 'Business & Management Sciences', level: 'Undergraduate', years: 3, intake: 'August, January', mode: 'Evening', feesUgx: 2_000_000, minPoints: '2 principal passes incl. Economics or Mathematics' },
  { code: 'MBA', name: 'Master of Business Administration', college: 'Business & Management Sciences', level: 'Postgraduate', years: 2, intake: 'August, January', mode: 'Weekend', feesUgx: 5_200_000, minPoints: 'Bachelor’s degree + 2 years’ work experience' },
  { code: 'CACC', name: 'Certificate in Accounting', college: 'Business & Management Sciences', level: 'Certificate', years: 1, intake: 'Quarterly', mode: 'Distance', feesUgx: 650_000, minPoints: 'UCE with 5 passes' },
  { code: 'MBCH', name: 'Bachelor of Medicine & Bachelor of Surgery', college: 'Health Sciences', level: 'Undergraduate', years: 5, intake: 'August', mode: 'Day', feesUgx: 5_900_000, minPoints: '3 principal passes in Biology, Chemistry & Physics/Maths' },
  { code: 'BNUR', name: 'Bachelor of Nursing Science', college: 'Health Sciences', level: 'Undergraduate', years: 4, intake: 'August', mode: 'Day', feesUgx: 3_100_000, minPoints: '2 principal passes in Biology & Chemistry' },
  { code: 'MPH', name: 'Master of Public Health', college: 'Health Sciences', level: 'Postgraduate', years: 2, intake: 'August', mode: 'Day', feesUgx: 6_100_000, minPoints: 'Health-related degree, second-class' },
  { code: 'BCE', name: 'Bachelor of Science in Civil Engineering', college: 'Engineering, Design & Technology', level: 'Undergraduate', years: 4, intake: 'August', mode: 'Day', feesUgx: 3_400_000, minPoints: '2 principal passes in Mathematics & Physics' },
  { code: 'BARC', name: 'Bachelor of Architecture', college: 'Engineering, Design & Technology', level: 'Undergraduate', years: 5, intake: 'August', mode: 'Day', feesUgx: 3_600_000, minPoints: '2 principal passes incl. Mathematics or Fine Art' },
  { code: 'LLB', name: 'Bachelor of Laws', college: 'Law', level: 'Undergraduate', years: 4, intake: 'August', mode: 'Day', feesUgx: 3_200_000, minPoints: '2 principal passes, high cut-off' },
  { code: 'BAED', name: 'Bachelor of Arts with Education', college: 'Education', level: 'Undergraduate', years: 3, intake: 'August', mode: 'Day', feesUgx: 1_750_000, minPoints: '2 principal passes in teaching subjects' },
  { code: 'BSWS', name: 'Bachelor of Social Work & Social Administration', college: 'Humanities & Social Sciences', level: 'Undergraduate', years: 3, intake: 'August', mode: 'Evening', feesUgx: 1_900_000, minPoints: '2 principal passes' },
]

export const news = [
  { date: '12 Mar 2026', tag: 'Research', title: 'Soil-health study maps nitrogen loss across 40 farms in the Lake Victoria basin' },
  { date: '08 Mar 2026', tag: 'Admissions', title: 'Private-entry applications for the August 2026 intake open on 1 April' },
  { date: '03 Mar 2026', tag: 'Community', title: 'Engineering students hand over a solar water pump to Kasangati Health Centre' },
]

export const events = [
  { day: '21', month: 'Mar', title: 'Public lecture: Financing climate adaptation in East Africa', place: 'Main Hall · 4:00 pm' },
  { day: '28', month: 'Mar', title: 'Postgraduate research open day', place: 'Graduate School · 9:00 am' },
  { day: '04', month: 'Apr', title: 'Semester II mid-term examinations begin', place: 'All campuses' },
]

export const formatUgx = (n: number) => 'UGX ' + n.toLocaleString('en-UG')
