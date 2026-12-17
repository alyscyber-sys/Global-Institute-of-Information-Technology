import React from 'react'

type Props={children:React.ReactNode}
type State={error:Error|null}
export class WorkspaceErrorBoundary extends React.Component<Props,State>{
 state:State={error:null}
 static getDerivedStateFromError(error:Error):State{return {error}}
 componentDidCatch(error:Error,info:React.ErrorInfo){console.error('GIIT staff workspace render failure',error,info.componentStack)}
 render(){
  if(this.state.error)return <main className="min-h-screen bg-paper px-5 py-12 text-ink"><section role="alert" className="mx-auto max-w-3xl rounded-2xl border border-danger/30 bg-surface p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-wider text-danger">GIIT workspace error</p><h1 className="mt-2 text-2xl font-semibold">The staff workspace could not finish rendering.</h1><p className="mt-3 text-sm leading-6 text-muted">The error has been captured instead of leaving a blank screen. Please share the technical message below with GIIT ICT.</p><pre className="mt-5 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-paper p-4 text-xs">{this.state.error.message||String(this.state.error)}</pre><button className="btn-primary mt-5" onClick={()=>window.location.reload()}>Reload GIIT workspace</button></section></main>
  return this.props.children
 }
}
