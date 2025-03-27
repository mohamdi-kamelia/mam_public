function Objectiv() {
    return (

        <div className="container py-5 place-self-center">
            <h2 className="text-2xl pb-5 font-semibold">Les éléments à tester :</h2>
            <div className="md:flex">
                <div className="md:pr-10 flex flex-col items-center text-center">


                    <svg fill="#E74A34" className="max-h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M160 48a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM126.5 199.3c-1 .4-1.9 .8-2.9 1.2l-8 3.5c-16.4 7.3-29 21.2-34.7 38.2l-2.6 7.8c-5.6 16.8-23.7 25.8-40.5 20.2s-25.8-23.7-20.2-40.5l2.6-7.8c11.4-34.1 36.6-61.9 69.4-76.5l8-3.5c20.8-9.2 43.3-14 66.1-14c44.6 0 84.8 26.8 101.9 67.9L281 232.7l21.4 10.7c15.8 7.9 22.2 27.1 14.3 42.9s-27.1 22.2-42.9 14.3L247 287.3c-10.3-5.2-18.4-13.8-22.8-24.5l-9.6-23-19.3 65.5 49.5 54c5.4 5.9 9.2 13 11.2 20.8l23 92.1c4.3 17.1-6.1 34.5-23.3 38.8s-34.5-6.1-38.8-23.3l-22-88.1-70.7-77.1c-14.8-16.1-20.3-38.6-14.7-59.7l16.9-63.5zM68.7 398l25-62.4c2.1 3 4.5 5.8 7 8.6l40.7 44.4-14.5 36.2c-2.4 6-6 11.5-10.6 16.1L54.6 502.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L68.7 398z" /></svg>
                    <h3 className="text-xl text-RedPlateforme font-bold">Déplacement</h3>

                    <p className="py-2 text-justify ">

                        Ce que nous souhaitons tester, c'est avant tout l'ergonomie des contrôles afin d'identifier ceux qui sont les mieux adaptés aux utilisateurs ciblés. Il est essentiel de vérifier quels contrôles fonctionnent bien avec le matériel dont disposent les utilisateurs. Cette étape est cruciale pour créer une expérience immersive et agréable, éviter de frustrer l'utilisateur et minimiser sa charge mentale. 
                        Les déplacements doivent être perçus comme naturels par les utilisateurs. <br/>
                        N'hésitez pas à tester les contrôles indépendamment, ou même plusieurs types simultanément, afin d'identifier ceux qui vous paraissent les plus ergonomiques, les plus naturels et les plus simples à utiliser. L'objectif est de trouver ce qui vous met le plus à l'aise, que ce soit à la souris, au clavier, à l'écran tactile ou via tout autre dispositif.                    </p>
                </div>
                <div className=" flex flex-col items-center text-center">
                    <svg fill="#E74A34" className="max-h-15"  xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M469.3 19.3l23.4 23.4c25 25 25 65.5 0 90.5l-56.4 56.4L322.3 75.7l56.4-56.4c25-25 65.5-25 90.5 0zM44.9 353.2L299.7 98.3 413.7 212.3 158.8 467.1c-6.7 6.7-15.1 11.6-24.2 14.2l-104 29.7c-8.4 2.4-17.4 .1-23.6-6.1s-8.5-15.2-6.1-23.6l29.7-104c2.6-9.2 7.5-17.5 14.2-24.2zM249.4 103.4L103.4 249.4 16 161.9c-18.7-18.7-18.7-49.1 0-67.9L94.1 16c18.7-18.7 49.1-18.7 67.9 0l19.8 19.8c-.3 .3-.7 .6-1 .9l-64 64c-6.2 6.2-6.2 16.4 0 22.6s16.4 6.2 22.6 0l64-64c.3-.3 .6-.7 .9-1l45.1 45.1zM408.6 262.6l45.1 45.1c-.3 .3-.7 .6-1 .9l-64 64c-6.2 6.2-6.2 16.4 0 22.6s16.4 6.2 22.6 0l64-64c.3-.3 .6-.7 .9-1L496 350.1c18.7 18.7 18.7 49.1 0 67.9L417.9 496c-18.7 18.7-49.1 18.7-67.9 0l-87.4-87.4L408.6 262.6z" /></svg>                    
                    <h3 className="text-xl text-RedPlateforme font-bold">Style graphique</h3>

                    <p className="py-2 text-justify">
                        Dans cette phase de préproduction, nous avons réalisé une démonstration qui présente deux styles graphiques possibles : une version en 2D isométrique et une autre en 3D isométrique. L’objectif est de déterminer lequel des deux styles est le plus clair, le plus agréable à utiliser et le plus cohérent avec l’univers que nous souhaitons créer.
                        <br/>
                        Les deux versions doivent être explorées en prenant en compte à la fois l’aspect visuel et le ressenti général, notamment en ce qui concerne la navigation, la lisibilité et l’immersion. Cette comparaison permet de recueillir des impressions utiles pour orienter les prochaines étapes du développement.
                        Les retours obtenus contribueront à définir un environnement virtuel fonctionnel, accueillant et adapté à une expérience pédagogique de qualité.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Objectiv