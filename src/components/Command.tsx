import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
  } from "@/components/ui/accordion"

function Command(){
    return(
        <div className="container py-5 place-self-center ">
            <h2 className="text-2xl pb-2 font-semibold">Comment utiliser l'app ?</h2>
            <p>
                Pour <strong>"focus"</strong> l'application et ainsi pouvoir interagir avec il suffit de cliquer dessus. <br />
                Pour sortir de la démo et retrouver le curseur de la souris, cliquez sur <strong>“Échap”</strong> ou <strong>“P”</strong>.
            </p>

            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>Comment se déplacer ?</AccordionTrigger>
                    <AccordionContent>
                        <p>Le choix du mode déplacement est à sélectionner dans le menu "pause" en haut à droite de l'écran, puis dans "réglage"</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li><strong>Au clavier :</strong> ZQSD ou flèches directionnelles.</li>
                            <li><strong>À la souris :</strong> clic ou glissement.</li>
                            <li><strong>Sur mobile :</strong> joystick virtuel ou déplacement par clic tactile.</li>
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger>Comment zoomer ?</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Avec la molette de la souris ou en glissant avec deux doigts sur le pavé tactile.</li>
                            <li>En déplaçant le slider "Zoom" présent dans le menu réglage accessible en cliquant sur le bouton "pause" en haut à droite </li>
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                    <AccordionTrigger>Comment interagir avec le monde ?</AccordionTrigger>
                    <AccordionContent>
                        Lorsqu'une interaction est possible, un message apparaîtra à l'écran :
                        <ul className="list-disc pl-5 space-y-1 mt-2">
                            <li><strong>Sur ordinateur :</strong> appuyez sur la touche <strong>F</strong>.</li>
                            <li><strong>Sur mobile :</strong> appuyez sur le bouton d'interaction affiché à l'écran.</li>
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4">
                    <AccordionTrigger>Comment changer de vue/scènes ?</AccordionTrigger>
                    <AccordionContent>
                    Cliquez sur les boutons <strong>Vue Isométrique</strong>, <strong>Vue 1ère personne</strong> ou <strong>Vue 3ème personne</strong> pour changer de type de vue sur la scène principal. 
                    <br/>
                    <br/>
                    Les boutons <strong>Visiter l'amphithéâtre</strong> et <strong>Visiter la bibliothèque</strong> pour changer de scène 
                    <br />

                    NB : Seul la vue isométrique est disponible pour les scènes "amphithéâtre" et "bibliothèque"
                    </AccordionContent>
                </AccordionItem> 
            </Accordion>
        </div>
    )
}

export default Command;