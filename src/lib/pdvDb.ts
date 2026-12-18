/**
 * Camada de sincronização autenticada para o Balcão PDV e Painel de Controles.
 * Roteia leituras, escritas, batches e listeners em tempo real pelos endpoints
 * administrativos do backend (/api/admin/*), mantendo as regras do Firestore
 * 100% blindadas contra acesso público sem credenciais.
 */

import { db as clientDb } from './firebase';
import {
  TRIAL_READONLY_ERROR_CODE,
  isTrialReadOnlyUser,
  triggerTrialContractModal,
} from '../utils/trialRestriction';

type WhereOp = '==' | '!=' | '<' | '<=' | '>' | '>=' | 'in' | 'not-in' | 'array-contains' | 'array-contains-any';

export interface PdvCollectionRef {
  __type: 'collection';
  path: string;
}

export interface PdvDocRef {
  __type: 'doc';
  collectionName: string;
  id: string;
  path: string;
}

export interface PdvWhereConstraint {
  __type: 'where';
  field: string;
  op: WhereOp;
  value: any;
}

export interface PdvLimitConstraint {
  __type: 'limit';
  count: number;
}

export interface PdvOrderByConstraint {
  __type: 'orderBy';
  field: string;
  direction: 'asc' | 'desc';
}

export type PdvConstraint = PdvWhereConstraint | PdvLimitConstraint | PdvOrderByConstraint;

export interface PdvQueryRef {
  __type: 'query';
  path: string;
  constraints: PdvConstraint[];
}

export interface PdvDocSnapshot {
  id: string;
  ref: PdvDocRef;
  exists: () => boolean;
  data: () => any;
}

export interface PdvQuerySnapshot {
  docs: PdvDocSnapshot[];
  size: number;
  empty: boolean;
  forEach: (cb: (doc: PdvDocSnapshot) => void) => void;
}

const SYNC_EVENT = 'pdv-firestore-sync';

const PUBLIC_READ_COLLECTIONS = new Set([
  'events',
  'promocoes',
  'pdv_produtos',
  'settings',
  'system_settings',
  'site-content',
  'bar_items',
  'toys_items',
  'loja',
  'agenda',
  'interativos',
  'guides',
  'gallery',
  'massagem',
  'regras',
]);

function isPublicReadCollection(path: string): boolean {
  const root = String(path || '').split('/')[0];
  return PUBLIC_READ_COLLECTIONS.has(root);
}

function getAdminCredentials() {
  if (typeof window === 'undefined') {
    return { adminUsername: '', adminPassword: '' };
  }
  return {
    adminUsername:
      sessionStorage.getItem('adminUsername') ||
      localStorage.getItem('adminUsername') ||
      '',
    adminPassword:
      sessionStorage.getItem('adminPassword') ||
      localStorage.getItem('adminPassword') ||
      '',
  };
}

export function hasAdminSessionCredentials(): boolean {
  const { adminUsername, adminPassword } = getAdminCredentials();
  return Boolean(adminUsername && adminPassword);
}

function notifyLocalSync(collections: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent(SYNC_EVENT, {
        detail: { collections: Array.from(new Set(collections)) },
      })
    );
  } catch {
    // ignore
  }
}

function generateAutoId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 20; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function serializeValue(val: any): any {
  if (val === null || val === undefined) return val;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object') {
    if (val.__op) return val;
    if (typeof val.toDate === 'function') {
      try {
        return val.toDate().toISOString();
      } catch {
        return new Date().toISOString();
      }
    }
    if (Array.isArray(val)) return val.map(serializeValue);
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        out[k] = serializeValue(v);
      }
    }
    return out;
  }
  return val;
}

function hydrateTimestampLike(val: any): any {
  if (val === null || val === undefined) return val;
  if (typeof val === 'object') {
    if (typeof val._seconds === 'number') {
      const ms = val._seconds * 1000 + Math.floor((val._nanoseconds || 0) / 1e6);
      const d = new Date(ms);
      return {
        ...val,
        seconds: val._seconds,
        nanoseconds: val._nanoseconds || 0,
        toDate: () => d,
        toMillis: () => ms,
      };
    }
    if (typeof val.seconds === 'number' && typeof val.toDate !== 'function') {
      const ms = val.seconds * 1000 + Math.floor((val.nanoseconds || 0) / 1e6);
      const d = new Date(ms);
      return {
        ...val,
        toDate: () => d,
        toMillis: () => ms,
      };
    }
    if (Array.isArray(val)) return val.map(hydrateTimestampLike);
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = hydrateTimestampLike(v);
    }
    return out;
  }
  return val;
}

