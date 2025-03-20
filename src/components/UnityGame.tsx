
import { Unity, useUnityContext } from 'react-unity-webgl';

import { Button } from "@/components/ui/button"
import { useEffect, useCallback } from 'react';

function UnityGame() {

    const baseUnity = "UnityBuild/Build/";
    const buildName = "UnityBuild";
    const {unityProvider, isLoaded, UNSAFE__unityInstance, addEventListener, removeEventListener } = useUnityContext({
        loaderUrl: baseUnity + buildName + ".loader.js",
        dataUrl : baseUnity + buildName + ".data",
        frameworkUrl : baseUnity + buildName + ".framework.js",
        codeUrl : baseUnity + buildName + ".wasm"
    })

    const handleTest = useCallback((name : string, score : number) => {
        console.log(name + " : " + score);
    }, [])

    useEffect(()=>{
        addEventListener("Test", handleTest);

        return () => {
            removeEventListener("Test", handleTest);
        }
    }, [addEventListener, removeEventListener, handleTest])

    return (
        <div>
            {!isLoaded && 
                <p className=''>Chargement ....</p>
            }


            <Unity unityProvider={unityProvider} style={{width: "100%", height : "600px"}} />

            <Button  onClick={()=>{UNSAFE__unityInstance?.SendMessage("WebInterract", "ChangeScene", 0)}} >Scene 2D </Button>
            <Button  onClick={()=>{UNSAFE__unityInstance?.SendMessage("WebInterract", "ChangeScene", 1)}} >Scene 3D </Button>
            <Button  onClick={()=>{UNSAFE__unityInstance?.SetFullscreen(true)}} >Fullscreen</Button>
            <Button  onClick={()=>{UNSAFE__unityInstance?.SendMessage("WebInterract", "PlayTest")}} >Test </Button>
            
        </div>
    )
}


export default UnityGame;