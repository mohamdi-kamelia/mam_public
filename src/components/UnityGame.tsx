import { Unity, useUnityContext } from 'react-unity-webgl';
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useEffect, useCallback, useState, useRef } from 'react';
import VideoPlayer from './VideoPlayer';

function UnityGame({ onChangeJitsiRoom, conferenceUrl: webConferenceUrl }: { onChangeJitsiRoom: (newRoom: string) => void, conferenceUrl?: string }) {

    const [isMobile, setIsMobile] = useState<boolean>(false);

    const [isCheck, setIsCheck] = useState<boolean>(false);
    
    // TV Modal states
    const [videoUrl, setVideoUrl] = useState<string>("");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    
    // Sign Modal states
    const [signText, setSignText] = useState<string>("");
    const [signFilter, setSignFilter] = useState<string>("");
    const [isSignModalOpen, setIsSignModalOpen] = useState<boolean>(false);
    
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

    // Conference iframe states
    const [conferenceUrl, setConferenceUrl] = useState<string>("");
    const [isConferenceActive, setIsConferenceActive] = useState<boolean>(false);
    const [isConferenceFullscreen, setIsConferenceFullscreen] = useState<boolean>(false);

    const fullscreenContainerRef = useRef<HTMLDivElement>(null);

    const baseUnity = "https://mam-virtuelle.s3.fr-par.scw.cloud/UnityBuild/Build/";
    //const baseUnity = "/UnityBuild/Build/";
    const buildName = "UnityBuild";
    const { unityProvider, isLoaded, loadingProgression, UNSAFE__unityInstance, addEventListener, removeEventListener } = useUnityContext({
        loaderUrl: baseUnity + buildName + ".loader.js",
        dataUrl: baseUnity + buildName + ".data",
        frameworkUrl: baseUnity + buildName + ".framework.js",
        codeUrl: baseUnity + buildName + ".wasm",
    })

    // TV Modal handlers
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

    const closeModal = () => {
        console.log("Close TV modal button clicked - telling Unity to close TV interaction");

        if (isLoaded && UNSAFE__unityInstance) {
            // Tell Unity to close the TV interaction, which will:
            // 1. Close the modal
            // 2. Transition camera back
            // 3. Call CloseTVModal back to web to actually close the UI
            UNSAFE__unityInstance.SendMessage(
                "WebInteraction",
                "CloseTVInteraction"
            );
            console.log("Sent CloseTVInteraction message to Unity.");
        } else {
            console.warn("Unity instance not ready, cannot send CloseTVInteraction message.");
            // Fallback: just close the modal on web side
            setIsModalOpen(false);
            setVideoUrl("");
        }
    };

    // Sign Modal handlers
    const handleCloseSignModal = useCallback(() => {
        console.log("Close Sign Modal signal received from Unity");
        setIsSignModalOpen(false);
        setSignText("");
        setSignFilter("");
    }, []);

    const handleReceiveSignInteraction = useCallback((...parameters: any[]) => {
        const [text, filter] = parameters as [string, string];

        console.log("Sign Interaction received from Unity:");
        console.log("  Text:", text);
        console.log("  Filter:", filter);

        if (text) {
            setSignText(text);
            setSignFilter(filter || "No filter set");
            setIsSignModalOpen(true);
        } else {
            console.warn("Received Sign interaction with empty text.");
        }
    }, []);

    const closeSignModal = () => {
        console.log("Close Sign modal button clicked - telling Unity to close Sign interaction");

        if (isLoaded && UNSAFE__unityInstance) {
            UNSAFE__unityInstance.SendMessage(
                "WebInteraction",
                "CloseSignInteraction"
            );
            console.log("Sent CloseSignInteraction message to Unity.");
        } else {
            console.warn("Unity instance not ready, cannot send CloseSignInteraction message.");
            setIsSignModalOpen(false);
            setSignText("");
            setSignFilter("");
        }
    };

    const loadingPercentage = Math.round(loadingProgression * 100);

    // TV Modal event listeners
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

    // Sign Modal event listeners
    useEffect(() => {
        addEventListener("ReceiveSignInteraction", handleReceiveSignInteraction);
        return () => {
            removeEventListener("ReceiveSignInteraction", handleReceiveSignInteraction);
        };
    }, [addEventListener, removeEventListener, handleReceiveSignInteraction]);

    useEffect(() => {
        addEventListener("CloseSignModal", handleCloseSignModal);
        return () => {
            removeEventListener("CloseSignModal", handleCloseSignModal);
        };
    }, [addEventListener, removeEventListener, handleCloseSignModal]);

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

    useEffect(() => {
        console.log(isCheck)
        if (isCheck) {
            UNSAFE__unityInstance?.SendMessage("WebInterraction", "", isCheck);
        }

    }, [isCheck])

    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).CloseTVModal = handleCloseTVModal;
            (window as any).CloseSignModal = handleCloseSignModal;
        }

        return () => {
            if (typeof window !== 'undefined') {
                delete (window as any).CloseTVModal;
                delete (window as any).CloseSignModal;
            }
        };
    }, [handleCloseTVModal, handleCloseSignModal]);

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

    // Fullscreen functionality
    const handleFullscreen = useCallback(() => {
        if (!fullscreenContainerRef.current) return;

        if (!document.fullscreenElement) {
            fullscreenContainerRef.current.requestFullscreen().then(() => {
                setIsFullscreen(true);
            }).catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen().then(() => {
                setIsFullscreen(false);
            });
        }
    }, []);

    // Listen for fullscreen changes (e.g., when user presses ESC)
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    // Conference iframe handlers
    const handleJoinConference = useCallback((conferenceLink: string) => {
        console.log("Join Conference received from Unity:", conferenceLink);
        console.log("Web conference URL prop:", webConferenceUrl);

        // Check if webConferenceUrl is literally the string "conferenceUrl" (coding error)
        if (webConferenceUrl === "conferenceUrl") {
            console.error("ERROR: conferenceUrl prop is the literal string 'conferenceUrl'!");
            console.error("This means you're passing conferenceUrl=\"conferenceUrl\" instead of conferenceUrl={conferenceUrl}");
            console.error("Falling back to Unity's URL:", conferenceLink);
            // Treat it as if no web URL was provided
            const urlToUse = conferenceLink;

            const isValidUrl = urlToUse &&
                urlToUse.trim() !== "" &&
                urlToUse !== "conferenceLink" &&
                (urlToUse.startsWith("http://") || urlToUse.startsWith("https://"));

            if (!isValidUrl) {
                console.error("ERROR: Unity URL is also invalid:", urlToUse);
                setIsConferenceActive(false);
                return;
            }

            console.log("✓ Using Unity's URL:", urlToUse);
            setConferenceUrl(urlToUse);
            setIsConferenceActive(true);
            setIsConferenceFullscreen(false);
            return;
        }

        // Use web-provided conference URL if available and not empty, otherwise use Unity's URL
        const urlToUse = (webConferenceUrl && webConferenceUrl.trim() !== "") ? webConferenceUrl : conferenceLink;
        console.log("URL to use (before validation):", urlToUse, (webConferenceUrl && webConferenceUrl.trim() !== "") ? "(from web prop)" : "(from Unity)");

        // Validate the URL
        const isValidUrl = urlToUse &&
            urlToUse.trim() !== "" &&
            urlToUse !== "conferenceLink" && // Not the placeholder variable name
            (urlToUse.startsWith("http://") || urlToUse.startsWith("https://"));

        if (!isValidUrl) {
            console.error("ERROR: Invalid or missing conference URL!");
            console.error("  - Unity provided:", conferenceLink);
            console.error("  - Web provided:", webConferenceUrl);
            console.error("  - Final URL:", urlToUse);
            console.error("  - Iframe will NOT be shown");
            // Don't activate the iframe
            setIsConferenceActive(false);
            return;
        }

        console.log("✓ Valid conference URL:", urlToUse);
        setConferenceUrl(urlToUse);
        setIsConferenceActive(true);
        setIsConferenceFullscreen(false); // Start with mini mode
    }, [webConferenceUrl]);

    const handleLeaveConference = useCallback(() => {
        console.log("Leave Conference received from Unity");
        setIsConferenceActive(false);
        setIsConferenceFullscreen(false);
        setConferenceUrl("");
    }, []);

    // Debug effect to track conferenceUrl changes
    useEffect(() => {
        console.log("Conference URL state changed to:", conferenceUrl);
        console.log("Is conference active:", isConferenceActive);
        console.log("Should render iframe:", isConferenceActive && conferenceUrl && conferenceUrl.trim() !== "");
    }, [conferenceUrl, isConferenceActive]);

    const handleShowConference = useCallback(() => {
        console.log("Show Conference (fullscreen) received from Unity");
        setIsConferenceFullscreen(true);
    }, []);

    const handleHideConference = useCallback(() => {
        console.log("Hide Conference (mini mode) received from Unity");
        setIsConferenceFullscreen(false);
    }, []);

    const handleCloseConferenceFullscreen = useCallback(() => {
        console.log("Close button pressed - telling Unity to stand up");

        // Tell Unity to stand up the player
        if (isLoaded && UNSAFE__unityInstance) {
            UNSAFE__unityInstance.SendMessage(
                "WebInteraction",
                "StandUpPlayer"
            );
        }

        // The conference will go back to mini mode when Unity sends HideConference
        // We don't change the state here, let Unity control it
    }, [isLoaded, UNSAFE__unityInstance]);

    // Set up window functions for Unity to call
    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).JoinConference = handleJoinConference;
            (window as any).LeaveConference = handleLeaveConference;
            (window as any).ShowConference = handleShowConference;
            (window as any).HideConference = handleHideConference;
        }

        return () => {
            if (typeof window !== 'undefined') {
                delete (window as any).JoinConference;
                delete (window as any).LeaveConference;
                delete (window as any).ShowConference;
                delete (window as any).HideConference;
            }
        };
    }, [handleJoinConference, handleLeaveConference, handleShowConference, handleHideConference]);

    return (
        <div className="flex flex-col place-self-center bg-gradient-to-br from-[#212952] to-[#a9bcdb] bg-[url(/images/header_background.png)] bg-cover h-full w-full">
            <div className='  py-2 w-full flex items-center px-4 '>
                <div className='w-full'>
                    <h3 className='text-lg text-SecondaryGreenMAM text-center'>Bienvenue dans la Maison des Mathématiques Virtuelles !</h3>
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
                    id="unity-canvas"
                    unityProvider={unityProvider}
                    // Unity canvas should fill this parent container
                    className="absolute inset-0 w-full h-full "
                    tabIndex={0}
                />



                {/* TV Modal: Conditionally rendered based on isModalOpen */}
                {isModalOpen && (
                    <div className="absolute inset-0 flex items-center justify-center z-50">
                        <div className="w-[73%] bg-transparent bg-opacity-75 rounded-lg overflow-hidden flex flex-col">
                            {/* Video takes full width of container */}
                            <div className="w-full aspect-video">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={videoUrl + "?loop=1&autoplay=1"}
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

                {/* Sign Modal */}
                {isSignModalOpen && (
                    <div className="absolute inset-0 flex items-center justify-center z-50 bg-[#989ced39]">
                        <div className="w-[600px] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col p-6">
                            <h2 className="text-3xl font-bold text-gray-800 mb-4 text-center">
                                {signText}
                            </h2>
                            
                            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                                <p className="text-sm font-semibold text-blue-800 mb-2">
                                    FILTER / CATÉGORIE:
                                </p>
                                <p className="text-2xl font-bold text-blue-900">
                                    {signFilter}
                                </p>
                            </div>

                            <div className="bg-gray-50 rounded p-4 mb-4">
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>Test Information:</strong>
                                </p>
                                <p className="text-xs text-gray-500">
                                    This modal shows the filter value from the database.<br/>
                                    In production, this could be used to filter library content,<br/>
                                    open search interfaces, or display relevant resources.
                                </p>
                            </div>

                            <div className="w-full flex justify-center">
                                <Button
                                    onClick={closeSignModal}
                                    className="bg-red-600 text-white hover:bg-red-700 px-8 py-3 rounded font-semibold text-lg"
                                >
                                    Fermer
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Conference iframe - Single instance that repositions based on fullscreen state */}
                {isConferenceActive && conferenceUrl && conferenceUrl.trim() !== "" && (
                    <div
                        className={`absolute transition-all duration-300 ${isConferenceFullscreen
                            ? 'inset-0 z-50 bg-black bg-opacity-90 mx-[2%] my-2 rounded-2xl shadow-2xl'
                            : 'bottom-4 right-4 w-[400px] h-[225px] z-40'
                            }`}
                    >
                        <div className={`w-full h-full flex flex-col ${isConferenceFullscreen ? 'p-4' : ''}`}>
                            {/* iframe container */}
                            <div className={`bg-black overflow-hidden ${isConferenceFullscreen
                                ? 'flex-grow rounded-lg mb-4'
                                : 'w-full h-full  rounded-lg shadow-2xl border-2 border-gray-600'
                                }`}>
                                {/* Iframe fills its container 
                                <iframe
                                    key={conferenceUrl}
                                    src={conferenceUrl}
                                    className="w-full h-full"
                                    allow="camera; microphone; fullscreen; display-capture; autoplay"
                                    allowFullScreen
                                    title="Conference Stream"
                                />
                                */}


                                <VideoPlayer url={conferenceUrl} />
                            </div>

                            {/* Close button - only visible in fullscreen */}
                            {isConferenceFullscreen && (
                                <div className="w-full flex justify-center">
                                    <Button
                                        onClick={handleCloseConferenceFullscreen}
                                        className="bg-red-600 text-white hover:bg-red-700 px-8 py-3 rounded font-semibold text-lg"
                                    >
                                        Fermer (Se lever)
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Fullscreen button overlay - only visible when Unity is loaded and not in conference fullscreen */}
                {isLoaded && !isConferenceFullscreen && (
                    <div className="absolute top-4 left-[1%] z-40">
                        <Button
                            onClick={handleFullscreen}
                            className="bg-MainBlueMAM hover:bg-blue-600 text-white px-4 py-2 rounded shadow-lg"
                        >
                            {isFullscreen ? "Quitter le plein écran" : "Plein écran"}
                        </Button>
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