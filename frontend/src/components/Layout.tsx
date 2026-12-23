import React from 'react'
import { useEffect,useState } from 'react';
import {Sun,Moon} from 'lucide-react';
import {NavLink,Outlet} from 'react-router-dom'



const Layout = () => {
    const [darkMode,setDarkMode] = useState<boolean>(() => localStorage.getItem("theme") === "dark")
    //Theme Use Effect
    useEffect(() => {
        const root = document.documentElement;
        if(darkMode)
        {
            root.classList.add("dark")
            localStorage.setItem("theme","dark")
        }
        else
        {
            root.classList.remove("dark")
            localStorage.setItem("theme","light")
        }

    },[darkMode])
    
    return (
        <div className='flex flex-col w-full min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors'>
            <nav className='flex gap-2 px-4 py-2 items-center bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 transition-colors'>
                <span className='text-lg tracking-wider font-bold uppercase dark:text-white'>NYC Taxi Fare</span>
                <div className='flex items-center gap-2'>
                    <NavLink to='/' end className={({ isActive }) => `uppercase px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Home</NavLink>
                    <NavLink to='/study' className={({ isActive }) => `uppercase px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Study</NavLink>
                </div>
                <button type="button" onClick={() => setDarkMode((prev) => !prev)} aria-label="Toggle theme" className="ml-auto p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-slate-700 transition cursor-pointer">
                    {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>
            </nav>
            <Outlet/>
            <footer className="text-center w-full text-xs mt-auto py-4 text-slate-500 dark:text-slate-400">
                Made With 💖 by{' '}
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">Prem Kumar Mishra</span>
            </footer>
        </div>
    )
}

export default Layout
