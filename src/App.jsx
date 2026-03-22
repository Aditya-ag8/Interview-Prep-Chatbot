import { useState, useEffect } from 'react'
import Auth from './components/Auth'
import JobTypeSelector from './components/JobTypeSelector'
import Chatbot from './components/Chatbot'
import FallingPetals from './components/FallingPetals'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [hasSelectedJobType, setHasSelectedJobType] = useState(false)

  useEffect(() => {
    // Check if user is already logged in
    const userEmail = localStorage.getItem('userEmail')
    const jobType = localStorage.getItem('selectedJobType')

    if (userEmail) {
      setIsAuthenticated(true)
      if (jobType) {
        setHasSelectedJobType(true)
      }
    }
  }, [])

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  const handleSelectJobType = (jobType) => {
    setHasSelectedJobType(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    localStorage.removeItem('selectedJobType')
    setIsAuthenticated(false)
    setHasSelectedJobType(false)
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <FallingPetals />
        <Auth onLogin={handleLogin} />
      </>
    )
  }

  // Show job type selector if authenticated but no job type selected
  if (!hasSelectedJobType) {
    return (
      <>
        <FallingPetals />
        <JobTypeSelector onSelectJobType={handleSelectJobType} />
      </>
    )
  }

  // Show chatbot if authenticated and job type selected
  return (
    <>
      <FallingPetals />
      <Chatbot onLogout={handleLogout} />
    </>
  )
}

export default App