import React from 'react'
import {PortalShell} from '../shared/components/PortalShell'
import {StudentLearningPortal} from '../shared/components/StudentLearningPortal'
import {Navigate} from '../shared/navigation'

type Props={onNavigate?:Navigate}

export default function CourseRegistration({onNavigate}:Props){
 return <PortalShell active="registration" title="Course registration" subtitle="Student learning, course materials and attendance." onNavigate={onNavigate}>
  <StudentLearningPortal/>
 </PortalShell>
}

export const args={}
export const argTypes={}
