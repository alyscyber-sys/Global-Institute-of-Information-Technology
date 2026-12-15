import React, { useState } from 'react'
import Home from '../nkeNnTr4Shk7qioAkXEopW.frame'
import Programmes from '../fjmFuXbGKxtMUcbF9STy9b.frame'
import ProgrammeDetail from '../smtCE3asKoTexikgQVttUk.frame'
import Admissions from '../a5MGCQ5mvMncaL8zdkzJYc.frame'
import UniversityDirectory from '../jysL9vVfCsxnAkKfVqSg1b.frame'
import PortalEntry from '../meU27aPwo5cwxb3KAudXoS.frame'
import StudentOverview from '../hFVBFKz5p94s2FkevA2BnC.frame'
import CourseRegistration from '../i35gZFTZ6TsRWs79uK66My.frame'
import AcademicRecords from '../n8ryobgr658oEMTCeYgb36.frame'
import StudentFinance from '../ak3MBFKXojSbCdfQNMTcmY.frame'
import StudentServices from '../f15JF4ZtrriyTb7AfMh9aG.frame'
import StaffWorkspace from '../kVVVuJAwdeAffptTNN64H5.frame'
import { Route } from '../shared/navigation'

export const viewport = 'web'
export const args = { registrationHold: false, recordsState: 'default' }
export const argTypes = { registrationHold: { control: 'boolean' }, recordsState: { control: 'select', options: ['default','loading','empty'] } }
export const folders = [
 { id:'public', name:'Public website', frames:['nkeNnTr4Shk7qioAkXEopW','fjmFuXbGKxtMUcbF9STy9b','smtCE3asKoTexikgQVttUk','a5MGCQ5mvMncaL8zdkzJYc','jysL9vVfCsxnAkKfVqSg1b'] },
 { id:'student', name:'Student portal', frames:['meU27aPwo5cwxb3KAudXoS','hFVBFKz5p94s2FkevA2BnC','i35gZFTZ6TsRWs79uK66My','n8ryobgr658oEMTCeYgb36','ak3MBFKXojSbCdfQNMTcmY','f15JF4ZtrriyTb7AfMh9aG'] },
 { id:'staff', name:'Staff portals', frames:['kVVVuJAwdeAffptTNN64H5'] },
]
export default function Prototype(props: Partial<typeof args> & { start?: string }) {
 const { start, registrationHold, recordsState } = { ...args, ...props }
 const [screen,setScreen] = useState(start ?? 'nkeNnTr4Shk7qioAkXEopW')
 const [query,setQuery] = useState(''); const [code,setCode] = useState('BSCS')
 const [section,setSection] = useState('about'); const [context,setContext] = useState(''); const [role,setRole] = useState('Lecturer')
 const [registered,setRegistered] = useState(false); const [selected,setSelected] = useState<string[] | undefined>()
 const navigate = (to: Route, detail?: string) => {
   if(detail && to==='admissions') setCode(detail)
   if(to==='portal'){setRegistered(false);setSelected(undefined)}
   setContext(detail??'')
   if(['about','research','news','calendar','contact','policies'].includes(to)) setSection(to)
   const map: Partial<Record<Route,string>> = {
     home:'nkeNnTr4Shk7qioAkXEopW', programmes:'fjmFuXbGKxtMUcbF9STy9b', detail:'smtCE3asKoTexikgQVttUk', admissions:'a5MGCQ5mvMncaL8zdkzJYc',
     portal:'meU27aPwo5cwxb3KAudXoS', overview:'hFVBFKz5p94s2FkevA2BnC', registration:'i35gZFTZ6TsRWs79uK66My', academics:'n8ryobgr658oEMTCeYgb36', finance:'ak3MBFKXojSbCdfQNMTcmY', services:'f15JF4ZtrriyTb7AfMh9aG', workbench:'kVVVuJAwdeAffptTNN64H5',
   }
   setScreen(map[to]??'jysL9vVfCsxnAkKfVqSg1b')
   window.scrollTo({top:0})
 }
 if(screen==='jysL9vVfCsxnAkKfVqSg1b') return <UniversityDirectory key={section} section={section} article={context} onNavigate={navigate}/>
 if(screen==='meU27aPwo5cwxb3KAudXoS') return <PortalEntry onNavigate={navigate} onEnter={r=>{setRole(r);navigate(r==='Student'?'overview':'workbench')}}/>
 if(screen==='hFVBFKz5p94s2FkevA2BnC') return <StudentOverview registered={registered} onNavigate={navigate}/>
 if(screen==='i35gZFTZ6TsRWs79uK66My') return <CourseRegistration state={registrationHold?'blocked':'default'} selectedCodes={selected} onComplete={codes=>{setSelected(codes);setRegistered(true)}} onNavigate={navigate}/>
 if(screen==='n8ryobgr658oEMTCeYgb36') return <AcademicRecords state={recordsState} onNavigate={navigate}/>
 if(screen==='ak3MBFKXojSbCdfQNMTcmY') return <StudentFinance onNavigate={navigate}/>
 if(screen==='f15JF4ZtrriyTb7AfMh9aG') return <StudentServices key={context} defaultTab={context==='profile'?'Profile':context==='support'?'Support':context?'Assistant':'Library'} onNavigate={navigate}/>
 if(screen==='kVVVuJAwdeAffptTNN64H5') return <StaffWorkspace role={role} onNavigate={navigate}/>
 if(screen==='fjmFuXbGKxtMUcbF9STy9b') return <Programmes query={query} onNavigate={navigate} onSelect={c=>{setCode(c);navigate('detail')}}/>
 if(screen==='smtCE3asKoTexikgQVttUk') return <ProgrammeDetail code={code} onNavigate={navigate}/>
 if(screen==='a5MGCQ5mvMncaL8zdkzJYc') return <Admissions programme={code} onNavigate={navigate}/>
 return <Home onNavigate={navigate} onSearchProgrammes={setQuery}/>
}
