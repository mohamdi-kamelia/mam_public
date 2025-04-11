import React, { useState, useEffect, useRef } from 'react';

interface HeaderProps { }

const Header: React.FC<HeaderProps> = () => {
    const [imageHeight, setImageHeight] = useState<number>(0);
    const imageRef = useRef<HTMLImageElement>(null);
    const backgroundRef = useRef<HTMLDivElement>(null);
    const percentageHeight: number = 30;

    const updateBackgroundHeight = () => {
        if (imageRef.current && backgroundRef.current) {
            setImageHeight(imageRef.current.offsetHeight);
            backgroundRef.current.style.height = `${(imageHeight * percentageHeight) / 100}px`;
        }
    };

    useEffect(() => {
        const handleLoad = () => {
            updateBackgroundHeight();
        };

        if (imageRef.current?.complete) {
            handleLoad();
        } else if (imageRef.current) {
            imageRef.current.addEventListener('load', handleLoad);
        }

        window.addEventListener('resize', updateBackgroundHeight);

        return () => {
            if (imageRef.current) {
                imageRef.current.removeEventListener('load', handleLoad);
            }
            window.removeEventListener('resize', updateBackgroundHeight);
        };
    }, [imageHeight, percentageHeight]); // Added imageHeight and percentageHeight to the dependency array

    useEffect(() => {
        if (backgroundRef.current && imageHeight > 0) {
            backgroundRef.current.style.height = `${(imageHeight * percentageHeight) / 100}px`;
        }
    }, [imageHeight, percentageHeight]);

    return (
        <div className="w-full overflow-hidden flex flex-col justify-center relative">
            <img
                ref={imageRef}
                src="/images/test_header.png"
                alt="Bannière"
                className="sm:w-[45%] h-auto object-contain z-10"
            />
            <div
                ref={backgroundRef}
                className="absolute w-full bg-MainPinkMAM z-0 sm:visible"
                style={{ height: 0 }}
            ></div>
        </div>
    );
};

export default Header;