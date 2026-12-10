import React,{useEffect,useState} from 'react';
export function Notice({error,success}){return error?<div role="alert" className="alert alert-danger">{error}</div>:success?<div role="status" className="alert alert-success">{success}</div>:null;}
export function Busy({loading}){return loading?<div className="text-secondary my-3" role="status">Cargando información...</div>:null;}
export function useLoad(fn,dependencies=[]){const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');useEffect(()=>{let live=true;setLoading(true);fn().then(d=>{if(live){setData(d);setError('');}}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false};},dependencies);return {data,setData,loading,error,setError};}
export const Field=({label,children})=><label className="form-label d-block">{label}{children}</label>;
