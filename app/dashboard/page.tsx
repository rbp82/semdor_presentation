"use client";

import { Card, CardBody, CardHeader, Button } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useAuth } from "@/contexts/auth-context";

export default function DashboardPage() {
  const { user, signOut, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <Card>
          <CardBody className="text-center p-8">
            <Icon icon="heroicons:exclamation-triangle" className="text-warning text-6xl mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Acesso Negado</h2>
            <p className="text-default-500">
              Você precisa estar logado para acessar o dashboard.
            </p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground">
            Dashboard SEMDOR
          </h1>
          <p className="text-default-600 font-body">
            Bem-vindo, {user?.email || 'Usuário'}
          </p>
        </div>
        <Button
          color="danger"
          variant="light"
          size="sm"
          onPress={signOut}
          startContent={<Icon icon="heroicons:arrow-left-on-rectangle" />}
        >
          Sair
        </Button>
      </div>

      {/* Welcome Card */}
      <Card className="shadow-medium">
        <CardHeader className="flex gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Icon icon="heroicons:heart" className="text-primary text-2xl" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-xl text-foreground">
              Template SEMDOR Base
            </h2>
            <p className="text-default-600 font-body text-sm">
              Seu dashboard está funcionando perfeitamente!
            </p>
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-default-600 font-body mb-4">
            Este é o dashboard do template SEMDOR Base. Você pode personalizar esta página
            conforme suas necessidades médicas específicas.
          </p>
          <div className="flex gap-3">
            <Button
              color="primary"
              startContent={<Icon icon="heroicons:book-open" />}
            >
              Ver Documentação
            </Button>
            <Button
              variant="bordered"
              startContent={<Icon icon="heroicons:code-bracket" />}
            >
              Exemplos
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-small">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="font-heading font-medium text-sm">Autenticação</h3>
            <Icon icon="heroicons:shield-check" className="text-success text-xl" />
          </CardHeader>
          <CardBody className="pt-0">
            <div className="text-2xl font-heading font-bold text-success">
              ✓ Ativo
            </div>
            <p className="text-xs text-default-500 font-body">
              Sistema de autenticação funcionando
            </p>
          </CardBody>
        </Card>

        <Card className="shadow-small">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="font-heading font-medium text-sm">Multitenancy</h3>
            <Icon icon="heroicons:building-office" className="text-primary text-xl" />
          </CardHeader>
          <CardBody className="pt-0">
            <div className="text-2xl font-heading font-bold text-primary">
              Pronto
            </div>
            <p className="text-xs text-default-500 font-body">
              Suporte a múltiplas organizações
            </p>
          </CardBody>
        </Card>

        <Card className="shadow-small">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="font-heading font-medium text-sm">Template</h3>
            <Icon icon="heroicons:sparkles" className="text-secondary text-xl" />
          </CardHeader>
          <CardBody className="pt-0">
            <div className="text-2xl font-heading font-bold text-secondary">
              v1.0.0
            </div>
            <p className="text-xs text-default-500 font-body">
              SEMDOR Base atualizado
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Next Steps Card */}
      <Card className="shadow-medium">
        <CardHeader>
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Próximos Passos
          </h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Icon icon="heroicons:document-text" className="text-primary text-xl mt-1" />
              <div>
                <h4 className="font-heading font-medium text-foreground">
                  Leia a Documentação
                </h4>
                <p className="text-sm text-default-600 font-body">
                  Consulte PLATFORM_GUIDE.md para entender a arquitetura completa
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Icon icon="heroicons:cog-6-tooth" className="text-secondary text-xl mt-1" />
              <div>
                <h4 className="font-heading font-medium text-foreground">
                  Configure o Supabase
                </h4>
                <p className="text-sm text-default-600 font-body">
                  Adicione suas variáveis de ambiente no .env.local
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Icon icon="heroicons:cube" className="text-success text-xl mt-1" />
              <div>
                <h4 className="font-heading font-medium text-foreground">
                  Veja os Exemplos
                </h4>
                <p className="text-sm text-default-600 font-body">
                  Explore /components/examples/ para padrões de código
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Icon icon="heroicons:rocket-launch" className="text-warning text-xl mt-1" />
              <div>
                <h4 className="font-heading font-medium text-foreground">
                  Inicie o Desenvolvimento
                </h4>
                <p className="text-sm text-default-600 font-body">
                  Use DEVELOPMENT_GUIDE.md para criar novos módulos
                </p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
