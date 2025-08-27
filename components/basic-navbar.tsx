"use client"

import type {NavbarProps} from "@heroui/react";

import React from "react";
import {
    Navbar,
    NavbarBrand,
    NavbarContent,
    NavbarItem,
    NavbarMenu,
    NavbarMenuItem,
    NavbarMenuToggle,
    Link,
    Button,
    Divider,
    cn,
} from "@heroui/react";
import {Icon} from "@iconify/react";

import {DrRafaelSymbol} from "./dr-rafael-logo";

const menuItems = [
    "About",
    "Blog",
    "Customers",
    "Pricing",
    "Enterprise",
    "Changelog",
    "Documentation",
    "Contact Us",
];

const BasicNavbar = React.forwardRef<HTMLElement, NavbarProps>(
    ({classNames = {}, ...props}, ref) => {
        const [isMenuOpen, setIsMenuOpen] = React.useState(false);

        return (
            <Navbar
                ref={ref}
                {...props}
                maxWidth="full"
                classNames={{
                    base: cn("border-default-100 bg-background/80 backdrop-blur-md fixed top-0 z-50 w-full", {
                        "bg-default-200/50 dark:bg-default-100/50": isMenuOpen,
                    }),
                    wrapper: "w-full max-w-full px-4",
                    item: "hidden md:flex",
                    ...classNames,
                }}
                height="60px"
                isMenuOpen={isMenuOpen}
                onMenuOpenChange={setIsMenuOpen}
                position="sticky"
            >
                {/* Left Content */}
                <NavbarBrand>
                    <div className="p-1">
                        <DrRafaelSymbol size={32} />
                    </div>
                    <span className="text-small text-brand-primary ml-2 font-heading font-bold">DR. RAFAEL BRAZ</span>
                </NavbarBrand>

                {/* Center Content */}
                <NavbarContent className="hidden md:flex" justify="center">
                    <NavbarItem isActive className="data-[active='true']:font-bold">
                        <Link aria-current="page" className="text-brand-primary font-body font-bold" href="#" size="sm">
                            Início
                        </Link>
                    </NavbarItem>
                    <NavbarItem>
                        <Link className="text-brand-dark font-body font-bold" href="#" size="sm">
                            Especialidades
                        </Link>
                    </NavbarItem>
                    <NavbarItem>
                        <Link className="text-brand-dark font-body font-bold" href="#" size="sm">
                            Tratamentos
                        </Link>
                    </NavbarItem>
                    <NavbarItem>
                        <Link className="text-brand-dark font-body font-bold" href="#" size="sm">
                            Sobre o Dr.
                        </Link>
                    </NavbarItem>
                    <NavbarItem>
                        <Link className="text-brand-dark font-body font-bold" href="#" size="sm">
                            Contato
                        </Link>
                    </NavbarItem>
                </NavbarContent>

                {/* Right Content */}
                <NavbarContent className="hidden md:flex" justify="end">
                    <NavbarItem className="ml-2 flex! gap-2">
                        <Button 
                            className="text-brand-primary font-body font-bold" 
                            radius="full" 
                            variant="light"
                            as={Link}
                            href="/login"
                        >
                            Portal do Paciente
                        </Button>
                        <Button
                            className="bg-brand-primary text-white font-body font-bold"
                            endContent={<Icon icon="material-symbols:calendar-today" />}
                            radius="full"
                        >
                            Agendar Consulta
                        </Button>
                    </NavbarItem>
                </NavbarContent>

                <NavbarContent className="md:hidden basis-1 pl-4" justify="end">
                    <NavbarMenuToggle className="text-default-400" />
                </NavbarContent>

                <NavbarMenu
                    className="bg-default-200/50 shadow-medium dark:bg-default-100/50 top-[calc(var(--navbar-height)-1px)] max-h-fit pt-6 pb-6 backdrop-blur-md backdrop-saturate-150"
                    motionProps={{
                        initial: {opacity: 0, y: -20},
                        animate: {opacity: 1, y: 0},
                        exit: {opacity: 0, y: -20},
                        transition: {
                            ease: "easeInOut",
                            duration: 0.2,
                        },
                    }}
                >
                    <NavbarMenuItem>
                        <Button fullWidth as={Link} href="/login" variant="faded" className="font-body font-bold">
                            Portal do Paciente
                        </Button>
                    </NavbarMenuItem>
                    <NavbarMenuItem className="mb-4">
                        <Button fullWidth as={Link} className="bg-foreground text-background font-body font-bold" href="/#">
                            Agendar Consulta
                        </Button>
                    </NavbarMenuItem>
                    {menuItems.map((item, index) => (
                        <NavbarMenuItem key={`${item}-${index}`}>
                            <Link className="text-default-500 mb-2 w-full font-body font-bold" href="#" size="md">
                                {item}
                            </Link>
                            {index < menuItems.length - 1 && <Divider className="opacity-50" />}
                        </NavbarMenuItem>
                    ))}
                </NavbarMenu>
            </Navbar>
        );
    },
);

BasicNavbar.displayName = "BasicNavbar";

export default BasicNavbar;
