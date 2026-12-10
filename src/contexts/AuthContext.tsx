import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { buscarPerfilCliente, salvarPerfilCliente } from '../services/clientesService';
import { verificarAdministrador } from '../services/adminService';
import { sairSessao } from '../services/authService';
import type { Administrador, Cliente } from '../types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  cliente: Cliente | null;
  admin: Administrador | null;
  isAdmin: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  loading: boolean;
  refreshPerfil: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [admin, setAdmin] = useState<Administrador | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.hash.includes('type=recovery'),
  );
  const [loading, setLoading] = useState<boolean>(true);

  const carregarOuCompletarPerfil = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setCliente(null);
      setAdmin(null);
      return;
    }

    try {
      const [perfilExistente, adminRegistro] = await Promise.all([
        buscarPerfilCliente(currentUser.id),
        verificarAdministrador(currentUser.id),
      ]);
      setAdmin(adminRegistro);

      if (perfilExistente) {
        setCliente(perfilExistente);
        return;
      }

      // Caso o usuário tenha confirmado e-mail e ainda não exista linha em clientes,
      // tenta completar a partir dos metadados do Auth (se presentes)
      const meta = currentUser.user_metadata ?? {};
      if (meta.nome && meta.telefone && meta.cep && meta.endereco && meta.numero && meta.bairro && meta.cidade && meta.estado) {
        const criado = await salvarPerfilCliente(currentUser.id, {
          nome: String(meta.nome),
          telefone: String(meta.telefone),
          cep: String(meta.cep),
          endereco: String(meta.endereco),
          numero: String(meta.numero),
          complemento: meta.complemento ? String(meta.complemento) : null,
          bairro: String(meta.bairro),
          cidade: String(meta.cidade),
          estado: String(meta.estado),
        });
        setCliente(criado);
      } else {
        setCliente(null);
      }
    } catch {
      setCliente(null);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let ativo = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!ativo) return;
        setSession(data.session);
        await carregarOuCompletarPerfil(data.session?.user ?? null);
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!ativo) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      setSession(nextSession);
      carregarOuCompletarPerfil(nextSession?.user ?? null);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, [carregarOuCompletarPerfil]);

  const refreshPerfil = useCallback(async () => {
    await carregarOuCompletarPerfil(session?.user ?? null);
  }, [carregarOuCompletarPerfil, session?.user]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const logout = useCallback(async () => {
    await sairSessao();
    setSession(null);
    setCliente(null);
    setAdmin(null);
    setIsPasswordRecovery(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        cliente,
        admin,
        isAdmin: Boolean(admin && admin.situacao === 'ativo'),
        isPasswordRecovery,
        clearPasswordRecovery,
        loading,
        refreshPerfil,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
