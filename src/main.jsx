import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import SpinHistory from './components/SpinHistory'
import './styles.css'

const historyPath = `${import.meta.env.BASE_URL}lich-su-quay`
const isHistoryPage = window.location.pathname.replace(/\/$/, '') === historyPath

createRoot(document.getElementById('root')).render(isHistoryPage ? <SpinHistory /> : <App />)
