import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { PDVProdutosConsolidado } from '../../pages/pdv/tabs/PDVProdutosConsolidado';
import { AdminHeader } from './ui/AdminHeader';
import { ImageInput } from './ImageInput';
import { MagnifyingGlass, Plus, DownloadSimple, UploadSimple, FloppyDisk, Funnel, ArrowsClockwise, Storefront, Trash } from '@phosphor-icons/react';
import { OFFICIAL_STORE_PARTNERS, StorePartner, syncOfficialStoreCatalog } from '../../data/officialStoreCatalog';

export function AdminToysConfig({ onBack, isStore = false, hideHeader = false }: { onBack: () => void, isStore?: boolean, hideHeader?: boolean }) {
  const DOC_ID = isStore ? 'store-config' : 'toys-config';
  const title = isStore ? 'Loja • Produtos' : 'Toys (Acessórios)';
  const description = isStore ? 'Cadastre os produtos específicos exibidos em boxes na página Loja.' : 'Gerencie o acervo de acessórios e ative/desative a página.';

  const [active, setActive] = useState<boolean>(true);
  const [config, setConfig] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [configSaving, setConfigSaving] = useState(false);

  // Lifted search & actions states
  const [busca, setBusca] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [categorias, setCategorias] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [partners, setPartners] = useState<StorePartner[]>(OFFICIAL_STORE_PARTNERS);
  const [syncingCatalog, setSyncingCatalog] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const consolidadoRef = useRef<any>(null);

  const handleStateChange = (state: { saving: boolean; isSaved: boolean; categoriasMenu: string[] }) => {
    setSaving(state.saving);
    setIsSaved(state.isSaved);
    setCategorias(state.categoriasMenu || []);
  };

  useEffect(() => {
    async function loadData() {
      try {
        const docRef = doc(db, 'system_settings', DOC_ID);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setActive(data.active !== false);
          setConfig(data);
        } else {
          setActive(true);
        }
        if (isStore) {
          const partnersSnap = await getDoc(doc(db, 'system_settings', 'store-partners'));
          if (partnersSnap.exists() && Array.isArray(partnersSnap.data()?.partners) && partnersSnap.data().partners.length > 0) {
            setPartners(partnersSnap.data().partners);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [DOC_ID]);

  const handleSaveConfig = async () => {
    setConfigSaving(true);
    try {
      await setDoc(doc(db, 'system_settings', DOC_ID), {
        active,
        pageTitle: config.pageTitle || '',
        pageSubtitle: config.pageSubtitle || '',
        seoTitle: config.seoTitle || '',
        seoDescription: config.seoDescription || '',
        seoKeywords: config.seoKeywords || '',
        seoNoindex: config.seoNoindex || false,
        seoImage: config.seoImage || '',
        ogTitle: config.ogTitle || '',
        ogDescription: config.ogDescription || ''
      }, { merge: true });

      if (isStore) {
        await setDoc(doc(db, 'system_settings', 'store-partners'), {
          partners,
          pickupOnly: true,
          updatedAt: Date.now()
        }, { merge: true });
      }

      if (isStore && consolidadoRef.current?.saveAll) {
        await consolidadoRef.current.saveAll();
      }
      alert(isStore ? 'Configurações, lojistas parceiros e produtos da Loja salvos com sucesso!' : 'Configuração de Toys salva com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar.');
    } finally {
      setConfigSaving(false);
    }
  };

  const handleSyncPartnerCatalog = async () => {
    setSyncingCatalog(true);
    setSyncMessage(null);
    try {
      const res = await syncOfficialStoreCatalog();
      setPartners(OFFICIAL_STORE_PARTNERS);
      setSyncMessage(`Sincronizado! ${res.partnersCount} lojistas parceiros e ${res.productsCount} produtos de exemplo gravados no Firestore (loja + pdv_produtos).`);
    } catch (err: any) {
      setSyncMessage(`Erro ao sincronizar no Firestore: ${err?.message || 'verifique se você está logado como administrador.'}`);
    } finally {
      setSyncingCatalog(false);
    }
  };

  const updatePartnerField = (idx: number, field: keyof StorePartner, value: any) => {
    setPartners(prev => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const addPartner = () => {
    const num = partners.length + 1;
    setPartners(prev => [
      ...prev,
      {
        id: `partner_${Date.now()}`,
        name: `NOVO PARCEIRO ${num}`,
        tagline: 'Fetiche & Acessórios',
        description: 'Produtos exclusivos em parceria com o Hunter Club para retirada no local.',
        monogram: `P${num}`,
        accentColor: '#A855F7',
        instagram: '@',
        twitter: '@',
        whatsapp: '5511921858990',
        whatsappDisplay: '(11) 92185-8990',
        badge: 'LOJISTA PARCEIRO',
        order: num,
        active: true
      }
    ]);
  };

  const removePartner = (idx: number) => {
    if (!window.confirm('Remover este lojista parceiro?')) return;
    setPartners(prev => prev.filter((_, i) => i !== idx));
  };

  if (loading) return <div className="text-white p-6">Carregando...</div>;

  const seoSection = (!hideHeader || isStore) && (
    <div className="bg-[#0A0A0A] border border-white/10 p-6 space-y-6 mx-6 mt-6 mb-6">
       <h3 className="font-oswald text-xl uppercase tracking-widest text-[#F50080] mb-4">
         {isStore ? 'Título da Página & SEO (Loja)' : `SEO e Compartilhamento Social (${title})`}
       </h3>
       <div className="space-y-4">
          {isStore && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-white/10">
              <div>
                <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Título Exibido na Página</label>
                <input
                  type="text"
                  value={config.pageTitle || ''}
                  onChange={e => setConfig({ ...config, pageTitle: e.target.value })}
                  className="w-full bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none"
                  placeholder="LOJA"
                />
              </div>
              <div>
                <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Subtítulo (Opcional)</label>
                <input
                  type="text"
                  value={config.pageSubtitle || ''}
                  onChange={e => setConfig({ ...config, pageSubtitle: e.target.value })}
                  className="w-full bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none"
                  placeholder="Produtos de lojistas parceiros Hunter Club"
                />
              </div>
            </div>
          )}
          <div>
             <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Título da Página (SEO)</label>
             <input type="text" value={config.seoTitle || ''} onChange={e => setConfig({...config, seoTitle: e.target.value})} className="w-full bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none" placeholder={`${title} | Hunter Club`} />
          </div>
          <div>
             <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Descrição da Página (SEO)</label>
             <textarea value={config.seoDescription || ''} onChange={e => setConfig({...config, seoDescription: e.target.value})} className="w-full h-24 bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none font-barlow text-sm"></textarea>
          </div>
          <div>
             <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Palavras-chave (SEO)</label>
             <input type="text" value={config.seoKeywords || ''} onChange={e => setConfig({...config, seoKeywords: e.target.value})} className="w-full bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none" />
          </div>
          <div>
             <label className="flex items-center space-x-3 cursor-pointer mt-4">
                <input type="checkbox" checked={config.seoNoindex || false} onChange={e => setConfig({...config, seoNoindex: e.target.checked})} className="form-checkbox h-5 w-5 text-[#F50080] bg-black border-white/20" />
                <span className="font-oswald text-gray-400 uppercase tracking-widest text-sm">Ocultar dos motores de busca (NoIndex)</span>
             </label>
          </div>
          <div className="pt-4 border-t border-white/10">
             <h4 className="font-oswald text-lg text-white mb-4">Open Graph (Facebook, WhatsApp, Twitter)</h4>
             <div className="space-y-4">
                <div>
                   <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Título de Compartilhamento (OG Title)</label>
                   <input type="text" value={config.ogTitle || ''} onChange={e => setConfig({...config, ogTitle: e.target.value})} className="w-full bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none" placeholder="Opcional. Se vazio, usará o título SEO." />
                </div>
                <div>
                   <label className="block font-oswald text-gray-400 uppercase tracking-widest text-sm mb-2">Descrição de Compartilhamento (OG Description)</label>
                   <textarea value={config.ogDescription || ''} onChange={e => setConfig({...config, ogDescription: e.target.value})} className="w-full h-24 bg-black border border-white/20 p-4 text-white focus:border-[#F50080] outline-none font-barlow text-sm" placeholder="Opcional. Se vazio, usará a descrição SEO."></textarea>
                </div>
                <div>
                   <ImageInput value={config.seoImage || ''} onChange={(url: string) => setConfig({...config, seoImage: url})} folder="SEO" label="Thumbnail de Compartilhamento (OG Image - 1200x630px)" />
                </div>
             </div>
          </div>
       </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full w-full">
      {!hideHeader && (
        <AdminHeader title={title} onBack={onBack} onSave={handleSaveConfig} saving={configSaving || saving}>
             {!isStore && (
              <div className="flex items-center gap-2 mr-4">
                  <label className="text-white uppercase tracking-widest font-oswald text-xs">Página Ativada no Site:</label>
                  <button 
                     onClick={() => setActive(!active)}
                     className={`w-12 h-6 rounded-full p-1 transition-colors flex items-center ${active ? 'bg-[#F50080]' : 'bg-gray-600'}`}
                  >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
              </div>
             )}
         </AdminHeader>
      )}
      
      {hideHeader && (
         <div className="flex items-center justify-between gap-6 bg-[#0a0a0a] border border-white/10 p-4 mb-4 rounded text-sm font-barlow shrink-0">
            <div className="flex flex-col">
               <h3 className="font-oswald text-[#F50080] uppercase tracking-widest text-lg">{title}</h3>
               <p className="text-gray-400 text-xs">{description}</p>
            </div>
            <div className="flex items-center gap-6">
               {!isStore && (
                <div className="flex items-center gap-2">
                   <label className="text-white uppercase tracking-widest font-oswald text-xs">Página Ativada no Site:</label>
                   <button 
                      onClick={() => setActive(!active)}
                      className={`w-12 h-6 rounded-full p-1 transition-colors flex items-center ${active ? 'bg-[#F50080]' : 'bg-gray-600'}`}
                   >
                       <div className={`w-4 h-4 bg-white rounded-full transition-transform ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                   </button>
                </div>
               )}
               {!isStore && (
                <button onClick={handleSaveConfig} disabled={configSaving} className="bg-black border border-[#F50080]/50 text-[#F50080] hover:bg-white hover:text-black hover:border-white font-oswald uppercase text-xs tracking-widest py-2 px-4 transition-colors font-bold cursor-pointer">
                   {configSaving ? 'Salvando...' : 'Salvar'}
                </button>
               )}
            </div>
         </div>
      )}

      {!isStore && seoSection}

      {isStore && (
        <div className="bg-[#0A0A0A] border border-[#A855F7]/40 p-5 mx-6 mt-6 rounded-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="font-oswald text-lg uppercase tracking-widest text-[#C084FC] flex items-center gap-2">
                <Storefront size={20} weight="fill" className="text-[#F50080]" />
                Lojistas Parceiros (Vitrine 1 + 4 Produtos • Retirada no Local)
              </h3>
              <p className="text-xs text-gray-400 font-barlow mt-0.5">
                Cada lojista aparece no 1º box à esquerda da sua linha com logo, redes sociais e WhatsApp, seguido pelos seus 4 produtos. Sem entrega (somente retirada no clube/evento).
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSyncPartnerCatalog}
                disabled={syncingCatalog}
                className="px-4 py-2 bg-[#4934A6] hover:bg-[#A855F7] text-white font-oswald text-xs uppercase tracking-widest font-bold rounded flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ArrowsClockwise size={15} className={syncingCatalog ? 'animate-spin' : ''} />
                {syncingCatalog ? 'Sincronizando...' : 'Sincronizar 4 Lojistas + 16 Produtos no Banco'}
              </button>
              <button
                type="button"
                onClick={addPartner}
                className="px-4 py-2 bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs uppercase tracking-widest font-bold rounded flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={15} /> Novo Lojista
              </button>
            </div>
          </div>

          {syncMessage && (
            <div className="p-3 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs font-barlow">
              {syncMessage}
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {partners.map((partner, idx) => (
              <div key={partner.id} className="bg-[#141414] border border-white/10 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: partner.accentColor || '#F50080' }} />
                    <span className="font-oswald text-xs uppercase tracking-widest text-white font-bold">
                      Grupo #{idx + 1} • ID: {partner.id}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePartner(idx)}
                    className="text-gray-500 hover:text-red-400 p-1 cursor-pointer"
                    title="Remover Lojista"
                  >
                    <Trash size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={partner.name}
                    onChange={e => updatePartnerField(idx, 'name', e.target.value)}
                    placeholder="Nome da Loja Parceira"
                    className="bg-black border border-white/15 p-2 text-xs text-white font-bold uppercase outline-none focus:border-[#F50080]"
                  />
                  <input
                    value={partner.tagline}
                    onChange={e => updatePartnerField(idx, 'tagline', e.target.value)}
                    placeholder="Subtítulo / Segmento"
                    className="bg-black border border-white/15 p-2 text-xs text-white outline-none focus:border-[#F50080]"
                  />
                  <input
                    value={partner.instagram}
                    onChange={e => updatePartnerField(idx, 'instagram', e.target.value)}
                    placeholder="@Instagram"
                    className="bg-black border border-white/15 p-2 text-xs text-white outline-none focus:border-[#F50080]"
                  />
                  <input
                    value={partner.twitter || ''}
                    onChange={e => updatePartnerField(idx, 'twitter', e.target.value)}
                    placeholder="@Twitter / X"
                    className="bg-black border border-white/15 p-2 text-xs text-white outline-none focus:border-[#F50080]"
                  />
                  <input
                    value={partner.whatsappDisplay}
                    onChange={e => {
                      updatePartnerField(idx, 'whatsappDisplay', e.target.value);
                      updatePartnerField(idx, 'whatsapp', e.target.value.replace(/\D/g, ''));
                    }}
                    placeholder="WhatsApp (11) 99999-9999"
                    className="bg-black border border-white/15 p-2 text-xs text-white outline-none focus:border-[#F50080]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      value={partner.logoUrl || ''}
                      onChange={e => updatePartnerField(idx, 'logoUrl', e.target.value)}
                      placeholder="URL do Logo (opcional)"
                      className="flex-1 bg-black border border-white/15 p-2 text-xs text-white outline-none focus:border-[#F50080]"
                    />
                    <input
                      type="color"
                      value={partner.accentColor || '#F50080'}
                      onChange={e => updatePartnerField(idx, 'accentColor', e.target.value)}
                      className="w-9 h-8 bg-black border border-white/15 cursor-pointer"
                      title="Cor de destaque"
                    />
                  </div>
                </div>
                <textarea
                  value={partner.description}
                  onChange={e => updatePartnerField(idx, 'description', e.target.value)}
                  placeholder="Descrição curta da loja parceira..."
                  className="w-full bg-black border border-white/15 p-2 text-xs text-gray-200 h-14 outline-none focus:border-[#F50080] resize-none font-barlow"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACTIONS BAR */}
      <div className="flex flex-col gap-4 mb-6 shrink-0 bg-white/5 p-4 rounded border border-white/10 mt-6 mx-6">
         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* SEARCH BAR (Buscar) */}
            <div className="w-full lg:w-80 relative shrink-0">
               <input 
                  type="text" 
                  placeholder="Buscar por código, nome, categoria..." 
                  value={busca} 
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 p-3 pl-10 rounded outline-none text-white focus:border-[#F50080] font-barlow text-sm"
               />
               <MagnifyingGlass size={20} className="absolute left-3 top-3.5 text-gray-400" />
            </div>

            {/* ACTION BUTTONS (Novo Produto | Importar | Exportar | Filtrar Tag | Salvar Alterações) */}
            <div className="flex flex-wrap items-center gap-2 lg:justify-end w-full">
               <button 
                  onClick={() => consolidadoRef.current?.handleAddField()} 
                  className="flex-1 lg:flex-none justify-center items-center gap-2 bg-[#F50080] text-white hover:bg-[#b00808] border border-[#F50080] px-4 py-2 font-oswald uppercase text-xs transition-colors tracking-widest cursor-pointer font-bold flex whitespace-nowrap"
               >
                  <Plus size={16} /> {isStore ? 'Novo Produto' : 'Novo Item'}
               </button>

               <button 
                  onClick={() => consolidadoRef.current?.triggerFileInput()} 
                  className="flex-1 lg:flex-none justify-center items-center gap-2 bg-[#111] text-gray-400 border border-white/10 hover:text-white hover:border-white px-4 py-2 font-oswald uppercase text-xs transition-colors tracking-widest cursor-pointer font-bold flex whitespace-nowrap"
               >
                  <UploadSimple size={16} /> Importar CSV
               </button>

               <button 
                  onClick={() => consolidadoRef.current?.exportCSV()} 
                  className="flex-1 lg:flex-none justify-center items-center gap-2 bg-[#111] text-gray-400 border border-white/10 hover:text-white hover:border-white px-4 py-2 font-oswald uppercase text-xs transition-colors tracking-widest cursor-pointer font-bold flex whitespace-nowrap"
               >
                  <DownloadSimple size={16} /> Exportar CSV
               </button>

               {/* TAGS FILTER DROPDOWN */}
               <div className="relative flex-1 lg:flex-none">
                  <button
                     onClick={() => setShowTagDropdown(!showTagDropdown)}
                     className={`flex w-full justify-center items-center gap-2 border px-4 py-2 font-oswald uppercase text-xs transition-colors tracking-widest cursor-pointer font-bold whitespace-nowrap ${filterTag ? 'bg-[#F50080]/20 text-[#F50080] border-[#F50080]' : 'bg-[#111] text-gray-400 border-white/10 hover:text-white hover:border-white'}`}
                  >
                     <Funnel size={16} /> {filterTag || 'Filtrar Tag'}
                  </button>
                  
                  {showTagDropdown && (
                     <div className="absolute top-full left-0 right-0 lg:left-auto lg:right-0 mt-2 w-full lg:w-[220px] bg-[#111] border border-white/10 rounded shadow-xl z-50 p-4">
                        <div className="flex justify-between items-center mb-4">
                           <span className="font-oswald text-white uppercase tracking-widest text-xs">Filtrar por Categoria</span>
                           <button onClick={() => setShowTagDropdown(false)} className="text-gray-400 hover:text-white"><i className="ph ph-x"></i></button>
                        </div>

                        <div className="space-y-1 max-h-[250px] overflow-y-auto pr-1 custom-scrollbar">
                           <button 
                              onClick={() => { setFilterTag(''); setShowTagDropdown(false); }}
                              className={`w-full text-left px-3 py-1.5 text-xs font-oswald tracking-widest uppercase rounded transition-colors ${!filterTag ? 'bg-[#F50080]/20 text-[#F50080]' : 'text-gray-300 hover:bg-white/5'}`}
                           >
                              Todas
                           </button>
                           {categorias.map(tag => (
                              <button 
                                 key={tag}
                                 onClick={() => { setFilterTag(tag); setShowTagDropdown(false); }}
                                 className={`w-full text-left px-3 py-1.5 text-xs font-oswald tracking-widest uppercase rounded transition-colors ${filterTag === tag ? 'bg-[#F50080]/20 text-[#F50080]' : 'text-gray-300 hover:bg-white/5'}`}
                              >
                                 {tag}
                              </button>
                           ))}
                        </div>
                     </div>
                  )}
               </div>

               {/* SALVAR BASE */}
               <button 
                  onClick={() => consolidadoRef.current?.saveAll()} 
                  disabled={saving} 
                  className={`w-full lg:w-auto flex justify-center items-center gap-2 px-6 py-2 font-oswald font-bold tracking-widest uppercase text-xs transition-colors shadow-lg cursor-pointer whitespace-nowrap mt-2 lg:mt-0 ${isSaved ? 'text-white bg-green-600 font-bold' : 'text-white bg-[#F50080] hover:bg-[#b00808] font-bold'} disabled:opacity-50`}
               >
                  <FloppyDisk size={16} /> {saving ? 'Salvando...' : isSaved ? 'Salvo!' : 'Salvar Alterações'}
               </button>
            </div>
         </div>
      </div>
      
      <div className="-mx-2 md:mx-6 flex-grow bg-black/40 border border-white/5 rounded-xl p-2 md:p-6 mt-2 overflow-x-auto custom-scrollbar">
         <PDVProdutosConsolidado 
            ref={consolidadoRef}
            readOnlyAddDelete={false} 
            fixedGroup={isStore ? '/loja' : '/toys'} 
            onBack={() => {}} 
            hideHeader={true} 
            hideActionsInternal={true}
            externalBusca={busca}
            externalFilterTag={filterTag}
            onStateChange={handleStateChange}
            useSidePanelEdit={true}
         />
      </div>

      {isStore && seoSection}
    </div>
  );
}
