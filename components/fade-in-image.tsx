"use client";

import {LazyMotion, domAnimation, m, useAnimation} from "framer-motion";
import {useEffect, useState, useCallback} from "react";
import Image from "next/image";
import type {ImageProps} from "next/image";

const animationVariants = {
    hidden: {opacity: 0},
    visible: {opacity: 1},
};

export const FadeInImage = (props: ImageProps) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const animationControls = useAnimation();

    const handleLoad = useCallback(() => {
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            animationControls.start("visible");
        }
    }, [isLoaded, animationControls]); // Adicionada dependência faltante

    return (
        <LazyMotion features={domAnimation}>
            <m.div
                animate={animationControls}
                initial="hidden"
                transition={{duration: 0.5, ease: "easeOut"}}
                variants={animationVariants}
            >
                <Image 
                    {...props} 
                    onLoad={handleLoad}
                    priority={props.priority || false}
                />
            </m.div>
        </LazyMotion>
    );
};

export default FadeInImage;
