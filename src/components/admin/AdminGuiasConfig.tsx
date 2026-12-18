import React, { useState } from 'react';
import { Tabs } from '../ui/Tabs';
import { AdminClippingConfig } from './AdminClippingConfig';
import { AdminGruposConfig } from './AdminGruposConfig';
import { AdminMidiasConfig } from './AdminMidiasConfig';
import { AdminHeader } from './ui/AdminHeader';
import { AdminGuiasList } from './guias/AdminGuiasList';
import { AdminGuiasEditor } from './guias/AdminGuiasEditor';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { syncOfficialHunterGuidesToFirestore } from '../../data/officialGuides';
import { ArrowsClockwise } from '@phosphor-icons/react';

export function AdminGuiasConfig({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<'guias' | 'clipping' | 'midias' | 'grupos'>('guias');
  const [editingGuide, setEditingGuide] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [syncingGuides, setSyncingGuides] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const handleSyncHunterGuides = async () => {
    setSyncingGuides(true);
    setSyncMsg(null);
    try {
      const res = await syncOfficialHunterGuidesToFirestore();
      setSyncMsg(`Pronto! ${res.savedCount} guias oficiais das noites Hunter gravados no Firestore (${res.removedLegacy} guia(s) legado(s) removido(s)) e clippings antigos limpos.`);
      setActiveTab('clipping');
      setTimeout(() => setActiveTab('guias'), 20);
    } catch (e: any) {
      setSyncMsg(`Erro ao sincronizar no Firestore: ${e?.message || 'verifique o login de administrador.'}`);
    } finally {
      setSyncingGuides(false);
    }
  };

  const handleEdit = (guide: any) => {
     setEditingGuide(guide);
     setIsEditing(true);
  };

  const handleDuplicate = async (guide: any) => {
     try {
         const { id, isOfficialDefault, ...data } = guide;
         const copy = {
            ...data,
            title: `${data.title} - Cópia`,
            status: 'draft',
            createdAt: Date.now(),
            authorId: auth.currentUser?.uid || data.authorId || 'admin',
            slug: ''
         };
         await addDoc(collection(db, 'guides'), copy);
         // Render trigger update not strictly needed if we just let the child refresh
         // A simple hack to force child re-render: setActiveTab to guias again.
         setActiveTab('clipping'); setTimeout(() => setActiveTab('guias'), 10);
     } catch (e) {
         console.error(e);
         alert('Erro ao duplicar.');
     }
  };

  const handleSave = async (data: any) => {
      try {
          const { id, isOfficialDefault, ...rest } = data;
          const payload = {
            ...rest,
            authorId: auth.currentUser?.uid || rest.authorId || 'admin',
            author: rest.author || rest.authors?.[0] || 'Hunter Club',
            createdAt: rest.createdAt || Date.now(),
          };
          if (id) {
             payload.dataUltimaAtualizacao = Date.now();
             await setDoc(doc(db, 'guides', id), payload, { merge: true });
          } else {
             await addDoc(collection(db, 'guides'), payload);
          }
          setIsEditing(false);
          setEditingGuide(null);
      } catch (e) {
          console.error(e);
          throw e;
      }
  };

  if (isEditing) {
     return <AdminGuiasEditor item={editingGuide} onSave={handleSave} onCancel={() => setIsEditing(false)} />;
  }

  return (
    <div className="bg-[#050505] min-h-screen">
      <AdminHeader title="Guias" onBack={onBack} />

      <div className="p-6 md:p-10">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Tabs
            activeTab={activeTab}
            onChange={(tab) => setActiveTab(tab as any)}
            tabs={[
              { id: 'guias', label: 'CURIOSIDADES' },
              { id: 'clipping', label: 'CLIPPING' },
              { id: 'midias', label: 'MÍDIAS' },
              { id: 'grupos', label: 'GRUPOS' }
            ]}
          />
          <button
            type="button"
            onClick={handleSyncHunterGuides}
            disabled={syncingGuides}
            className="px-4 py-2.5 bg-[#4934A6] hover:bg-[#A855F7] text-white font-oswald text-xs uppercase tracking-widest font-bold rounded flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <ArrowsClockwise size={15} className={syncingGuides ? 'animate-spin' : ''} />
            {syncingGuides ? 'Sincronizando...' : 'Sincronizar 4 Guias Hunter & Limpar Antigos'}
          </button>
        </div>

        {syncMsg && (
          <div className="mb-6 p-3 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs font-barlow">
            {syncMsg}
          </div>
        )}

        <div className="mt-6">
          {activeTab === 'guias' && (
            <AdminGuiasList onEdit={handleEdit} onDuplicate={handleDuplicate} />
          )}
          
          {activeTab === 'clipping' && (
            <AdminClippingConfig />
          )}

          {activeTab === 'midias' && (
            <AdminMidiasConfig />
          )}

          {activeTab === 'grupos' && (
            <AdminGruposConfig />
          )}
        </div>
      </div>
    </div>
  );
}
