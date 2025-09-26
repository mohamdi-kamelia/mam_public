import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useState } from "react";

export function NameModal({userName, onUserNameChange} : {userName : string, onUserNameChange : (newUserName : string ) => void }) {

    let temp = userName;
    const [isOpen, setIsOpen] = useState<boolean>(true);


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger>
        
        <Button className="flex bg-MainBlueMAM p-0 pr-3 max-w-sm h-full text-left ">  
        <div className="h-full aspect-square p-1">
          <Avatar className="h-full w-full">
            <AvatarImage
              src="/images/Logo_Plateforme_blanc.png"
              alt="Logo de la Plateforme"
            />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
        </div>
        <div className="text-white h-full content-center">
          <p className="no-wrap">
            {userName != null ? userName : "NOM Prénom"}{" "}
          </p>
          <p className="text-sm">Statut</p>
        </div>
      </Button>


      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Profil utilisateur</DialogTitle>
          <DialogDescription>
            Profil temporaire, le temps de la session
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <div className="grid flex-1 gap-2">
            <Input
              id="userNameInput"
              defaultValue={userName}
              onChange={(e) => temp = e.target.value}
            />
          </div>
        </div>
        <DialogFooter className="sm:justify-start">
          <DialogClose >
            <Button type="button" variant="secondary" onClick={()=>onUserNameChange(temp)}>
              Valider
            </Button>
            <Button type="button" variant="secondary" onClick={()=>console.log("non")}>
              Annuler
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
