'use client'

import NavBar from '../components/NavBar'
import FullPage from '../components/biteme/FullPage'
import Footer from '../components/Footer'

export default function BiteMePage() {
  return (
    <div className="w-full min-h-screen bg-white text-black flex flex-col justify-between overflow-x-clip">
      <NavBar />
      <FullPage />
      <Footer />
    </div>
  )
}
