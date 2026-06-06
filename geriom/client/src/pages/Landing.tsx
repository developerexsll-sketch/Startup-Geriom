import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, Rocket, Users, TrendingUp, BarChart3 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Landing() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Loader2 className="animate-spin w-8 h-8 text-blue-600" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-foreground">Geriom</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Bem-vindo, {user?.name || "Usuário"}</span>
              <Button
                onClick={() => setLocation("/profile")}
                variant="outline"
                size="sm"
              >
                Perfil
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-foreground mb-4">
              Bem-vindo ao <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Geriom</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Gerencie suas startups com elegância e sofisticação. Cadastre, acompanhe e organize todas as informações em um único lugar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div className="group bg-white rounded-2xl p-8 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <Rocket className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Cadastro de Startups</h3>
              <p className="text-muted-foreground mb-4">
                Registre suas startups com todos os detalhes: setor, estágio, descrição e site.
              </p>
              <Button
                onClick={() => setLocation("/dashboard")}
                variant="ghost"
                className="gap-2 text-blue-600 hover:text-blue-700 p-0"
              >
                Começar <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="group bg-white rounded-2xl p-8 border border-slate-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center mb-4 group-hover:bg-indigo-200 transition-colors">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Gerenciar Membros</h3>
              <p className="text-muted-foreground mb-4">
                Adicione fundadores e membros da equipe a cada startup.
              </p>
              <Button
                onClick={() => setLocation("/dashboard")}
                variant="ghost"
                className="gap-2 text-indigo-600 hover:text-indigo-700 p-0"
              >
                Explorar <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
              <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-1">Acompanhe Métricas</h4>
              <p className="text-sm text-muted-foreground">Visualize estatísticas e métricas das suas startups</p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
              <BarChart3 className="w-8 h-8 text-indigo-600 mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-1">Filtros Avançados</h4>
              <p className="text-sm text-muted-foreground">Filtre por setor e estágio de desenvolvimento</p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
              <Rocket className="w-8 h-8 text-purple-600 mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-1">Detalhes Completos</h4>
              <p className="text-sm text-muted-foreground">Acesse informações detalhadas de cada startup</p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <Button
              onClick={() => setLocation("/dashboard")}
              size="lg"
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              Ir para Dashboard <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // Not authenticated - show login prompt
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Rocket className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Geriom</h1>
          <p className="text-slate-400">Gerenciador elegante de startups</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-2">Bem-vindo</h2>
          <p className="text-slate-400 mb-8">
            Cadastre e gerencie suas startups com sofisticação e elegância.
          </p>

          <Button
            onClick={() => window.location.href = getLoginUrl()}
            size="lg"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 gap-2"
          >
            Entrar com Manus <ArrowRight className="w-5 h-5" />
          </Button>

          <p className="text-xs text-slate-500 text-center mt-6">
            Ao continuar, você concorda com nossos termos de serviço
          </p>
        </div>
      </div>
    </div>
  );
}
