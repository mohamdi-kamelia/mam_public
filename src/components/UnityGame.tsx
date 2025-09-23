
import { Unity, useUnityContext } from 'react-unity-webgl';
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useEffect, useCallback, useState, useRef } from 'react';

function UnityGame({onChangeJitsiRoom}) {

    const [projectName, SetProjectName] = useState("");
    const [projectVersion, SetProjectVersion] = useState("");
    const [isMobile, setIsMobile] = useState(false);

    const [isCheck, setIsCheck] = useState(false);
    const [videoUrl, setVideoUrl] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fullscreenContainerRef = useRef<HTMLDivElement>(null);

    //const baseUnity = "https://mam-virtuelle.s3.fr-par.scw.cloud/UnityBuild/Build/....";
    const baseUnity = "UnityBuild/Build/";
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

    const handleCloseTVModal = useCallback(() => {
        console.log("Close TV Modal signal received from Unity");
        setIsModalOpen(false);
        setVideoUrl("");
    }, []);

    const handleReceiveTVInteraction = useCallback((...parameters: any[]) => {
        let [url] = parameters as [string];

        if (url.includes("watch?v=")) {
            const videoId = url.split("watch?v=")[1].split("&")[0];
            url = `https://www.youtube.com/embed/${videoId}`;
        }

        console.log("TV Interaction received from Unity with embed URL:", url);

        if (url) {
            setVideoUrl(url);
            setIsModalOpen(true);
        } else {
            console.warn("Received TV interaction with an empty video URL.");
        }
    }, []);

    const loadingPercentage = Math.round(loadingProgression * 100);

    useEffect(() => {
        addEventListener("GetData", handleGetData);
        return () => {
            removeEventListener("GetData", handleGetData);
        };
    }, [addEventListener, removeEventListener, handleGetData]);

    useEffect(() => {
        addEventListener("ReceiveTVInteraction", handleReceiveTVInteraction);
        return () => {
            removeEventListener("ReceiveTVInteraction", handleReceiveTVInteraction);
        };
    }, [addEventListener, removeEventListener, handleReceiveTVInteraction]);

    useEffect(() => {
        addEventListener("CloseTVModal", handleCloseTVModal);
        return () => {
            removeEventListener("CloseTVModal", handleCloseTVModal);
        };
    }, [addEventListener, removeEventListener, handleCloseTVModal]);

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
            //console.log("Sending Mobile State to Unity:", isMobile ? 1 : 0);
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

    // Function to handle fullscreen request for the container
    const handleFullscreen = () => {
        if (fullscreenContainerRef.current) {
            if (!document.fullscreenElement) {
                fullscreenContainerRef.current.requestFullscreen().catch(err => {
                    alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
                });
            } else {
                document.exitFullscreen();
            }
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setVideoUrl("");

        if (isLoaded && UNSAFE__unityInstance) {
            UNSAFE__unityInstance.SendMessage(
                "WebInteraction",
                "NotifyTVModalClosed"
            );
            console.log("Sent NotifyTVModalClosed message to Unity.");
        } else {
            console.warn("Unity instance not ready, cannot send NotifyTVModalClosed message.");
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).CloseTVModal = handleCloseTVModal;
        }
        
        return () => {
            if (typeof window !== 'undefined') {
                delete (window as any).CloseTVModal;
            }
        };
    }, [handleCloseTVModal]);

    const handleJoinRoom = useCallback((...parameters: any[]) => {
        const [roomName] = parameters as [string];
        onChangeJitsiRoom(roomName);
    }, []);

    const handleExitRoom = useCallback(() => {
        onChangeJitsiRoom("");
    }, []);

    useEffect(() => {
        addEventListener("UnityJoinRoom", handleJoinRoom);
        addEventListener("UnityExitRoom", handleExitRoom);
        return () => {
            removeEventListener("UnityJoinRoom", handleJoinRoom);
            removeEventListener("UnityExitRoom", handleExitRoom);
        };
    }, [addEventListener, removeEventListener, handleJoinRoom, handleExitRoom]);

    return (
        <div className=" flex flex-col place-self-center bg-gradient-to-br from-[#212952] to-[#a9bcdb] bg-[url(/images/header_background.png)] bg-cover h-full w-full">
            <div className='  py-2 w-full flex items-center px-4 '>
                <div className='w-full'>
                    <h3 className='text-lg text-SecondaryGreenMAM text-center'>Salle principale</h3>
                </div>
            </div>



            {!isLoaded &&
                <div className='relative flex-grow'>

                    <div className='absolute bg-RedPlateforme content-center justify-items-center w-full h-full'>
                        <h4 className='text-2xl text-white'>Chargement ....</h4>
                        <Progress className='mt-5 text-stone-100 max-w-100' value={loadingPercentage} />
                    </div>
                </div>
            }

            {/* Container for Unity and Modal that will go fullscreen */}
            <div
                ref={fullscreenContainerRef}
                className={`relative flex-grow ${!isLoaded ? "hidden" : "block"}`} // Hidden while loading, then block
                >
                <Unity
                    unityProvider={unityProvider}
                    // Unity canvas should fill this parent container
                    className="absolute inset-0 w-full h-full" 

                />



                {/* Modal: Conditionally rendered based on isModalOpen */}
                {isModalOpen && (
                    <div className="absolute inset-0 flex items-center justify-center z-50">
                        <div className="w-[73%] bg-transparent bg-opacity-75 rounded-lg overflow-hidden flex flex-col">
                            {/* Video takes full width of container */}
                            <div className="w-full aspect-video">
                                <iframe 
                                    width="100%" 
                                    height="100%" 
                                    src={videoUrl}
                                    title="YouTube video player" 
                                    frameBorder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                    referrerPolicy="strict-origin-when-cross-origin" 
                                    allowFullScreen
                                ></iframe>
                            </div>
                            
                            {/* Button container with flex centering */}
                            <div className="w-full py-4 flex justify-center">
                                <Button
                                    onClick={closeModal}
                                    className="bg-white text-red-600 hover:bg-gray-200 px-6 py-2 rounded font-semibold"
                                >
                                    Fermer
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {/*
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

                    <Button
                        className="w-full sm:w-auto bg-MainBlueMAM"
                        onClick={ handleFullscreen }
                        >
                        Plein écran
                    </Button>
                </div>
            </div>
            */}
            </div>
        )
}

export default UnityGame;