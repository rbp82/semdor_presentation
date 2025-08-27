import React, { ImgHTMLAttributes } from "react";

interface DrRafaelImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  size?: number;
  width?: number | string;
  height?: number | string;
}

// Logo principal do Dr. Rafael Braz (usando logorb.svg diretamente)
export const DrRafaelLogo: React.FC<DrRafaelImageProps> = ({ size = 32, width, height, ...props }) => {
    return (
        <img
            src="/logorb.svg"
            alt="Dr. Rafael Braz Logo"
            width={size || width}
            height={size || height}
            style={{
                width: size || width,
                height: size || height,
                objectFit: 'contain'
            }}
            {...props}
        />
    );
};

// Ícone mini do Dr. Rafael Braz (usando logomini.svg diretamente)
export const DrRafaelSymbol: React.FC<DrRafaelImageProps> = ({ size = 50, width, height, ...props }) => {
    return (
        <img
            src="/logomini.svg"
            alt="Dr. Rafael Braz Icon"
            width={size || width}
            height={size || height}
            style={{
                width: size || width,
                height: size || height,
                objectFit: 'contain'
            }}
            {...props}
        />
    );
};

// Manter compatibilidade com AcmeIcon existente
export const AcmeIcon = DrRafaelSymbol;
