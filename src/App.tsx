
import './App.css'
import Command from './components/Command'
import EntityBanner from './components/EntityBanner'
import Footer from './components/Footer'
import Header from './components/Header'
import Objectiv from './components/Objectiv'
import TestElement from './components/TestElement'
import UnityGame from './components/UnityGame'

function App() {
//TODO : Probleme de police d'ecriture => poppins ne s'applique pas partout => mnt appliquée partout à tester
//TODO : Probleme de responsive sur la fenetre maximisé, il n'ya plus des marges sur les cotés (avec une mise à l'echelle supérieure à 100%) même probleme sur format mobile
//TODO : Ajouter un favicon
  return (
    <> 
        <Header/>

      <div className="px-4 sm:px-6 mx-auto">
        <TestElement />
        <Objectiv />
        <UnityGame />
        <Command />
      </div>

        <Footer />
      <EntityBanner/>

    </>
  )
}

export default App
