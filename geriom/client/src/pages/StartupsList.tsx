import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, Rocket, Plus, Search, Globe } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";

const SECTORS = ["Tecnologia", "Saúde", "Fintech", "E-commerce", "Educação", "Logística", "Outro"];
const STAGES = [
  { value: "ideation", label: "Ideação" },
  { value: "pre-seed", label: "Pré-Seed" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Série A" },
  { value: "series-b", label: "Série B" },
  { value: "growth", label: "Growth" },
  { value: "mature", label: "Madura" },
];

export default function StartupsList() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("");
  const [selectedStage, setSelectedStage] = useState<string>("");

  const { data: startups = [], isLoading: startupsLoading } = trpc.startups.list.useQuery(
    {
      sector: selectedSector || undefined,
      stage: (selectedStage as any) || undefined,
    },
    { enabled: isAuthenticated }
  );

  const filteredStartups = useMemo(() => {
    return startups.filter((startup) => {
      const matchesSearch =
        startup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (startup.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

      return matchesSearch;
    });
  }, [startups, searchTerm]);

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
            <CardDescription>Você precisa estar autenticado para acessar esta página</CardDescription>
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
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <button
          onClick={() => setLocation("/dashboard")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao Dashboard
        </button>

        {/* Page Title */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Todas as Startups</h2>
            <p className="text-muted-foreground mt-2">
              Encontre e gerencie suas startups com filtros avançados
            </p>
          </div>
          <Button onClick={() => setLocation("/startups/new")} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600">
            <Plus className="w-4 h-4" />
            Nova Startup
          </Button>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Search */}
              <div className="space-y-2">
                <Label htmlFor="search" className="text-sm font-medium">
                  Buscar
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Nome ou descrição..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-slate-200"
                  />
                </div>
              </div>

              {/* Sector Filter */}
              <div className="space-y-2">
                <Label htmlFor="sector" className="text-sm font-medium">
                  Setor
                </Label>
                <Select value={selectedSector} onValueChange={setSelectedSector}>
                  <SelectTrigger id="sector" className="border-slate-200">
                    <SelectValue placeholder="Todos os setores" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os setores</SelectItem>
                    {SECTORS.map((sector) => (
                      <SelectItem key={sector} value={sector}>
                        {sector}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Stage Filter */}
              <div className="space-y-2">
                <Label htmlFor="stage" className="text-sm font-medium">
                  Estágio
                </Label>
                <Select value={selectedStage} onValueChange={setSelectedStage}>
                  <SelectTrigger id="stage" className="border-slate-200">
                    <SelectValue placeholder="Todos os estágios" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os estágios</SelectItem>
                    {STAGES.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value}>
                        {stage.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {startupsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin w-8 h-8 text-muted-foreground" />
          </div>
        ) : filteredStartups.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-12 text-center">
              <Rocket className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">
                {startups.length === 0 ? "Nenhuma startup cadastrada ainda" : "Nenhuma startup encontrada com esses filtros"}
              </p>
              <Button onClick={() => setLocation("/startups/new")} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Criar Primeira Startup
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStartups.map((startup) => (
              <Card
                key={startup.id}
                className="border-0 shadow-md hover:shadow-lg transition-all cursor-pointer group"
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
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Stage Badge */}
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {STAGES.find((s) => s.value === startup.stage)?.label || startup.stage}
                    </span>
                  </div>

                  {/* Description */}
                  {startup.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{startup.description}</p>
                  )}

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200 text-xs text-muted-foreground">
                    <div>
                      <p className="font-medium text-foreground">
                        {new Date(startup.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                      <p>Criada em</p>
                    </div>
                    {startup.website && (
                      <a
                        href={startup.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1 group/link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Globe className="w-3 h-3" />
                        <span className="truncate group-hover/link:underline">Website</span>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredStartups.length > 0 && (
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Mostrando {filteredStartups.length} de {startups.length} startup
            {startups.length !== 1 ? "s" : ""}
          </div>
        )}
      </main>
    </div>
  );
}
