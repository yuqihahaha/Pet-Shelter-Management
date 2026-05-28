import React from 'react'
import {Route, Routes} from 'react-router-dom'
import Home from './pages/Home'
import Navbar from './components/Navbar'
import Management from './pages/Management'
import Viewing from './pages/Viewing'
import Advanced from './pages/Advanced'

const App = () => {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/management" element={<Management />} />
        <Route path="/viewing" element={<Viewing />} />
        <Route path="/fun-facts" element={<Advanced />}></Route>
      </Routes>
    </div>
  )
}

export default App

