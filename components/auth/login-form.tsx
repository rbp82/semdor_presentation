"use client"

import React, { useState, useEffect } from "react";
import {Button, Input, Select, SelectItem, Form, Link} from "@heroui/react";
import {Icon} from "@iconify/react";

import {DrRafaelLogo} from "../dr-rafael-logo";
import { useAuth } from "@/contexts/auth-context";

interface Organization {
    id: string;
    name: string;
    slug: string;
}

export default function LoginForm() {
    const { signIn } = useAuth();
    const [isVisible, setIsVisible] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [organizationsLoading, setOrganizationsLoading] = useState(true);
    const [showTenantSelect, setShowTenantSelect] = useState(false);

    // Fetch organizations on component mount
    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
                const response = await fetch(`${API_BASE_URL}/public/organizations`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const orgsData = await response.json();
                    setOrganizations(orgsData);
                    // Show tenant select if more than 1 organization
                    setShowTenantSelect(orgsData.length > 1);
                } else {
                    // Fallback to default organizations if API fails
                    const fallbackOrgs = [
                        { id: '123e4567-e89b-12d3-a456-426614174000', name: 'Clínica Dr. Rafael Braz', slug: 'clinica-dr-rafael' },
                        { id: '123e4567-e89b-12d3-a456-426614174001', name: 'Hospital São Lucas', slug: 'hospital-sao-lucas' },
                        { id: '123e4567-e89b-12d3-a456-426614174002', name: 'Centro Médico SEMDOR', slug: 'centro-semdor' }
                    ];
                    setOrganizations(fallbackOrgs);
                    setShowTenantSelect(fallbackOrgs.length > 1);
                }
            } catch (error) {
                console.error('Error fetching organizations:', error);
                // Use fallback organizations
                const fallbackOrgs = [
                    { id: '123e4567-e89b-12d3-a456-426614174000', name: 'Clínica Dr. Rafael Braz', slug: 'clinica-dr-rafael' },
                    { id: '123e4567-e89b-12d3-a456-426614174001', name: 'Hospital São Lucas', slug: 'hospital-sao-lucas' },
                    { id: '123e4567-e89b-12d3-a456-426614174002', name: 'Centro Médico SEMDOR', slug: 'centro-semdor' }
                ];
                setOrganizations(fallbackOrgs);
                setShowTenantSelect(fallbackOrgs.length > 1);
            } finally {
                setOrganizationsLoading(false);
            }
        };

        fetchOrganizations();
    }, []);

    const toggleVisibility = () => setIsVisible(!isVisible);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        const formData = new FormData(event.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;
        const organizationId = formData.get('organizationId') as string;

        // Validações básicas
        if (!email || !password) {
            setError("Por favor, preencha todos os campos obrigatórios.");
            setLoading(false);
            return;
        }

        if (showTenantSelect && !organizationId) {
            setError("Por favor, selecione uma organização.");
            setLoading(false);
            return;
        }

        const { error: signInError } = await signIn(email, password, organizationId);
        
        if (signInError) {
            setError(signInError);
        }
        
        setLoading(false);
    };

    return (
        <div className="flex h-full w-full flex-col items-center justify-center p-4">
            <div className="flex flex-col items-center pb-6">
                <DrRafaelLogo size={140} />
                <p className="text-xl font-medium">Portal do Paciente</p>
                <p className="text-small text-default-500">Acesse sua área restrita</p>
            </div>
            <div className="w-full max-w-md mx-auto rounded-large bg-content1 shadow-small mt-2 flex flex-col gap-4 p-8">
                <Form className="flex flex-col gap-3" validationBehavior="native" onSubmit={handleSubmit}>
                    <Input
                        isRequired
                        label="Email"
                        name="email"
                        placeholder="Digite seu email"
                        type="email"
                        variant="bordered"
                        isDisabled={loading}
                    />

                    {showTenantSelect && (
                        <Select
                            isRequired
                            label="Organização"
                            name="organizationId"
                            placeholder="Selecione sua organização"
                            variant="bordered"
                            isDisabled={loading || organizationsLoading}
                        >
                            {organizations.map((org) => (
                                <SelectItem key={org.id}>
                                    {org.name}
                                </SelectItem>
                            ))}
                        </Select>
                    )}
                    
                    <Input
                        isRequired
                        endContent={
                            <button type="button" onClick={toggleVisibility}>
                                {isVisible ? (
                                    <Icon
                                        className="text-default-400 pointer-events-none text-2xl"
                                        icon="solar:eye-closed-linear"
                                    />
                                ) : (
                                    <Icon
                                        className="text-default-400 pointer-events-none text-2xl"
                                        icon="solar:eye-bold"
                                    />
                                )}
                            </button>
                        }
                        label="Senha"
                        name="password"
                        placeholder="Digite sua senha"
                        type={isVisible ? "text" : "password"}
                        variant="bordered"
                        isDisabled={loading}
                    />
                    
                    {error && (
                        <div className="text-danger text-small bg-danger-50 p-3 rounded-lg border border-danger-200">
                            <Icon icon="solar:warning-circle-bold" className="inline mr-2" />
                            {error}
                        </div>
                    )}
                    
                    <Button 
                        className="w-full" 
                        color="primary" 
                        type="submit"
                        isLoading={loading}
                    >
                        {loading ? "Entrando..." : "Entrar"}
                    </Button>
                </Form>

                <p className="text-small text-center">
                    Não tem uma conta?&nbsp;
                    <Link href="/register" size="sm">
                        Criar Conta
                    </Link>
                </p>
                
                <p className="text-small text-center">
                    <Link href="#" size="sm" className="text-default-500">
                        Esqueceu a senha?
                    </Link>
                </p>
            </div>
        </div>
    );
}
