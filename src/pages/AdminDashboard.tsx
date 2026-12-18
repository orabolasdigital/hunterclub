import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../lib/firebase";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  getDocs,
} from "firebase/firestore";
import { GenericCrud, CrudSchema } from "../components/admin/GenericCrud";
import { AdminMercadoPagoConfig } from "../components/admin/AdminMercadoPagoConfig";
import { AdminMediaLibrary } from "../components/admin/AdminMediaLibrary";

import { AdminHomeConfig } from "../components/admin/AdminHomeConfig";
import { AdminSobreConfig } from "../components/admin/AdminSobreConfig";
import { AdminGalleryConfig } from "../components/admin/AdminGalleryConfig";
import { AdminAgendaConfig } from "../components/admin/AdminAgendaConfig";
import { AdminEmailFlowsConfig } from "../components/admin/AdminEmailFlowsConfig";
import { AdminLocationConfig } from "../components/admin/AdminLocationConfig";
import { AdminInterativosConfig } from "../components/admin/AdminInterativosConfig";
import { AdminEventDetailsConfig } from "../components/admin/AdminEventDetailsConfig";
import { AdminDocumentConfig } from "../components/admin/AdminDocumentConfig";
import { DEFAULT_RULES_DATA } from "../data/defaultRules";
import { DEFAULT_POLICIES_DATA } from "../data/defaultPolicies";
import { DEFAULT_PRIVACY_DATA } from "../data/defaultPrivacy";

import AdminLayoutConfig from "../components/admin/AdminLayoutConfig";
import { AdminBarConfig } from "../components/admin/AdminBarConfig";
import { AdminProdutosConfig } from "../components/admin/AdminProdutosConfig";
import { AdminTributacaoConfig } from "../components/admin/AdminTributacaoConfig";

import { AdminToysConfig } from "../components/admin/AdminToysConfig";
import { AdminShippingConfig } from "../components/admin/AdminShippingConfig";
import { AdminVoucherConfig } from "../components/admin/AdminVoucherConfig";
import { AdminContatosConfig } from "../components/admin/AdminContatosConfig";
import { AdminTrackingConfig } from "../components/admin/AdminTrackingConfig";
import { AdminPageBanners } from "../components/admin/AdminPageBanners";
import { AdminMembersConfig } from "../components/admin/AdminMembersConfig";
import { AdminGuiasConfig } from "../components/admin/AdminGuiasConfig";
import { TrialDegustacaoGuard } from "../components/admin/TrialDegustacaoGuard";

const SCHEMAS: Record<string, CrudSchema> = {
  events: {
    collectionName: "events",
    title: "Página Agenda",
    fields: [
      { name: "title", label: "Título da Festa", type: "text", required: true },
      {
        name: "category",
        label: "Categorias",
        type: "select",
        options: [
          { value: "semanal", label: "Semanal" },
          { value: "mensal", label: "Mensal" },
          { value: "especial", label: "Especial" },
          { value: "todos", label: "Todos" },
          { value: "feriado", label: "Feriado" },
        ],
      },
      {
        name: "date",
        label: "Data (YYYY-MM-DD)",
        type: "date",
        required: true,
      },
      { name: "time", label: "Horário", type: "text" },
      { name: "theme", label: "Tema Principal", type: "text" },
      {
        name: "highlight",
        label: "Destaque (ex: Troca-troca de cuecas)",
        type: "text",
      },
      { name: "publico", label: "Público Alvo", type: "text" },
      { name: "desafio", label: "Desafio da Noite", type: "text" },
      { name: "priceAdvance", label: "Valor Antecipado (R$)", type: "number" },
      { name: "priceDoor", label: "Valor Portaria (R$)", type: "number" },
      { name: "promo", label: "Promoção (Opcional)", type: "text" },
      { name: "dressCode", label: "Dress Code", type: "text" },
      {
        name: "imageUrl",
        label: "Banner da Festa (Transformado em WebP)",
        type: "image",
      },
      { name: "description", label: "Descrição Detalhada", type: "textarea" },
      { name: "tributacao", label: "Categoria Tributária (ID)", type: "text" },
    ],
  },
  guides: {
    collectionName: "guides",
    title: "Página Guias (Blog)",
    fields: [
      { name: "title", label: "Título do Guia", type: "text", required: true },
      { name: "excerpt", label: "Resumo Curto", type: "textarea" },
      { name: "imageUrl", label: "Imagem de Capa (WebP)", type: "image" },
      {
        name: "content",
        label: "Conteúdo (Visual)",
        type: "richtext",
        required: true,
      },
    ],
  },
  menuItems: {
    collectionName: "menuItems",
    title: "Página Cardápio",
    fields: [
      { name: "name", label: "Nome do Item", type: "text", required: true },
      {
        name: "category",
        label: "Categoria",
        type: "select",
        options: [
          { value: "drink", label: "Bebida" },
          { value: "food", label: "Comida" },
        ],
        required: true,
      },
      { name: "price", label: "Preço (R$)", type: "number", required: true },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "imageUrl", label: "Imagem (Opcional)", type: "image" },
      { name: "tributacao", label: "Categoria Tributária (ID)", type: "text" },
    ],
  },
  rules: {
    collectionName: "rules",
    title: "Página Regras",
    fields: [
      { name: "title", label: "Título da Regra", type: "text", required: true },
      { name: "order", label: "Ordem de Exibição", type: "number" },
      { name: "description", label: "Descrição", type: "textarea" },
    ],
  },

  crm: {
    collectionName: "leads",
    title: "CRM / Cadastros",
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "email", label: "E-mail", type: "text" },
      { name: "phone", label: "Telefone / WhatsApp", type: "text" },
      { name: "origin", label: "Origem", type: "text" },
      { name: "reservationDate", label: "Data Reserva", type: "text" },
      { name: "reservationTime", label: "Hora Reserva", type: "text" },
      { name: "notes", label: "Observações", type: "textarea" },
    ],
  },
  compras: {
    collectionName: "compras",
    title: "Página Compras e Reservas",
    fields: [
      { name: "key", label: "Chave do Texto", type: "text", required: true },
      { name: "value", label: "Texto", type: "textarea", required: true },
    ],
  },
  termos: {
    collectionName: "termos",
    title: "Página Termos e Privacidade",
    fields: [
      {
        name: "key",
        label: "Identificador do Texto",
        type: "text",
        required: true,
      },
      { name: "value", label: "Conteúdo", type: "textarea", required: true },
    ],
  },
  tributacao: {
    collectionName: "tax_categories",
    title: "Categorias de Tributação",
    fields: [
      {
        name: "name",
        label: "Nome da Categoria (ex: Bebida Fria, Vestuário)",
        type: "text",
        required: true,
      },
      {
        name: "ncm",
        label: "NCM (Nomenclatura Comum do Mercosul)",
        type: "text",
        required: true,
      },
      {
        name: "cfop",
        label: "CFOP (Código Fiscal de Operações e Prestações)",
        type: "text",
        required: true,
      },
      { name: "cst", label: "CST", type: "text" },
      { name: "csosn", label: "CSOSN", type: "text" },
      { name: "icms", label: "ICMS", type: "text" },
      {
        name: "cest",
        label: "CEST (Código Especificador da Substituição Tributária)",
        type: "text",
      },
      { name: "cst_pis", label: "CST PIS", type: "text" },
      { name: "pis", label: "PIS", type: "text" },
      { name: "cst_cofins", label: "CST COFINS", type: "text" },
      { name: "cofins", label: "COFINS", type: "text" },
      { name: "cst_ibs_cbs", label: "CST IBS/CBS", type: "text" },
      { name: "class_trib", label: "Classe Trib.", type: "text" },
      { name: "cbs", label: "CBS", type: "text" },
      { name: "ibs_estadual", label: "IBS Estadual", type: "text" },
      { name: "ibs_municipal", label: "IBS Municipal", type: "text" },
    ],
  },
};

