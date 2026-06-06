import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, Rocket } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const STAGES = [
  { value: "ideation", label: "Ideação" },
  { value: "pre-seed", label: "Pré-Seed" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Série A" },
  { value: "series-b", label: "Série B" },
  { value: "growth", label: "Crescimento" },
  { value: "mature", label: "Madura" },
];

interface StartupEditProps {
  params: {
    id: string;
  };
}

export default function StartupEdit({ params }: StartupEditProps) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const startupId = parseInt(params.id);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: startup, isLoading: startupLoading } = trpc.startups.getById.useQuery(
    { id: startupId },
    { enabled: isAuthenticated }
  );

  const [formData, setFormData] = useState({
    name: "",
    sector: "",
    stage: "seed" as const,
    description: "",
    website: "",
    foundedAt: "",
  });

  useEffect(() => {
    if (startup) {
      setFormData({
        name: startup.name,
        sector: startup.sector,
        stage: startup.stage as any,
        description: startup.description || "",
        website: startup.website || "",
        foundedAt: startup.foundedAt ? new Date(startup.foundedAt).toISOString().split("T")[0] : "",
      });
    }
  }, [startup]);

  const updateMutation = trpc.startups.update.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateMutation.mutateAsync({
        id: startupId,
        ...formData,
        foundedAt: formData.foundedAt ? new Date(formData.foundedAt) : undefined,
        website: formData.website || undefined,
      });

      toast.success("Startup atualizada com sucesso!");
      setLocation(`/startups/${startupId}`);
    } catch (error) {
      toast.error("Erro ao atualizar startup. Tente novamente.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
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
      <main className="max-w-2xl mx-auto px-6 py-12">
        <button
          onClick={() => setLocation(`/startups/${startupId}`)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar aos Detalhes
        </button>

        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-2xl">Editar Startup</CardTitle>
            <CardDescription>Atualize as informações da sua startup</CardDescription>
          </CardHeader>

          <CardContent className="pt-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Nome da Startup *
                </Label>
                <Input
                  id="name"
                  placeholder="Ex: TechStartup Inc"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="border-slate-200"
                />
              </div>

              {/* Sector and Stage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="sector" className="text-sm font-medium">
                    Setor *
                  </Label>
                  <Input
                    id="sector"
                    placeholder="Ex: Tecnologia, Saúde, Educação"
                    value={formData.sector}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    required
                    className="border-slate-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stage" className="text-sm font-medium">
                    Estágio *
                  </Label>
                  <Select value={formData.stage} onValueChange={(value) => setFormData({ ...formData, stage: value as any })}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((stage) => (
                        <SelectItem key={stage.value} value={stage.value}>
                          {stage.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Descrição
                </Label>
                <Textarea
                  id="description"
                  placeholder="Descreva sua startup, sua missão e objetivos..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="border-slate-200 resize-none"
                />
              </div>

              {/* Website and Founded At */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="website" className="text-sm font-medium">
                    Website
                  </Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://exemplo.com"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="border-slate-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="foundedAt" className="text-sm font-medium">
                    Data de Fundação
                  </Label>
                  <Input
                    id="foundedAt"
                    type="date"
                    value={formData.foundedAt}
                    onChange={(e) => setFormData({ ...formData, foundedAt: e.target.value })}
                    className="border-slate-200"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation(`/startups/${startupId}`)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !formData.name || !formData.sector}
                  className="flex-1 gap-2 bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar Alterações"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
