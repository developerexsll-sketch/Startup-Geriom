import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Rocket, Users, TrendingUp, ArrowRight, Search } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function Dashboard() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedFilter, setSelectedFilter] = useState<"all" | "sector" | "stage">("all");

  const { data: startups = [], isLoading: startupsLoading } = trpc.startups.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const sectors = Array.from(new Set(startups.map(s => s.sector)));
  const stages = ["ideation", "pre-seed", "seed", "series-a", "series-b", "growth", "mature"];

  const startupsCount = startups.length;
  const sectorsCount = sectors.length;
  const avgFoundersPerStartup = startups.length > 0
    ? Math.round((startups.reduce((acc) => acc + 1, 0) / startups.length) * 10) / 10
    : 0;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Loader2 className="animate-spin w-8 h-8 text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>Você precisa estar autenticado</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} className="w-full">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl text-foreground">Geriom</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setLocation("/profile")}
              variant="outline"
              size="sm"
            >
              Perfil
            </Button>
            <Button
              onClick={() => setLocation("/startups")}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Search className="w-4 h-4" />
              Ver Todas
            </Button>
            <Button
              onClick={() => setLocation("/startups/new")}
              size="sm"
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Plus className="w-4 h-4" />
              Nova Startup
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Bem-vindo, {user?.name || "Usuário"}
          </h2>
          <p className="text-muted-foreground">
            Gerencie suas startups e acompanhe o progresso de cada uma
          </p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Startups</CardTitle>
                <Rocket className="w-4 h-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{startupsCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {startupsCount === 1 ? "1 startup cadastrada" : `${startupsCount} startups cadastradas`}
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Setores</CardTitle>
                <TrendingUp className="w-4 h-4 text-indigo-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{sectorsCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {sectorsCount === 1 ? "1 setor" : `${sectorsCount} setores diferentes`}
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Média de Membros</CardTitle>
                <Users className="w-4 h-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{avgFoundersPerStartup}</div>
              <p className="text-xs text-muted-foreground mt-1">por startup</p>
            </CardContent>
          </Card>
        </div>

        {/* Startups List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground">Suas Startups</h3>
            <div className="flex gap-2">
              <Button
                variant={selectedFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("all")}
              >
                Todas
              </Button>
              <Button
                variant={selectedFilter === "sector" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("sector")}
              >
                Por Setor
              </Button>
              <Button
                variant={selectedFilter === "stage" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("stage")}
              >
                Por Estágio
              </Button>
            </div>
          </div>

          {startupsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin w-6 h-6 text-muted-foreground" />
            </div>
          ) : startups.length === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="py-12 text-center">
                <Rocket className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h4 className="text-lg font-semibold text-foreground mb-2">Nenhuma startup cadastrada</h4>
                <p className="text-muted-foreground mb-6">
                  Comece criando sua primeira startup para gerenciá-la aqui
                </p>
                <Button
                  onClick={() => setLocation("/startups/new")}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Criar Primeira Startup
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {startups.map((startup) => (
                <Card
                  key={startup.id}
                  className="border-0 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group"
                  onClick={() => setLocation(`/startups/${startup.id}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                          {startup.name}
                        </CardTitle>
                        <CardDescription className="mt-1">{startup.sector}</CardDescription>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-700 capitalize">
                        {startup.stage.replace("-", " ")}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {startup.description || "Sem descrição"}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t">
                      <span className="text-xs text-muted-foreground">
                        {new Date(startup.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-blue-600 transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
