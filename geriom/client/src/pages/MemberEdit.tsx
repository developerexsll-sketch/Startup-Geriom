import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, ArrowLeft, Rocket, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface MemberEditProps {
  params: {
    startupId: string;
    memberId: string;
  };
}

export default function MemberEdit({ params }: MemberEditProps) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const startupId = parseInt(params.startupId);
  const memberId = parseInt(params.memberId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: startup, isLoading: startupLoading } = trpc.startups.getById.useQuery(
    { id: startupId },
    { enabled: isAuthenticated }
  );

  const { data: members = [] } = trpc.members.listByStartup.useQuery(
    { startupId },
    { enabled: isAuthenticated && !!startup }
  );

  const member = members.find(m => m.id === memberId);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    email: "",
    isFounder: false,
  });

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        role: member.role,
        email: member.email || "",
        isFounder: member.isFounder === 1,
      });
    }
  }, [member]);

  const updateMutation = trpc.members.update.useMutation();
  const deleteMutation = trpc.members.delete.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateMutation.mutateAsync({
        id: memberId,
        name: formData.name,
        role: formData.role,
        email: formData.email || undefined,
        isFounder: formData.isFounder,
      });

      toast.success("Membro atualizado com sucesso!");
      setLocation(`/startups/${startupId}`);
    } catch (error) {
      toast.error("Erro ao atualizar membro. Tente novamente.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja deletar este membro? Esta ação não pode ser desfeita.")) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync({ id: memberId });
      toast.success("Membro deletado com sucesso!");
      setLocation(`/startups/${startupId}`);
    } catch (error) {
      toast.error("Erro ao deletar membro");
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

  if (!isAuthenticated || !startup || !member) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Membro não encontrado</CardTitle>
            <CardDescription>O membro que você procura não existe ou você não tem permissão</CardDescription>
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
            <CardTitle className="text-2xl">Editar Membro</CardTitle>
            <CardDescription>Atualize as informações do membro de {startup.name}</CardDescription>
          </CardHeader>

          <CardContent className="pt-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Nome Completo *
                </Label>
                <Input
                  id="name"
                  placeholder="Ex: João Silva"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="border-slate-200"
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-sm font-medium">
                  Função *
                </Label>
                <Input
                  id="role"
                  placeholder="Ex: CEO, CTO, Designer"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                  className="border-slate-200"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="joao@exemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="border-slate-200"
                />
              </div>

              {/* Is Founder */}
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <Checkbox
                  id="isFounder"
                  checked={formData.isFounder}
                  onCheckedChange={(checked) => setFormData({ ...formData, isFounder: checked as boolean })}
                />
                <Label htmlFor="isFounder" className="text-sm font-medium cursor-pointer flex-1 mb-0">
                  Marcar como Fundador
                </Label>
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
                  disabled={isSubmitting || !formData.name || !formData.role}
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

              {/* Delete Button */}
              <div className="pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="w-full gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Deletar Membro
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
