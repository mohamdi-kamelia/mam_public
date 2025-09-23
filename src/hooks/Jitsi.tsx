import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";

const JitsiWrapper = forwardRef(({ roomName }, ref) => {
  const jitsiContainerRef = useRef(null);
  let jitsiApi = useRef<any>(null);

  const joinRoom = (roomName : string) => {
    leaveRoom();

    if (roomName === "") {
      return;
    }

    const domain = "jitsi.atelier.ovh";
    const options = {
      roomName: roomName,
      width: "100%",
      height: "100%",
      parentNode: jitsiContainerRef.current,
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [],
        DISABLE_VIDEO_BACKGROUND: true,
        VERTICAL_FILMSTRIP: false,
        FILM_STRIP_ONLY: true,
        DISABLE_DOMINANT_SPEAKER_INDICATOR: true,
        MOBILE_APP_PROMO: false,
      },
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: true,
        disableSimulcast: false,
        prejoinConfig: {
          enabled: false
        },
        filmstrip:{
          disabled: false
        },
        tileView: {
          disabled: true,
        },
        defaultBackground: "transparent",
        backgroundAlpha:0,  

      },
      userInfo: {
        email: 'email@jitsiexamplemail.com',
        displayName: 'John Doe'
      },
    };

    jitsiApi.current = new window.JitsiMeetExternalAPI(domain, options);


  }
  
    const leaveRoom = () => {
    if (jitsiApi.current) {
      jitsiApi.current.dispose();
      jitsiApi.current = null;
    }
  };

  // Contrôles Jitsi
  const toggleAudio = () => {
    jitsiApi.current?.executeCommand('toggleAudio');
  };
  const toggleVideo = () => {
    jitsiApi.current?.executeCommand('toggleVideo');
  };
  const toggleShareScreen = () => {
    jitsiApi.current?.executeCommand('toggleShareScreen');
  };

  useImperativeHandle(ref, () => ({
    joinRoom,
    leaveRoom,
    toggleAudio,
    toggleVideo,
    toggleShareScreen,
    getApi: () => jitsiApi.current,
  }));

  useEffect(() => {
    joinRoom(roomName);
    return () => {
      leaveRoom();
    };
  }, [roomName])

  return (
    <div
      ref={jitsiContainerRef}
      style={{
        width: "100%",
        height: "100%",
        pointerEvents: "none", // Pour laisser passer les clics si besoin
        zIndex: 50,
      }}
    />
  )
});

export default JitsiWrapper;