function makeDocSnapshot(collectionName: string, id: string, rawData: any | null): PdvDocSnapshot {
  const hydrated = rawData ? hydrateTimestampLike(rawData) : null;
  const ref: PdvDocRef = {
    __type: 'doc',
    collectionName,
    id,
    path: `${collectionName}/${id}`,
  };
  return {
    id,
    ref,
    exists: () => hydrated !== null && hydrated !== undefined,
    data: () => (hydrated ? { ...hydrated } : undefined),
  };
}

function makeQuerySnapshot(collectionName: string, items: any[]): PdvQuerySnapshot {
  const docs = items.map((item) => {
    const id = String(item.id || '');
    const copy = { ...item };
    delete copy.id;
    return makeDocSnapshot(collectionName, id, copy);
  });
  return {
    docs,
    size: docs.length,
    empty: docs.length === 0,
    forEach: (cb) => docs.forEach(cb),
  };
}

async function postAdminEndpoint(url: string, body: Record<string, any>): Promise<any> {
  const creds = getAdminCredentials();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, ...creds }),
  });
  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { error: text || `HTTP ${res.status}` };
  }
  if (!res.ok || json.success === false) {
    throw new Error(json.error || `Falha na sincronização com Firestore (${res.status})`);
  }
  return json;
}

export function collection(_db: any, path: string, ...pathSegments: string[]): PdvCollectionRef {
  const fullPath = [path, ...pathSegments].filter(Boolean).join('/');
  return { __type: 'collection', path: fullPath };
}

export function doc(dbOrCol: any, path?: string, ...pathSegments: string[]): PdvDocRef {
  if (dbOrCol && dbOrCol.__type === 'collection') {
    const id = path || generateAutoId();
    return {
      __type: 'doc',
      collectionName: dbOrCol.path,
      id,
      path: `${dbOrCol.path}/${id}`,
    };
  }
  const parts = [path, ...pathSegments]
    .filter(Boolean)
    .flatMap((s) => String(s).split('/').filter(Boolean));
  const id = parts.length >= 2 ? parts[parts.length - 1] : generateAutoId();
  const collectionName = parts.length >= 2 ? parts.slice(0, -1).join('/') : parts[0] || '';
  return {
    __type: 'doc',
    collectionName,
    id,
    path: `${collectionName}/${id}`,
  };
}

export function where(field: string, op: WhereOp, value: any): PdvWhereConstraint {
  return { __type: 'where', field, op, value: serializeValue(value) };
}

export function limit(count: number): PdvLimitConstraint {
  return { __type: 'limit', count };
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): PdvOrderByConstraint {
  return { __type: 'orderBy', field, direction };
}

export function query(
  target: PdvCollectionRef | PdvQueryRef,
  ...constraints: PdvConstraint[]
): PdvQueryRef {
  const existing = target.__type === 'query' ? target.constraints : [];
  return {
    __type: 'query',
    path: target.path,
    constraints: [...existing, ...constraints],
  };
}

export function serverTimestamp() {
  return { __op: 'serverTimestamp' };
}

export function deleteField() {
  return { __op: 'deleteField' };
}

export function arrayUnion(...values: any[]) {
  return { __op: 'arrayUnion', values: values.map(serializeValue) };
}

export function arrayRemove(...values: any[]) {
  return { __op: 'arrayRemove', values: values.map(serializeValue) };
}

export function increment(n: number) {
  return { __op: 'increment', value: Number(n) || 0 };
}

async function readDocFromClient(docRef: PdvDocRef): Promise<PdvDocSnapshot> {
  const fb = await import('firebase/firestore');
  const snap = await fb.getDoc(fb.doc(clientDb, docRef.collectionName, docRef.id));
  return makeDocSnapshot(docRef.collectionName, docRef.id, snap.exists() ? snap.data() : null);
}

