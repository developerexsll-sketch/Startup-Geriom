import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Rocket, Users, Edit2, Trash2, Plus, Globe } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

interface StartupDetailProps {
  params: {
    id: string;
  };
}

export default function StartupDetail({ params }: StartupDetailProps) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const startupId = parseInt(params.id);

  const { data: startup, isLoading: startupLoading } = trpc.startups.getById.useQuery(
    { id: startupId },
    { enabled: isAuthenticated }
  );

  const { data: members = [], isLoading: membersLoading } = trpc.members.listByStartup.useQuery(
    { startupId },
    { enabled: isAuthenticated && !!startup }
  );

  const deleteMutation = trpc.startups.delete.useMutation();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja deletar esta startup? Esta ação não pode ser desfeita.")) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync({ id: startupId });
      toast.success("Startup deletada com sucesso!");
      setLocation("/dashboard");
    } catch (error) {
      toast.error("Erro ao deletar startup");
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading || startupLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Loader2 className="animate-spin w-8 h-8 text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated || !startup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Startup não encontrada</CardTitle>
            <CardDescription>A startup que você procura não existe ou você não tem permissão</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/dashboard")} className="w-full">
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stageLabels: Record<string, string> = {
    ideation: "Ideação",
    "pre-seed": "Pré-Seed",
    seed: "Seed",
    "series-a": "Série A",
    "series-b": "Série B",
    growth: "Crescimento",
    mature: "Madura",
  };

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
      <main className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={() => setLocation("/dashboard")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao Dashboard
        </button>

        {/* Startup Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-2">{startup.name}</h2>
              <div className="flex items-center gap-3">
                <span className="text-lg text-muted-foreground">{startup.sector}</span>
                <span className="text-sm font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700 capitalize">
                  {stageLabels[startup.stage]}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation(`/startups/${startup.id}/edit`)}
                className="gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Editar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Deletar
              </Button>
            </div>
          </div>
        </div>

        {/* Main Info Card */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle>Informações da Startup</CardTitle>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="space-y-6">
              {startup.description && (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Descrição
                  </h4>
                  <p className="text-foreground leading-relaxed">{startup.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Data de Fundação
                  </h4>
                  <p className="text-foreground">
                    {startup.foundedAt
                      ? new Date(startup.foundedAt).toLocaleDateString("pt-BR")
                      : "Não informado"}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Criada em
                  </h4>
                  <p className="text-foreground">
                    {new Date(startup.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>

                {startup.website && (
                  <div className="md:col-span-2">
                    <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                      Website
                    </h4>
                    <a
                      href={startup.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-2 group"
                    >
                      <Globe className="w-4 h-4" />
                      {startup.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Members Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Membros e Fundadores
            </h3>
            <Button
              onClick={() => setLocation(`/startups/${startup.id}/members/new`)}
              size="sm"
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar Membro
            </Button>
          </div>

          {membersLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin w-6 h-6 text-muted-foreground" />
            </div>
          ) : members.length === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="py-8 text-center">
                <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground mb-4">Nenhum membro cadastrado ainda</p>
                <Button
                  onClick={() => setLocation(`/startups/${startup.id}/members/new`)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Primeiro Membro
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {members.map((member) => (
                <Card key={member.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{member.name}</h4>
                        <p className="text-sm text-muted-foreground">{member.role}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {member.isFounder === 1 && (
                          <span className="text-xs font-medium px-2 py-1 rounded-full bg-purple-100 text-purple-700">
                            Fundador
                          </span>
                        )}
                        <button
                          onClick={() => setLocation(`/startups/${startup.id}/members/${member.id}/edit`)}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                          title="Editar membro"
                        >
                          <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                        </button>
                      </div>
                    </div>
                    {member.email && (
                      <p className="text-sm text-blue-600 hover:text-blue-700">
                        <a href={`mailto:${member.email}`}>{member.email}</a>
                      </p>
                    )}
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