import { PDVProdutosConsolidado } from "./pdv/tabs/PDVProdutosConsolidado";
import { PDVRelatorios } from "./pdv/tabs/PDVRelatorios";
import { AdminAcessosConfig } from "../components/admin/AdminAcessosConfig";
import { AdminPageVisibility } from "../components/admin/AdminPageVisibility";
import { AdminCommercialModulesConfig } from "../components/admin/AdminCommercialModulesConfig";

const ITEM_MODULES: Record<string, { module: 'presenca' | 'operacoes' | 'retencao' | 'expansao' | 'personalizacao'; label: string }> = {
  // Presença (todos os módulos de página, pagamento, vinculações, drive)
  homeConfig: { module: 'presenca', label: 'Presença' },
  sobreConfig: { module: 'presenca', label: 'Presença' },
  galleryConfig: { module: 'presenca', label: 'Presença' },
  guidesConfig: { module: 'presenca', label: 'Presença' },
  rules: { module: 'presenca', label: 'Presença' },
  membersConfig: { module: 'presenca', label: 'Presença' },
  compras: { module: 'presenca', label: 'Presença' },
  termos: { module: 'presenca', label: 'Presença' },
  exibicao: { module: 'presenca', label: 'Presença' },
  eventDetailsConfig: { module: 'presenca', label: 'Presença' },
  mercadopago: { module: 'presenca', label: 'Presença' },
  trackingConfig: { module: 'presenca', label: 'Presença' },
  media: { module: 'presenca', label: 'Presença' },

  // Operações (balcão pdv, eventos, bar, tributação, acessos)
  pdv: { module: 'operacoes', label: 'Operações' },
  events: { module: 'operacoes', label: 'Operações' },
  bar: { module: 'operacoes', label: 'Operações' },
  tributacaoConfig: { module: 'operacoes', label: 'Operações' },
  acessos: { module: 'operacoes', label: 'Operações' },

  // Retenção (relatórios, cadastros, mensagens, automações, banners)
  relatorios: { module: 'retencao', label: 'Retenção' },
  crm: { module: 'retencao', label: 'Retenção' },
  voucherConfig: { module: 'retencao', label: 'Retenção' },
  emailConfig: { module: 'retencao', label: 'Retenção' },
  pageBanners: { module: 'retencao', label: 'Retenção' },

  // Expansão (interativos e djs, barbearia, massagem, locações, loja, frete)
  interativosConfig: { module: 'expansao', label: 'Expansão' },
  barbearia: { module: 'expansao', label: 'Expansão' },
  massagem: { module: 'expansao', label: 'Expansão' },
  locationConfig: { module: 'expansao', label: 'Expansão' },
  produtos: { module: 'expansao', label: 'Expansão' },
  storeConfig: { module: 'expansao', label: 'Expansão' },
  shippingConfig: { module: 'expansao', label: 'Expansão' },

  // Personalização (todos os módulos de personalização)
  layout_colors: { module: 'personalizacao', label: 'Personalização' },
  layout_fonts: { module: 'personalizacao', label: 'Personalização' },
  layout_buttons: { module: 'personalizacao', label: 'Personalização' },
  layout_icons: { module: 'personalizacao', label: 'Personalização' },
  layout_boxes: { module: 'personalizacao', label: 'Personalização' },
  layout_bg: { module: 'personalizacao', label: 'Personalização' },
  layout_anim: { module: 'personalizacao', label: 'Personalização' },
  layout_panels: { module: 'personalizacao', label: 'Personalização' },
  layout_preset: { module: 'personalizacao', label: 'Personalização' },
  layout_report: { module: 'personalizacao', label: 'Personalização' },
};


const normalizeAdminKey = (val?: string | null) =>
  String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const resolvePdvFlowForUser = (username?: string | null, userObj?: any): "recepcao" | "barman" | "default" => {
  if (userObj?.pdvFlow === "recepcao" || userObj?.pdvFlow === "barman") {
    return userObj.pdvFlow;
  }
  const key = normalizeAdminKey(userObj?.name || userObj?.email || username);
  if (key === "recepcao") return "recepcao";
  if (key === "barman") return "barman";
  return "default";
};

export const DEFAULT_PUBLIC_USERS = [
  { id: "suporte", name: "SUPORTE", email: "suporte", role: "suporte", roleLabel: "Suporte", defaultRoute: "/painel", pdvFlow: "default" },
  { id: "adino", name: "Ádino", email: "Ádino", role: "admin", roleLabel: "Administrador", defaultRoute: "/painel", pdvFlow: "default" },
  { id: "wagner", name: "Wagner", email: "Wagner", role: "admin", roleLabel: "Administrador", defaultRoute: "/painel", pdvFlow: "default" }
];