async function readDocsFromClient(
  path: string,
  filters: Array<{ field: string; op: WhereOp; value: any }>,
  orderBys: Array<{ field: string; direction: 'asc' | 'desc' }>,
  limitCount?: number
): Promise<PdvQuerySnapshot> {
  const fb = await import('firebase/firestore');
  const fbConstraints: any[] = [];
  for (const f of filters) fbConstraints.push(fb.where(f.field, f.op as any, f.value));
  for (const o of orderBys) fbConstraints.push(fb.orderBy(o.field, o.direction));
  if (limitCount) fbConstraints.push(fb.limit(limitCount));
  const ref = fb.collection(clientDb, path);
  const snap = await fb.getDocs(fbConstraints.length ? fb.query(ref, ...fbConstraints) : ref);
  return makeQuerySnapshot(path, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export async function getDoc(docRef: PdvDocRef): Promise<PdvDocSnapshot> {
  if (!hasAdminSessionCredentials()) {
    return readDocFromClient(docRef);
  }
  try {
    const data = await postAdminEndpoint('/api/admin/get', {
      collectionName: docRef.collectionName,
      docId: docRef.id,
    });
    return makeDocSnapshot(docRef.collectionName, docRef.id, data.data ?? null);
  } catch (err) {
    if (isPublicReadCollection(docRef.collectionName)) {
      console.warn(`[pdvDb] Fallback de leitura direta para ${docRef.path}:`, (err as any)?.message);
      return readDocFromClient(docRef);
    }
    throw err;
  }
}

export async function getDocs(target: PdvCollectionRef | PdvQueryRef): Promise<PdvQuerySnapshot> {
  const constraints = target.__type === 'query' ? target.constraints : [];
  const filters = constraints
    .filter((c): c is PdvWhereConstraint => c.__type === 'where')
    .map((c) => ({ field: c.field, op: c.op, value: c.value }));
  const orderBys = constraints
    .filter((c): c is PdvOrderByConstraint => c.__type === 'orderBy')
    .map((c) => ({ field: c.field, direction: c.direction }));
  const limitConstraint = constraints.find((c): c is PdvLimitConstraint => c.__type === 'limit');

  if (!hasAdminSessionCredentials()) {
    return readDocsFromClient(target.path, filters, orderBys, limitConstraint?.count);
  }

  try {
    if (filters.length === 0 && orderBys.length === 0 && !limitConstraint) {
      const res = await postAdminEndpoint('/api/admin/list', {
        collectionName: target.path,
      });
      return makeQuerySnapshot(target.path, res.items || res.data || []);
    }

    const res = await postAdminEndpoint('/api/admin/query', {
      collectionName: target.path,
      filters,
      orderBys,
      limitCount: limitConstraint?.count,
    });
    return makeQuerySnapshot(target.path, res.items || res.data || []);
  } catch (err) {
    if (isPublicReadCollection(target.path)) {
      console.warn(`[pdvDb] Fallback de listagem direta para ${target.path}:`, (err as any)?.message);
      return readDocsFromClient(target.path, filters, orderBys, limitConstraint?.count);
    }
    throw err;
  }
}

export async function setDoc(
  docRef: PdvDocRef,
  data: Record<string, any>,
  options?: { merge?: boolean }
): Promise<void> {
  if (isTrialReadOnlyUser()) {
    triggerTrialContractModal('salvar');
    throw new Error(TRIAL_READONLY_ERROR_CODE);
  }
  if (!hasAdminSessionCredentials()) {
    const fb = await import('firebase/firestore');
    await fb.setDoc(fb.doc(clientDb, docRef.collectionName, docRef.id), data, options || {});
    return;
  }
  await postAdminEndpoint('/api/admin/save', {
    collectionName: docRef.collectionName,
    docId: docRef.id,
    payload: serializeValue(data),
    merge: options ? Boolean(options.merge) : false,
  });
  notifyLocalSync([docRef.collectionName]);
}

export async function updateDoc(docRef: PdvDocRef, data: Record<string, any>): Promise<void> {
  if (isTrialReadOnlyUser()) {
    triggerTrialContractModal('atualizar');
    throw new Error(TRIAL_READONLY_ERROR_CODE);
  }
  if (!hasAdminSessionCredentials()) {
    const fb = await import('firebase/firestore');
    await fb.updateDoc(fb.doc(clientDb, docRef.collectionName, docRef.id), data);
    return;
  }
  await postAdminEndpoint('/api/admin/update', {
    collectionName: docRef.collectionName,
    docId: docRef.id,
    payload: serializeValue(data),
  });
  notifyLocalSync([docRef.collectionName]);
}

export async function addDoc(colRef: PdvCollectionRef, data: Record<string, any>): Promise<PdvDocRef> {
  if (isTrialReadOnlyUser()) {
    triggerTrialContractModal('criar');
    throw new Error(TRIAL_READONLY_ERROR_CODE);
  }
  if (!hasAdminSessionCredentials()) {
    const fb = await import('firebase/firestore');
    const created = await fb.addDoc(fb.collection(clientDb, colRef.path), data);
    return {
      __type: 'doc',
      collectionName: colRef.path,
      id: created.id,
      path: `${colRef.path}/${created.id}`,
    };
  }
  const res = await postAdminEndpoint('/api/admin/save', {
    collectionName: colRef.path,
    docId: null,
    payload: serializeValue(data),
    merge: false,
  });
  const newId = String(res.id || generateAutoId());
  notifyLocalSync([colRef.path]);
  return {
    __type: 'doc',
    collectionName: colRef.path,
    id: newId,
    path: `${colRef.path}/${newId}`,
  };
}

export async function deleteDoc(docRef: PdvDocRef): Promise<void> {
  if (isTrialReadOnlyUser()) {
    triggerTrialContractModal('excluir');
    throw new Error(TRIAL_READONLY_ERROR_CODE);
  }
  if (!hasAdminSessionCredentials()) {
    const fb = await import('firebase/firestore');
    await fb.deleteDoc(fb.doc(clientDb, docRef.collectionName, docRef.id));
    return;
  }
  await postAdminEndpoint('/api/admin/delete', {
    collectionName: docRef.collectionName,
    docId: docRef.id,
  });
  notifyLocalSync([docRef.collectionName]);
}

export function writeBatch(_db?: any) {
  const ops: Array<{
    type: 'set' | 'update' | 'delete';
    collectionName: string;
    docId: string;
    payload?: any;
    merge?: boolean;
  }> = [];

  return {
    set(docRef: PdvDocRef, data: Record<string, any>, options?: { merge?: boolean }) {
      ops.push({
        type: 'set',
        collectionName: docRef.collectionName,
        docId: docRef.id,
        payload: serializeValue(data),
        merge: options ? Boolean(options.merge) : false,
      });
    },
    update(docRef: PdvDocRef, data: Record<string, any>) {
      ops.push({
        type: 'update',
        collectionName: docRef.collectionName,
        docId: docRef.id,
        payload: serializeValue(data),
      });
    },
    delete(docRef: PdvDocRef) {
      ops.push({
        type: 'delete',
        collectionName: docRef.collectionName,
        docId: docRef.id,
      });
    },
    async commit() {
      if (ops.length === 0) return;
      if (isTrialReadOnlyUser()) {
        triggerTrialContractModal('salvar');
        throw new Error(TRIAL_READONLY_ERROR_CODE);
      }
      await postAdminEndpoint('/api/admin/batch', { operations: ops });
      notifyLocalSync(ops.map((o) => o.collectionName));
    },
  };
}

export function onSnapshot(
  target: PdvDocRef | PdvCollectionRef | PdvQueryRef,
  onNext: (snapshot: any) => void,
  onError?: (err: any) => void
): () => void {
  let active = true;
  let inFlight = false;
  let lastHash = '';
  const watchedCollection = target.__type === 'doc' ? target.collectionName : target.path;

  const poll = async (forceEmit = false) => {
    if (!active || inFlight) return;
    inFlight = true;
    try {
      if (target.__type === 'doc') {
        const snap = await getDoc(target);
        if (!active) return;
        const hash = JSON.stringify({ e: snap.exists(), d: snap.data() ?? null });
        if (forceEmit || hash !== lastHash) {
          lastHash = hash;
          onNext(snap);
        }
      } else {
        const snap = await getDocs(target);
        if (!active) return;
        const hash = JSON.stringify(snap.docs.map((d) => ({ id: d.id, d: d.data() })));
        if (forceEmit || hash !== lastHash) {
          lastHash = hash;
          onNext(snap);
        }
      }
    } catch (err) {
      if (active && onError) {
        onError(err);
      }
    } finally {
      inFlight = false;
    }
  };

  poll(true);

  const intervalId = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    poll(false);
  }, 3000);

  const handleLocalSync = (evt: Event) => {
    const detail = (evt as CustomEvent)?.detail;
    const cols: string[] = detail?.collections || [];
    if (cols.length === 0 || cols.includes(watchedCollection)) {
      poll(false);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener(SYNC_EVENT, handleLocalSync);
  }

  return () => {
    active = false;
    clearInterval(intervalId);
    if (typeof window !== 'undefined') {
      window.removeEventListener(SYNC_EVENT, handleLocalSync);
    }
  };
}

export { clientDb as db };
