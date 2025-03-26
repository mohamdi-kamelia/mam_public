
import './App.css'
import Command from './components/Command'
import Header from './components/Header'
import Objectiv from './components/Objectiv'
import TestElement from './components/TestElement'
import UnityGame from './components/UnityGame'

function App() {
//TODO : Probleme de police d'ecriture => poppins ne s'applique pas partout => mnt appliquée partout à tester
//TODO : Probleme de responsive sur la fenetre maximisé, il n'ya plus des marges sur les cotés (avec une mise à l'echelle supérieure à 100%) même probleme sur format mobile
//TODO : Probleme de centrage des icones Déplacement et Style graphique sur le navigateur internet samsung 
//TODO : Ajouter un favicon
  return (
    <> 
        <Header/>

        <TestElement/>

        <Objectiv/> 

        <UnityGame/>
        
        <Command/>

        <div className='mt-5 h-50 bg-BluePlateforme'>
          <div className='h-full place-self-center content-center justify-items-center'>

            <h4 className='text-4xl font-poppins font-semibold text-white '>Merci de votre aide !</h4>
            <p className='text-lg font-poppins font-medium text-white'>N'oubliez pas de nous faire vos retours sur votre expérience !</p>

            <p className='text-xs place-self-end font-poppins font- text-white'>L'équipe de développement immersif</p>
          </div>
        </div>

    </>
  )
}

export default App
