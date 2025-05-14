
import { Unity, useUnityContext } from 'react-unity-webgl';

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useEffect, useCallback, useState } from 'react';
import { Checkbox } from './ui/checkbox';
import { Toggle } from './ui/toggle';

function UnityGame() {

    const [projectName, SetProjectName] = useState("");
    const [projectVersion, SetProjectVersion] = useState("");
    const [isMobile, setIsMobile] = useState(false);

    const [isCheck, setIsCheck] = useState(false);

    const baseUnity = "https://mam-virtuelle.s3.fr-par.scw.cloud/UnityBuild/Build/";
    //const baseUnity = "UnityBuild/Build/";
    const buildName = "UnityBuild";
    const { unityProvider, isLoaded, loadingProgression, UNSAFE__unityInstance, addEventListener, removeEventListener } = useUnityContext({
        loaderUrl: baseUnity + buildName + ".loader.js",
        dataUrl: baseUnity + buildName + ".data",
        frameworkUrl: baseUnity + buildName + ".framework.js",
        codeUrl: baseUnity + buildName + ".wasm",
    })

    const handleGetData = useCallback((...parameters: any[]) => {
        const [projectName, projectVersion] = parameters as [string, string];
        SetProjectName(projectName || "");
        SetProjectVersion(projectVersion || "");
    }, []);


    const loadingPercentage = Math.round(loadingProgression * 100);

    useEffect(() => {
        addEventListener("GetData", handleGetData);
        return () => {
            removeEventListener("GetData", handleGetData);
        };
    }, [addEventListener, removeEventListener, handleGetData]);

    useEffect(() => {
        const checkMobile = () => {
            const isMobileDevice = /Mobi|iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            console.log("Is Mobile Detected?", isMobileDevice);
            setIsMobile(isMobileDevice);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            console.log("Sending Mobile State to Unity:", isMobile ? 1 : 0);
            UNSAFE__unityInstance?.SendMessage(
                "WebInteraction",
                "IsMobile",
                isMobile ? 1 : 0
            );
        }
    }, [isLoaded, isMobile, UNSAFE__unityInstance]);

    useEffect(( )=> {
        console.log(isCheck)
        if(isCheck){
            UNSAFE__unityInstance?.SendMessage("WebInterraction", "", isCheck);
        }

    }, [isCheck])

    return (
        <div className="container place-self-center p-5 bg-gradient-to-br from-[#212952] to-[#a9bcdb] rounded-2xl  bg-[url(/images/header_background.png)] bg-cover">
            <div className='py-2 flex justify-between'>
                <div>
                    <h3 className='text-lg text-SecondaryGreenMAM'> {projectName} - {projectVersion}</h3>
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

            <Unity unityProvider={unityProvider} className={`w-full aspect-video ${!isLoaded && "hidden"}`} />



            <div className="flex flex-col sm:flex-row sm:justify-between flex-wrap pt-3 gap-3">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">

                    <Button
                        className="w-full sm:w-auto bg-MainGreenMAM text-black"
                        onClick={() => {
                            UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 0);
                        }}
                    >
                        Vue isométrique
                    </Button>

                    {!isMobile &&
                        <>
                            <Button
                            className="w-full sm:w-auto bg-MainGreenMAM text-black"
                                onClick={() => {
                                    UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 1);
                                }}
                            >
                                Vue 1ère personne
                            </Button>
                            <Button
                            className="w-full sm:w-auto bg-MainGreenMAM text-black"
                                onClick={() => {
                                    UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 2);
                                }}
                            >
                                Vue 3ème personne
                            </Button>
                        </>
                    }


                    <Button
                        className="w-full sm:w-auto bg-MainGreenMAM text-black"
                        onClick={() => {
                            UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 3);
                        }}
                    >
                        Visiter l'amphithéâtre
                    </Button>

                    <Button
                        className="w-full sm:w-auto bg-MainGreenMAM text-black"
                        onClick={() => {
                            UNSAFE__unityInstance?.SendMessage("WebInteraction", "ChangeScene", 4);
                        }}
                    >
                        Visiter la bibliothèque
                    </Button>

                </div>

                <div className="w-full sm:w-auto">

                    {/*
                    <p className='text-white'> : {isCheck ? "Offline" : "Online"} : </p>
                    <Toggle onPressedChange={(pressed) => {setIsCheck(pressed)}}>{isCheck? "Connect" : "Disconnect"}</Toggle>
                    */}


                    <Button
                        className="w-full sm:w-auto bg-MainBlueMAM"
                        onClick={() => {
                            UNSAFE__unityInstance?.SetFullscreen(true);
                        }}
                    >
                        Plein écran
                    </Button>
                </div>
            </div>



        </div>
    )
}

export default UnityGame;