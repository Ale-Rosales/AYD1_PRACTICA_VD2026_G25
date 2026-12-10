import React,{createContext,useContext,useState} from 'react';
const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [session,setSession]=useState(()=>JSON.parse(sessionStorage.getItem('workhub-auth')||'null'));
  const login=v=>{sessionStorage.setItem('workhub-auth',JSON.stringify(v));setSession(v);};
  const logout=()=>{sessionStorage.removeItem('workhub-auth');setSession(null);};
  const updateUser=user=>{if(session)login({...session,user});};
  return <AuthContext.Provider value={{session,user:session?.user,login,logout,updateUser}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
