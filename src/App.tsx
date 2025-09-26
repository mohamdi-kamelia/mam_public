
import './App.css'
import UnityGame from '@/components/UnityGame'
import Footer from './components/Footer'

import JitsiWrapper from '@/hooks/Jitsi';
import { useRef, useState, useCallback, useEffect } from 'react'
import { randomUUID } from 'crypto';
import { timeStamp } from 'console';



function App() {

  const jitsiRef = useRef<any>(null);
  const [roomName, setRoomName] = useState("");


  // Fonction à passer à UnityGame pour changer de salle
  const handleChangeRoom = useCallback((newRoom: string) => {
    setRoomName(newRoom)
  }, [])

  useEffect(()=>{
    console.log(roomName);
    
  }, [roomName])

  return (
    <>     
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <div className=" bg-gray-800 text-white flex-1/5 p-4">
          <h1 className="text-xl font-bold mb-4">Blabla</h1>
            <JitsiWrapper ref={jitsiRef} roomName={roomName} />
        </div>

        <div className=" relative flex-4/5 items-center justify-center bg-gray-100">
          <UnityGame onChangeJitsiRoom={handleChangeRoom} />
          <div className='absolute bottom-2 left-0 w-full h-30 '>
          </div>
        </div>
      </div>

      <footer className="w-full bg-gray-900 text-white">
        <Footer
          onMute={() => {return jitsiRef.current?.toggleAudio()}}
          onVideo={() => {return jitsiRef.current?.toggleVideo()}}
          onScreenShare={() => jitsiRef.current?.toggleShareScreen()}
          OnAudioInputChange={(deviceName: string) => jitsiRef.current?.setAudioInput(deviceName)}
          OnVideoInputChange={(deviceName:string) => jitsiRef.current?.setVideoInput(deviceName)}
          userName={"NOM Prénom"}
          onGetApi={() => {return jitsiRef.current?.getApi()}} 


          onForceJoin={()=>handleChangeRoom("test" + Date.now())}
          onForceQuit={()=>jitsiRef.current?.leaveRoom()}
        />
      </footer>
    </div>
    </>
  )
}

export default App
