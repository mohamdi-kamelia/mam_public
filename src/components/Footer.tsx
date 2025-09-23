import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";


function Footer({ onMute, onVideo, onScreenShare, onLeave }) {
    return (
        <div className='h-15 flex p-2'>
            <div className="flex bg-MainBlueMAM rounded-lg pr-3 max-w-sm">
                <div className="h-full aspect-square p-1">
                    <Avatar className="h-full w-full">
                        <AvatarImage src="/images/Logo_Plateforme_blanc.png" alt="Logo de la Plateforme" />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                </div>
                <div className="pl-2 text-white">
                    <p className="no-wrap">NOM Prénom </p>
                    <p className="text-sm">Statut</p>
                </div>
            </div>

            <div className="flex px-3">
                <Button className="h-full px-2 mx-2 bg-MainGreenMAM" onClick={onMute}>Micro</Button>
                <Button className="h-full px-2 mx-2 bg-MainGreenMAM" onClick={onVideo}>Vidéo</Button>
                <Button className="h-full px-2 mx-2 bg-MainGreenMAM" onClick={onScreenShare}>Partage</Button>
                <Button className="h-full px-2 mx-2 bg-MainGreenMAM" onClick={onLeave}>Quitter</Button>
            </div>
        </div>
    )
}
export default Footer; 