const getInitialPublicUsers = (): any[] => {
  // Garante sempre os usuários oficiais do Hunter Club (Suporte, Ádino e Wagner) sem resquícios em cache local
  try {
    localStorage.setItem("upgrade_admin_public_users", JSON.stringify(DEFAULT_PUBLIC_USERS));
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PUBLIC_USERS;
};

export function AdminDashboard() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState(() => {
    const lastUser = sessionStorage.getItem("adminUsername");
    if (lastUser && DEFAULT_PUBLIC_USERS.some((u) => normalizeAdminKey(u.email) === normalizeAdminKey(lastUser) || normalizeAdminKey(u.name) === normalizeAdminKey(lastUser))) {
      return lastUser;
    }
    return DEFAULT_PUBLIC_USERS[0].email;
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [adminCategory, setAdminCategory] = useState<string>("todos");
  const [modules, setModules] = useState<any>({
    presenca: true,
    operacoes: true,
    retencao: true,
    expansao: true,
    personalizacao: true,
  });
  const [commercialModules, setCommercialModules] = useState<any>(null);

  const [currentAdminUser, setCurrentAdminUser] = useState<any>(null);

  const [publicUsers, setPublicUsers] = useState<any[]>(getInitialPublicUsers);

  useEffect(() => {
    document.title = "Painel de Controle | Hunter Club";
    const authStatus = sessionStorage.getItem("adminAuth");
    const adminUser = sessionStorage.getItem("adminUsername");
    if (authStatus === "true") {
      setIsAuthenticated(true);
      window.dispatchEvent(new Event("adminAuthChange"));
      // Buscar o usuário real no BD para pegar o nome e níveis de acesso
      const fetchUser = async () => {
         try {
            const { adminList } = await import("../utils/adminApi");
            const users = await adminList('admin_users');
            let found = null;
            for (const data of users) {
               const isEmailMatch = data.email && data.email.toLowerCase() === adminUser?.toLowerCase();
               const isNameMatch = data.name && data.name.toLowerCase() === adminUser?.toLowerCase();
               if (isEmailMatch || isNameMatch) {
                  found = data;
               }
            }
            if (found) setCurrentAdminUser(found);
         } catch (e) {
            console.error(e);
         }
      };
      fetchUser();
    } else {
      // Fetch public users for the login dropdown (non-blocking com timeout e cache)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      fetch('/api/admin/list-public-users', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      })
        .then(res => res.json())
        .then(data => {
            clearTimeout(timeoutId);
            if (data?.success && Array.isArray(data.users) && data.users.length > 0) {
               setPublicUsers(data.users);
               try {
                 localStorage.setItem('upgrade_admin_public_users', JSON.stringify(data.users));
               } catch (err) {}
               setUsername(prev => {
                  if (prev && data.users.some((u: any) => u.email === prev || u.name === prev)) {
                     return prev;
                  }
                  return data.users[0]?.email || data.users[0]?.name || prev;
               });
            }
        })
        .catch(e => {
            console.warn("Fetch public users falhou ou timeout, mantendo lista padrão ativa:", e);
        });
    }
    fetch('/api/public/checkout-config')
      .then(res => res.json())
      .then(data => {
        if (data && data.modules) {
          setModules((prev: any) => ({
            ...prev,
            ...data.modules,
            operacoes: true, // Operações e PDV são pilares ativos do clube
          }));
        }
        if (data && data.commercialModules) {
          setCommercialModules(data.commercialModules);
        }
      })
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const handleCardClick = (tab: string, bypassRedirect?: boolean) => {
    return () => {
      // Balcão PDV abre diretamente na rota do PDV (em modo degustação para logins fora SUPORTE, o popup aparece após 5s)
      if (tab === "pdv" || bypassRedirect) {
        navigate("/pdv");
        return;
      }

      // Libera a abertura imediata de qualquer guia em modo visualização; para logins fora SUPORTE,
      // o TrialDegustacaoGuard impede gravações e exibe o popup de contratação após 5 segundos dentro da guia.
      setActiveTab(tab);
    };
  };

  const completeAdminLogin = (cleanUser: string, cleanPass: string, userObj?: any) => {
    const pdvFlow = resolvePdvFlowForUser(cleanUser, userObj);
    setIsAuthenticated(true);
    if (userObj) setCurrentAdminUser(userObj);
    sessionStorage.setItem("adminAuth", "true");
    sessionStorage.setItem("adminUsername", userObj?.email || cleanUser);
    sessionStorage.setItem("adminDisplayName", userObj?.name || cleanUser);
    sessionStorage.setItem("adminPassword", cleanPass);
    sessionStorage.setItem("adminPdvFlow", pdvFlow);
    window.dispatchEvent(new Event("adminAuthChange"));

    // Recepção e Barman entram diretamente no Balcão PDV com seus fluxos dedicados
    if (pdvFlow === "recepcao" || pdvFlow === "barman") {
      navigate("/pdv", { replace: true });
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    const lowerUser = normalizeAdminKey(cleanUser);

    if (
      lowerUser.includes("anderson") ||
      lowerUser.includes("marcelo") ||
      lowerUser.includes("freela") ||
      lowerUser.includes("frila") ||
      lowerUser === "recepcao" ||
      lowerUser === "barman"
    ) {
      alert("Credenciais inválidas");
      return;
    }

    // 1. Autenticação oficial no servidor (/api/admin/login)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanUser, password: cleanPass })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        completeAdminLogin(cleanUser, cleanPass, data?.user);
        return;
      }
      if (res.status === 403) {
        alert("Credenciais inválidas");
        return;
      }
    } catch (apiErr) {
      console.warn("Aviso na chamada /api/admin/login, executando fallback Firestore:", apiErr);
    }

    // 2. Fallback resiliente via Firestore com comparação de hash SHA-256
    try {
      const snap = await getDocs(collection(db, "admin_users"));
      const msgBuffer = new TextEncoder().encode(cleanPass);
      const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
      const inputHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");

      let foundUser: any = null;
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const emailMatches = data.email && normalizeAdminKey(data.email) === lowerUser;
        const nameMatches = data.name && normalizeAdminKey(data.name) === lowerUser;
        if (emailMatches || nameMatches) {
          if (data.password === inputHash || data.password === cleanPass) {
            foundUser = { id: docSnap.id, ...data };
          }
        }
      });

      if (foundUser) {
        completeAdminLogin(cleanUser, cleanPass, foundUser);
        return;
      }
    } catch (fsErr) {
      console.error("Erro na validação via Firestore:", fsErr);
    }

    // 3. Fallback local por hash SHA-256 para usuários oficiais de degustação (Ádino e Wagner)
    try {
      const msgBuffer = new TextEncoder().encode(cleanPass);
      const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
      const inputHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
      if (lowerUser === "adino" && inputHash === "30203d67fea539c062a3c18641233dea0bcc11f79666e0739d01360d4bdd2ea2") {
        completeAdminLogin("Ádino", cleanPass, DEFAULT_PUBLIC_USERS.find((u) => u.id === "adino") || DEFAULT_PUBLIC_USERS[1]);
        return;
      }
      if (lowerUser === "wagner" && inputHash === "e96e35a376f8bb39cd7cb24e11f9efbfbe372aba9477a9e90bd094915c71fa9c") {
        completeAdminLogin("Wagner", cleanPass, DEFAULT_PUBLIC_USERS.find((u) => u.id === "wagner") || DEFAULT_PUBLIC_USERS[2]);
        return;
      }
    } catch {
      // ignore
    }

    alert("Credenciais inválidas");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("adminAuth");
    sessionStorage.removeItem("adminUsername");
    sessionStorage.removeItem("adminDisplayName");
    sessionStorage.removeItem("adminPassword");
    sessionStorage.removeItem("adminPdvFlow");
    window.dispatchEvent(new Event("adminAuthChange"));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center font-oswald text-xl uppercase animate-pulse">
        <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent font-bold">
          Carregando painel...
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center text-white p-4 pt-24 font-barlow overflow-hidden painel-controle">
        {/* Fundo Escuro Hunter Club */}
        <div className="absolute inset-0 bg-black bg-gradient-to-br from-[#4934A6]/15 via-black to-[#A855F7]/15 pointer-events-none z-0"></div>
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#F50080]/12 rounded-full blur-[100px] pointer-events-none z-0"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#A855F7]/15 rounded-full blur-[100px] pointer-events-none z-0"></div>

        <div className="max-w-md w-full bg-[#0A0A0A]/90 backdrop-blur-xl border border-white/10 rounded-lg p-8 flex flex-col items-center text-center shadow-2xl relative z-10">
          <i className="ph ph-shield-check text-6xl mb-6 relative z-10 animate-pulse"></i>
          <h1 className="font-oswald font-bold text-3xl bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase mb-2 tracking-widest relative z-10">
            Painel Interno
          </h1>
          <form
            onSubmit={handleLoginSubmit}
            className="w-full flex flex-col gap-6 relative z-10"
          >
            <div>
              <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2 text-left">
                Usuário
              </label>
              {publicUsers.length > 0 ? (
                <select
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black border border-white/20 rounded-lg p-4 text-white focus:border-[#F50080] outline-none transition-colors"
                  required
                >
                  {publicUsers.map((u, idx) => (
                    <option key={u.id || idx} value={u.email || u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black border border-white/20 rounded-lg p-4 text-white focus:border-[#F50080] outline-none transition-colors"
                  placeholder="Digite seu usuário..."
                  required
                />
              )}
            </div>
            <div>
              <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2 text-left">
                Senha
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black border border-white/20 rounded-lg p-4 pr-12 text-white focus:border-[#F50080] outline-none transition-colors"
                  placeholder="Digite sua senha"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white no-neon"
                >
                  <i className={`ph ${showPassword ? 'ph-eye-slash' : 'ph-eye'} text-xl`}></i>
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-[#F50080] text-white font-oswald font-bold uppercase tracking-widest py-4 mt-2 rounded-lg hover:bg-[#b00808] transition-colors cursor-pointer"
            >
              Entrar
            </button>
          </form>
          <div className="text-xs text-gray-500/50 text-center mt-6 uppercase tracking-widest">
            {/* @ts-ignore */}
            VERSÃO {import.meta.env.VITE_APP_VERSION || '2.1'} (Atualização: {import.meta.env.VITE_APP_BUILD_DATE || '27/06/2026 12:30'})
          </div>
        </div>
      </div>
    );
  }

  const isSuporte = currentAdminUser?.name?.toUpperCase() === "SUPORTE" || 
                    currentAdminUser?.role === "suporte" || 
                    username?.toLowerCase() === "orabolasdigital" || 
                    username?.toLowerCase() === "suporte" || 
                    sessionStorage.getItem("adminUsername")?.toLowerCase() === "orabolasdigital" || 
                    sessionStorage.getItem("adminUsername")?.toLowerCase() === "suporte";

  const checkAccess = (_tab: string | null) => {
    // Em modo degustação (qualquer login fora SUPORTE), permite abrir a guia para visualização
    // sem bloqueio inicial; o popup de contratação surge após 5 segundos dentro da guia.
    return true;
  };

  const currentAccess = checkAccess(activeTab);

  return (
    <div className="min-h-screen bg-[var(--theme-bg-primary,#000000)] text-[var(--theme-text-primary,#ffffff)] pt-24 pb-24 painel-controle">
      <TrialDegustacaoGuard
        username={currentAdminUser?.email || username}
        displayName={currentAdminUser?.name}
        activeTab={activeTab}
        onLogout={handleLogout}
      />
      <div className={`w-full mx-auto ${activeTab === 'bar' || activeTab === 'relatorios' || activeTab === 'pdv' || activeTab === 'crm' ? 'max-w-[99vw] px-2 md:px-4' : 'max-w-[1400px] px-4 md:px-8'}`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 py-6 border-b border-white/10 gap-6">
          <div className="flex flex-col w-full md:w-auto">
            <div className="flex gap-2 mb-4 items-center flex-wrap">
              <span className="font-barlow text-xs text-gray-500 uppercase tracking-widest mr-2">Módulos Contratados:</span>
              {([
                { key: 'presenca', label: 'Presença' },
                { key: 'operacoes', label: 'Operações' },
                { key: 'retencao', label: 'Retenção' },
                { key: 'expansao', label: 'Expansão' },
                { key: 'personalizacao', label: 'Personalização' },
              ] as const).map((mod) => {
                const isUnlocked = isSuporte;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    data-trial-allow="true"
                    onClick={() => {
                      setActiveTab(null);
                      setAdminCategory(mod.key);
                    }}
                    className={`inline-flex items-center gap-1.5 text-[10px] uppercase font-oswald tracking-widest px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                      isUnlocked
                        ? 'border-[#F50080]/60 bg-[#F50080]/15 text-white shadow-[0_0_10px_rgba(245,0,128,0.22)] hover:bg-[#F50080]/25'
                        : 'border-[#A855F7]/40 bg-[#141414] text-gray-300 hover:border-[#F50080]/60 hover:text-white'
                    }`}
                  >
                    {!isUnlocked && <i className="ph-fill ph-lock-simple text-[11px] text-[#C084FC]" title="Módulo em demonstração / requer contratação" />}
                    <span>{mod.label}</span>
                  </button>
                );
              })}
            </div>
            
            <h1 className="font-oswald md:font-alfa font-bold text-2xl md:text-3xl uppercase mb-3 flex items-center gap-3">
              <i className="ph-fill ph-gear"></i>
              <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                PAINEL DE CONTROLES
              </span>
            </h1>
            
            <p className="font-oswald text-gray-300 tracking-widest text-sm uppercase flex items-center gap-3 flex-wrap">
              Bem-vindo, {currentAdminUser?.name || username}
              <span className="flex gap-2">
                 {isSuporte ? (
                    <span className="text-[#C084FC] text-[10px] border border-[#F50080]/50 bg-[#F50080]/15 px-2.5 py-1 rounded-md font-bold">Suporte</span>
                 ) : currentAdminUser?.role === 'admin' ? (
                    <span className="text-[#C084FC] text-[10px] border border-[#F50080]/50 bg-[#F50080]/15 px-2.5 py-1 rounded-md font-bold">Administrador</span>
                 ) : (
                    currentAdminUser?.accessLevels?.map((lvl: string) => (
                       <span key={lvl} className="text-white text-[10px] border border-white/20 bg-white/5 px-2.5 py-1 rounded-md">
                         {lvl === 'operacoes' ? 'Operações' : lvl === 'servicos' ? 'Fluxos' : lvl === 'configuracoes' ? 'Configurações' : lvl === 'paginas' ? 'Páginas' : lvl}
                       </span>
                    ))
                 )}
              </span>
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="md:mt-0 border border-white/20 rounded-lg px-6 py-2 font-oswald uppercase tracking-widest hover:bg-red-600/20 hover:text-red-500 hover:border-red-600/50 transition-colors flex items-center gap-2 shrink-0"
          >
            <i className="ph ph-sign-out"></i> SAIR
          </button>
        </div>

        {activeTab === "comercial" ? (
          <AdminCommercialModulesConfig onBack={() => setActiveTab(null)} />
        ) : !currentAccess ? (
          <div className="flex flex-col items-center justify-center p-12 text-center border border-white/5 bg-[#0A0A0A] rounded-lg mt-8">
            <i className="ph-fill ph-lock-key text-6xl mb-6"></i>
            <h2 className="font-oswald text-3xl text-white uppercase tracking-widest mb-4">Módulo não contratado</h2>
            <p className="text-gray-400 font-barlow max-w-md mx-auto mb-8">Esta funcionalidade faz parte de um módulo adicional que não está ativo no seu plano atual.</p>
            <div className="flex gap-4">
              <button onClick={() => setActiveTab(null)} className="btn-admin-secondary">
                RETORNAR
              </button>
              <button onClick={() => alert('Entre em contato com o suporte para assinar este módulo.')} className="bg-[#F50080] text-white font-oswald uppercase tracking-widest font-bold px-8 py-3 hover:bg-[#b00808] transition-colors">
                Fazer Upgrade do Projeto
              </button>
            </div>
          </div>
        ) : activeTab === "mercadopago" ? (
          <AdminMercadoPagoConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "media" ? (
          <AdminMediaLibrary onBack={() => setActiveTab(null)} />
        ) : activeTab === "emailConfig" ? (
          <AdminEmailFlowsConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "homeConfig" ? (
          <AdminHomeConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "sobreConfig" ? (
          <AdminSobreConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "galleryConfig" ? (
          <AdminGalleryConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "locationConfig" ? (
          <AdminLocationConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "interativosConfig" ? (
          <AdminInterativosConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "membersConfig" ? (
          <AdminMembersConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "eventDetailsConfig" ? (
          <AdminEventDetailsConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "events" ? (
          <AdminAgendaConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "rules" ? (
          <AdminDocumentConfig
            onBack={() => setActiveTab(null)}
            title="Regras"
            documentId="rules"
            defaultData={DEFAULT_RULES_DATA}
          />
        ) : activeTab === "compras" ? (
          <AdminDocumentConfig
            onBack={() => setActiveTab(null)}
            title="Políticas Oficiais"
            documentId="policies"
            defaultData={DEFAULT_POLICIES_DATA}
          />
        ) : activeTab === "termos" ? (
          <AdminDocumentConfig
            onBack={() => setActiveTab(null)}
            title="Termos e Privacidade"
            documentId="privacy"
            defaultData={DEFAULT_PRIVACY_DATA}
          />
        ) : activeTab?.startsWith("layout_") ? (
          <AdminLayoutConfig activeTabId={activeTab.replace("layout_", "")} onBack={() => setActiveTab(null)} />
        ) : activeTab === "bar" ? (
          <AdminBarConfig
            onBack={() => setActiveTab(null)}
          />
        ) : activeTab === "produtos" ? (
          <AdminProdutosConfig
            onBack={() => setActiveTab(null)}
          />
        ) : activeTab === "relatorios" ? (
          <PDVRelatorios
            onBack={() => setActiveTab(null)}
            onNavigateToBar={() => setActiveTab("bar")}
          />
        ) : activeTab === "storeConfig" ? (
          <AdminToysConfig
            onBack={() => setActiveTab(null)}
            isStore={true}
          />
        ) : activeTab === "shippingConfig" ? (
          <AdminShippingConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "voucherConfig" ? (
          <AdminVoucherConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "trackingConfig" ? (
          <AdminTrackingConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "pageBanners" ? (
          <AdminPageBanners onBack={() => setActiveTab(null)} />
        ) : activeTab === "guidesConfig" ? (
          <AdminGuiasConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "crm" ? (
          <AdminContatosConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "acessos" ? (
          <AdminAcessosConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "exibicao" ? (
          <AdminPageVisibility onBack={() => setActiveTab(null)} />
        ) : activeTab === "tributacaoConfig" ? (
          <AdminTributacaoConfig onBack={() => setActiveTab(null)} />
        ) : activeTab === "barbearia" || activeTab === "massagem" ? (
          <div className="flex flex-col items-center justify-center p-12 text-center border border-[#A855F7]/30 bg-[#0A0A0A] rounded-xl mt-8">
            <i className={`ph-fill ${activeTab === 'barbearia' ? 'ph-scissors' : 'ph-hand-heart'} text-6xl text-[#C084FC] mb-4`}></i>
            <h2 className="font-alfa text-2xl md:text-3xl text-white uppercase tracking-wider mb-3">
              Módulo de Expansão: {activeTab === "barbearia" ? "Barbearia" : "Massagem"}
            </h2>
            <p className="text-gray-400 font-barlow max-w-lg mx-auto mb-6">
              Este serviço faz parte do pacote de <strong>Expansão</strong> e está desativado na operação atual do Hunter Club. Quando desejar ativar agendamentos, profissionais e integração com o PDV para este serviço, solicite a liberação ao suporte.
            </p>
            <button onClick={() => setActiveTab(null)} className="px-6 py-2.5 rounded-lg bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs uppercase tracking-widest font-bold cursor-pointer">
              Voltar ao Painel
            </button>
          </div>
        ) : activeTab ? (
          <GenericCrud
            schema={SCHEMAS[activeTab]}
            onBack={() => setActiveTab(null)}
          />
        ) : (
          <div className="space-y-12">
            {/* CHIPS DE NAVEGAÇÃO RÁPIDA (ALINHADOS AOS MÓDULOS CONTRATADOS) */}
            <div className="shrink-0 custom-scrollbar overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
              <div className="flex gap-2 min-w-max">
                {[
                  { id: "todos", label: "TODOS OS MÓDULOS" },
                  { id: "presenca", label: "PRESENÇA" },
                  { id: "operacoes", label: "OPERAÇÕES" },
                  { id: "retencao", label: "RETENÇÃO" },
                  { id: "expansao", label: "EXPANSÃO" },
                  { id: "personalizacao", label: "PERSONALIZAÇÃO" }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    data-trial-allow="true"
                    onClick={() => setAdminCategory(cat.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-wider transition-all select-none active:scale-95 cursor-pointer border inline-flex items-center gap-1.5 ${
                      adminCategory === cat.id
                        ? "bg-[#F50080] text-white border-[#F50080] font-bold shadow-[0_0_12px_rgba(245, 0, 128,0.4)]"
                        : "bg-white/5 text-gray-400 hover:text-white border-white/10 hover:border-white/25"
                    }`}
                  >
                    {!isSuporte && cat.id !== "todos" && (
                      <i className="ph-fill ph-lock-simple text-[11px] text-[#C084FC]" />
                    )}
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* VISUALIZAÇÃO PADRÃO ("TODOS OS MÓDULOS"): mantém a organização visual original (Operações, Serviços, Fluxos, Páginas) */}
            {adminCategory === "todos" && (
              <>
                {/* OPERAÇÕES (3 boxes grandes originais) */}
                <div>
                  <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2">
                    <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                      Operações
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AdminCard onClick={handleCardClick("pdv", true)} title="BALCÃO PDV" icon="monitor" color="#3b4cff" description="Controle de entrada, comandas, armários, bar e fechamentos." variant="large" inactive={false} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("relatorios")} title="RELATÓRIOS" icon="chart-line-up" color="#3b4cff" description="Visualizações detalhadas cruzando transações e dados consolidados." variant="large" inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("crm")} title="CADASTROS" icon="users" color="#3b4cff" description="Visualizar e gerenciar cadastros, tags e histórico de clientes." variant="large" inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                  </div>
                </div>

                {/* SERVIÇOS */}
                <div className="mt-12">
                  <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2">
                    <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                      Serviços
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AdminCard onClick={handleCardClick("events")} title="EVENTOS" icon="calendar-blank" color="#3b4cff" description="Gerencie a programação fixa HOTBAR e festas parceiras com lotes." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("interativosConfig")} title="INTERATIVOS & DJS" icon="users-three" color="#3b4cff" description="Casting de interativos, DJs e vinculação aos eventos." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("barbearia")} title="BARBEARIA" icon="scissors" color="#3b4cff" description="Módulo expansível de agendamento e serviços de barbearia." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("massagem")} title="MASSAGEM" icon="hand-heart" color="#3b4cff" description="Módulo expansível de sessões e reservas de massagem." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("locationConfig")} title="LOCAÇÕES" icon="map-pin" color="#3b4cff" description="Configuração de reservas, festas parceiras e locação do espaço." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("bar")} title="BAR" icon="brandy" color="#3b4cff" description="Gerencie cardápio, estoque e vendas do Bar." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("produtos")} title="LOJA" icon="package" color="#3b4cff" description="Gerencie lojistas parceiros e produtos da vitrine." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                  </div>
                </div>

                {/* FLUXOS */}
                <div className="mt-12">
                  <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2">
                    <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                      Fluxos
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AdminCard onClick={handleCardClick("voucherConfig")} title="MENSAGENS" icon="chats-circle" color="#3b4cff" description="WhatsApp, Voucher, Tags e Número Central." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("emailConfig")} title="AUTOMAÇÕES" icon="envelope" color="#3b4cff" description="Edite fluxos de automações e e-mails." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("pageBanners")} title="BANNERS" icon="flag" color="#3b4cff" description="Configure banners no topo/final das páginas." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("shippingConfig")} title="FRETE" icon="truck" color="#3b4cff" description="Configure opções de retirada no local e entrega." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("mercadopago")} title="PAGAMENTO" icon="credit-card" color="#3b4cff" description="Configurar chaves do Mercado Pago e taxas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("tributacaoConfig")} title="TRIBUTAÇÃO" icon="receipt" color="#3b4cff" description="Regras fiscais e exibição para todas categorias." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("trackingConfig")} title="VINCULAÇÕES" icon="trend-up" color="#3b4cff" description="Google Analytics, Meta, TikTok e catálogos XML." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("acessos")} title="ACESSOS" icon="users-three" color="#3b4cff" description="Gerenciar logins, senhas e níveis de permissão." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("media")} title="DRIVE" icon="hard-drives" color="#3b4cff" description="Links de todas as imagens, vídeos e mídias em uso no sistema." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                  </div>
                </div>

                {/* PÁGINAS */}
                <div className="mt-12">
                  <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2">
                    <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                      Páginas
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AdminCard onClick={handleCardClick("homeConfig")} title="INÍCIO" icon="house" color="#3b4cff" description="Textos, avisos (eleições/manutenção/fechado) e tela inicial." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("sobreConfig")} title="SOBRE" icon="info" color="#3b4cff" description="SEO, imagens e textos institucionais da página Sobre." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("galleryConfig")} title="GALERIA" icon="images" color="#3b4cff" description="Gerencie categorias, fotos e mídias do clube." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("guidesConfig")} title="GUIAS" icon="article" color="#3b4cff" description="Publique e edite conteúdos do blog e clipping." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("rules")} title="REGRAS" icon="shield-check" color="#3b4cff" description="Adicione ou remova regras de convivência do clube." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("membersConfig")} title="PROMOÇÕES" icon="tag" color="#3b4cff" description="Configurar promoções vigentes, benefícios e vouchers." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("compras")} title="POLÍTICA" icon="ticket" color="#3b4cff" description="Configurar textos da página de compras e reservas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("termos")} title="PRIVACIDADE" icon="file-text" color="#3b4cff" description="Alterar e corrigir os textos legais e LGPD." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                    <AdminCard onClick={handleCardClick("exibicao")} title="EXIBIÇÃO" icon="eye" color="#3b4cff" description="Ligar ou desligar o acesso público às páginas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                  </div>
                </div>
              </>
            )}

            {/* COMBO PRESENÇA (ao clicar na aba PRESENÇA) */}
            {adminCategory === "presenca" && (
            <div>
              <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2 flex items-center gap-2">
                {!isSuporte && <i className="ph-fill ph-lock-simple text-lg text-[#C084FC]" />}
                <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                  Combo Presença
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AdminCard onClick={handleCardClick("homeConfig")} title="INÍCIO" icon="house" color="#3b4cff" description="Textos, avisos (eleições/manutenção/fechado) e tela inicial." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("sobreConfig")} title="SOBRE" icon="info" color="#3b4cff" description="SEO, imagens e textos institucionais da página Sobre." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("galleryConfig")} title="GALERIA" icon="images" color="#3b4cff" description="Gerencie categorias, fotos e mídias do clube." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("guidesConfig")} title="GUIAS" icon="article" color="#3b4cff" description="Publique e edite conteúdos do blog e clipping." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("rules")} title="REGRAS" icon="shield-check" color="#3b4cff" description="Adicione ou remova regras de convivência do clube." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("membersConfig")} title="PROMOÇÕES" icon="tag" color="#3b4cff" description="Configurar promoções vigentes, benefícios e vouchers." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("compras")} title="POLÍTICA" icon="ticket" color="#3b4cff" description="Configurar textos da página de compras e reservas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("termos")} title="PRIVACIDADE" icon="file-text" color="#3b4cff" description="Alterar e corrigir os textos legais e LGPD." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("exibicao")} title="EXIBIÇÃO" icon="eye" color="#3b4cff" description="Ligar ou desligar o acesso público às páginas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("mercadopago")} title="PAGAMENTO" icon="credit-card" color="#3b4cff" description="Configurar chaves do Mercado Pago e taxas." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("trackingConfig")} title="VINCULAÇÕES" icon="trend-up" color="#3b4cff" description="Google Analytics, Meta, TikTok e catálogos XML." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("media")} title="DRIVE" icon="hard-drives" color="#3b4cff" description="Links de todas as imagens, vídeos e mídias em uso no sistema." inactive={!isSuporte && !modules?.presenca} locked={!isSuporte} />
              </div>
            </div>
            )}

            {/* COMBO OPERAÇÕES (ao clicar na aba OPERAÇÕES) */}
            {adminCategory === "operacoes" && (
            <div>
              <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2 flex items-center gap-2">
                {!isSuporte && <i className="ph-fill ph-lock-simple text-lg text-[#C084FC]" />}
                <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                  Combo Operações
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AdminCard onClick={handleCardClick("pdv", true)} title="BALCÃO PDV" icon="monitor" color="#3b4cff" description="Controle de entrada, comandas, armários, bar e fechamentos." variant="large" inactive={false} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("events")} title="EVENTOS" icon="calendar-blank" color="#3b4cff" description="Gerencie a programação fixa HOTBAR e festas parceiras com lotes." variant="large" inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("bar")} title="BAR" icon="brandy" color="#3b4cff" description="Gerencie cardápio, estoque e vendas do Bar." variant="large" inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("tributacaoConfig")} title="TRIBUTAÇÃO" icon="receipt" color="#3b4cff" description="Regras fiscais e exibição para todas categorias." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("acessos")} title="ACESSOS" icon="users-three" color="#3b4cff" description="Gerenciar logins, senhas e níveis de permissão." inactive={!isSuporte && !modules?.operacoes} locked={!isSuporte} />
              </div>
            </div>
            )}

            {/* COMBO RETENÇÃO (ao clicar na aba RETENÇÃO) */}
            {adminCategory === "retencao" && (
            <div>
              <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2 flex items-center gap-2">
                {!isSuporte && <i className="ph-fill ph-lock-simple text-lg text-[#C084FC]" />}
                <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                  Combo Retenção
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AdminCard onClick={handleCardClick("relatorios")} title="RELATÓRIOS" icon="chart-line-up" color="#3b4cff" description="Visualizações detalhadas cruzando transações e dados consolidados." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("crm")} title="CADASTROS" icon="users" color="#3b4cff" description="Visualizar e gerenciar cadastros, tags e histórico de clientes." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("voucherConfig")} title="MENSAGENS" icon="chats-circle" color="#3b4cff" description="WhatsApp, Voucher, Tags e Número Central." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("emailConfig")} title="AUTOMAÇÕES" icon="envelope" color="#3b4cff" description="Edite fluxos de automações e e-mails." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("pageBanners")} title="BANNERS" icon="flag" color="#3b4cff" description="Configure banners no topo/final das páginas." inactive={!isSuporte && !modules?.retencao} locked={!isSuporte} />
              </div>
            </div>
            )}

            {/* COMBO EXPANSÃO (ao clicar na aba EXPANSÃO) */}
            {adminCategory === "expansao" && (
            <div>
              <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2 flex items-center gap-2">
                {!isSuporte && <i className="ph-fill ph-lock-simple text-lg text-[#C084FC]" />}
                <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                  Combo Expansão
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AdminCard onClick={handleCardClick("interativosConfig")} title="INTERATIVOS & DJS" icon="users-three" color="#3b4cff" description="Casting de interativos, DJs e vinculação aos eventos." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("barbearia")} title="BARBEARIA" icon="scissors" color="#3b4cff" description="Módulo expansível de agendamento e serviços de barbearia." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("massagem")} title="MASSAGEM" icon="hand-heart" color="#3b4cff" description="Módulo expansível de sessões e reservas de massagem." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("locationConfig")} title="LOCAÇÕES" icon="map-pin" color="#3b4cff" description="Configuração de reservas, festas parceiras e locação do espaço." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("produtos")} title="LOJA" icon="package" color="#3b4cff" description="Gerencie lojistas parceiros e produtos da vitrine." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
                <AdminCard onClick={handleCardClick("shippingConfig")} title="FRETE" icon="truck" color="#3b4cff" description="Configure opções de retirada no local e entrega." inactive={!isSuporte && !modules?.expansao} locked={!isSuporte} />
              </div>
            </div>
            )}


            {(adminCategory === "personalizacao" || (isSuporte && adminCategory === "todos")) && (
              <div className="mb-16">
                <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl uppercase mb-6 border-b border-white/10 pb-2 flex items-center gap-2">
                  {!isSuporte && <i className="ph-fill ph-lock-simple text-lg text-[#C084FC]" />}
                  <i className="ph ph-paint-brush"></i>
                  <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                    {adminCategory === "personalizacao" ? "Combo Personalização" : "Personalização"}
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AdminCard
                    onClick={handleCardClick("layout_colors")}
                    title="PALETA DE CORES"
                    icon="palette"
                    color="#3b4cff"
                    description="Configurar paleta de cores primárias e secundárias."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_fonts")}
                    title="FONTES E TÍTULOS"
                    icon="text-aa"
                    color="#3b4cff"
                    description="Configurar estilo das fontes do sistema."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_buttons")}
                    title="ESTILO DE BOTÕES"
                    icon="rectangle"
                    color="#3b4cff"
                    description="Configurar formato e estilo dos botões."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_icons")}
                    title="ESTILO DE ÍCONES"
                    icon="star"
                    color="#3b4cff"
                    description="Configurar estilo dos ícones."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_boxes")}
                    title="ESTILO DE BOXES"
                    icon="bounding-box"
                    color="#3b4cff"
                    description="Configurar caixas de textos e cartões."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_bg")}
                    title="ESTILO DE FUNDO"
                    icon="image-square"
                    color="#3b4cff"
                    description="Configurar fundo de tela."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_anim")}
                    title="ESTILO DE ANIMAÇÕES"
                    icon="film-strip"
                    color="#3b4cff"
                    description="Configurar transições e animações."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_panels")}
                    title="LAYOUT PAINÉIS"
                    icon="layout"
                    color="#3b4cff"
                    description="Configurar visual dos painéis de controle e cliente."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_preset")}
                    title="DESIGN SYSTEM ATUAL"
                    icon="swatches"
                    color="#3b4cff"
                    description="Identidade visual oficial ativa do Hunter Club."
                    locked={!isSuporte}
                  />
                  <AdminCard
                    onClick={handleCardClick("layout_report")}
                    title="RELATÓRIO DESIGN SYSTEM"
                    icon="file-code"
                    color="#3b4cff"
                    description="Relatório completo de tokens, cores, fontes e JSON para importar em outros projetos."
                    locked={!isSuporte}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminCard({
  title,
  icon,
  color,
  description,
  onClick,
  href,
  variant = "compact",
  inactive = false,
  locked = false
}: {
  title: string;
  icon: string;
  color: string;
  description: string;
  onClick?: () => void;
  href?: string;
  variant?: "large" | "compact";
  inactive?: boolean;
  locked?: boolean;
}) {
  const isLarge = variant === "large";
  const showLock = locked || inactive;

  const content = (
    <>
      {showLock && (
        <span
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#141414]/90 border border-[#A855F7]/50 flex items-center justify-center text-[#C084FC] shadow-md"
          title="Módulo em modo demonstração / requer contratação"
        >
          <i className="ph-fill ph-lock-simple text-xs" />
        </span>
      )}
      <div
        className={`${isLarge ? 'w-16 h-16 rounded-lg' : 'w-12 h-12 rounded-lg'} ${inactive ? 'bg-gray-800 text-gray-500' : 'bg-gradient-to-br from-[#C084FC]/15 via-[#F50080]/15 to-[#A855F7]/20 border border-[#F50080]/35 group-hover:border-[#C084FC]/60'} flex items-center justify-center shrink-0 transition-colors`}
      >
        <i className={`ph ph-${icon} ${isLarge ? 'text-3xl' : 'text-2xl'}`}></i>
      </div>
      <div className={isLarge ? "text-center" : "pr-6"}>
        <h3 className={`font-oswald md:font-alfa font-bold uppercase tracking-tight transition-all ${inactive ? 'text-gray-500' : 'bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent group-hover:brightness-125'} ${isLarge ? 'text-lg md:text-xl mb-2' : 'text-lg mb-1'}`}>
          {title}
        </h3>
        <p className={`font-barlow text-sm leading-tight ${inactive ? 'text-gray-600' : 'text-gray-400'}`}>
          {description}
        </p>
      </div>
    </>
  );

  const className = `relative rounded-lg border p-4 md:p-6 flex transition-all cursor-pointer group shadow-sm h-full select-none touch-manipulation active:scale-[0.98] ${
    inactive
      ? "bg-gray-950/20 border-gray-900 opacity-40 grayscale pointer-events-auto"
      : `bg-[#0A0A0A] border-white/10 hover:border-[#F50080]/60 hover:shadow-[0_0_18px_rgba(245, 0, 128,0.22)] hover:bg-[#F50080]/10 hover:-translate-y-1`
  } ${
    isLarge ? "flex-col items-center justify-center gap-4" : "items-start gap-4"
  }`;

  if (href && !inactive) {
    return (
      <a href={href} data-trial-allow="true" className={className}>
        {content}
      </a>
    );
  }

  return (
    <div onClick={onClick} data-trial-allow="true" className={className}>
      {content}
    </div>
  );
}
