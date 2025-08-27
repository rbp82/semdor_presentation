'use client'

import React from "react";
import {Button} from "@heroui/react";
import {Icon} from "@iconify/react";
import Link from "next/link";

import AppScreenshot from "@/components/app-screenshot";

export default function HomePage() {
  return (
    <div className="bg-background relative flex min-h-screen w-full flex-col">
      <main className="flex flex-col items-center rounded-2xl px-3 md:rounded-3xl md:px-0">
        <section className="z-20 my-14 flex flex-col items-center justify-center gap-[18px] sm:gap-6">
          <Button
            className="border-primary/20 bg-primary/10 text-small text-primary h-9 overflow-hidden border-1 px-[18px] py-2 leading-5 font-body font-medium"
            endContent={
              <Icon
                className="flex-none outline-hidden text-primary"
                icon="heroicons:sparkles"
                width={16}
              />
            }
            radius="full"
            variant="bordered"
          >
            SEMDOR Base Template
          </Button>
          <div className="text-center text-[clamp(40px,10vw,44px)] leading-[1.2] font-heading font-bold tracking-tighter sm:text-[64px]">
            <div className="bg-hero-section-title bg-clip-text text-transparent">
              Bem-vindo ao <br /> SEMDOR Base
            </div>
          </div>
          <p className="text-default-600 text-center leading-7 font-body font-normal sm:w-[566px] sm:text-[18px]">
            Template Next.js 15 otimizado para aplicações médicas com autenticação multitenancy, 
            HeroUI v2.8, Tailwind CSS v4 e tema Dr. Rafael Braz pré-configurado.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
            <Button
              as={Link}
              href="/dashboard"
              className="bg-primary text-primary-foreground font-heading font-semibold h-10 w-[180px] px-[16px] py-[10px] leading-5"
              radius="full"
              startContent={<Icon icon="heroicons:chart-bar" width={20} />}
            >
              Dashboard
            </Button>
            <Button
              as={Link}
              href="/about"
              className="border-primary/30 text-primary font-heading font-medium h-10 w-[180px] border-1 px-[16px] py-[10px] leading-5 hover:bg-primary/10"
              endContent={
                <span className="bg-primary/10 pointer-events-none flex h-[22px] w-[22px] items-center justify-center rounded-full">
                  <Icon
                    className="text-primary [&>path]:stroke-[1.5]"
                    icon="heroicons:arrow-right"
                    width={16}
                  />
                </span>
              }
              radius="full"
              variant="bordered"
            >
              Sobre
            </Button>
          </div>
        </section>
        <div className="bg-background z-20 mt-auto w-[calc(100%-calc(--spacing(4)*2))] max-w-6xl overflow-hidden rounded-tl-2xl rounded-tr-2xl border-1 border-primary/10 bg-content1/50 backdrop-blur-sm p-4">
          <AppScreenshot />
        </div>
      </main>
      {/* Fundo gradiente médico */}
      <div className="pointer-events-none absolute inset-0 top-[-25%] z-10 scale-150 select-none sm:scale-125">
        <div className="w-full h-full bg-gradient-to-br from-primary/5 via-secondary/3 to-success/5 opacity-60"></div>
      </div>
    </div>
  );
}
