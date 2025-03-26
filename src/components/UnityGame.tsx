
import { Unity, useUnityContext } from 'react-unity-webgl';

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useEffect, useCallback, useState } from 'react';

function UnityGame() {

    const [projectName, SetProjectName] = useState("");
    const [projectVersion, SetProjectVersion] = useState("");

    const baseUnity = "UnityBuild/Build/";
    const buildName = "UnityBuild";
    const {unityProvider, isLoaded, loadingProgression, UNSAFE__unityInstance, addEventListener, removeEventListener } = useUnityContext({
        loaderUrl: baseUnity + buildName + ".loader.js",
        dataUrl : baseUnity + buildName + ".data",
        frameworkUrl : baseUnity + buildName + ".framework.js",
        codeUrl : baseUnity + buildName + ".wasm",
    })

    const handleTest = useCallback((projectName : string, projectVersion : string) => {
        console.log(projectName + " : " + projectVersion);
    }, [])

    const loadingPercentage = Math.round(loadingProgression * 100);

    useEffect(()=>{
        addEventListener("Test", handleTest);
        console.log(unityProvider.unityConfig)

        return () => {
            removeEventListener("Test", handleTest);
        }
    }, [addEventListener, removeEventListener, handleTest])

    return (
        <div className='container place-self-center p-5 bg-stone-900 rounded-2xl '>
            <div className='py-2 flex justify-between'>
                <div>
                    <h3 className='text-lg text-white'> {projectName} - {projectVersion}</h3>
                </div>
                <div className=''>
                    <img src="UnityBuild/TemplateData/unity-logo-title-white.png" className='max-h-10' />
                </div>
            </div>
            
            
            {!isLoaded && 

                <div className='content-center justify-items-center w-full aspect-video'>
                    <h4 className='text-2xl text-white'>Chargement ....</h4>
                    <Progress className='mt-5 text-stone-100 max-w-100' value={loadingPercentage} />
                </div>
            }
  
            <Unity unityProvider={unityProvider}  className={`w-full aspect-video ${!isLoaded && "hidden"}`}/>


            <div className='flex pt-3 justify-between'>
                <div>
                    <Button className='bg-GreenPlateforme hover:bg-GreenPlateforme'  onClick={()=>{UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 0)}} >Scene 2D </Button>
                    <Button className='bg-GreenPlateforme ml-5'  onClick={()=>{UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 1)}} >Scene 3D </Button>
                </div>

                <div className='justify-self-end'>
                    <Button className='bg-RedPlateforme'  onClick={()=>{UNSAFE__unityInstance?.SetFullscreen(true)}} >Fullscreen</Button>
                </div>
            </div>
            
            
            
        </div>
    )
}

export default UnityGame;